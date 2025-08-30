#!/bin/sh

# Container startup script for Oil Drilling Dashboard
# This script replaces environment variables in the built frontend files
# and starts both nginx and backend services

echo "Starting Oil Drilling Dashboard..."
echo "Replacing environment variables in frontend build..."

# Define frontend build directory
FRONTEND_BUILD_DIR="/usr/share/nginx/html"

# Default values for environment variables if not set
export REACT_APP_API_URL="${REACT_APP_API_URL:-http://localhost/api}"
export REACT_APP_APP_NAME="${REACT_APP_APP_NAME:-Oil Drilling Dashboard}"
export REACT_APP_VERSION="${REACT_APP_VERSION:-1.0.0}"
export REACT_APP_ENABLE_CHATBOT="${REACT_APP_ENABLE_CHATBOT:-true}"
export REACT_APP_ENABLE_FILE_UPLOAD="${REACT_APP_ENABLE_FILE_UPLOAD:-true}"
export REACT_APP_ENABLE_ANALYTICS="${REACT_APP_ENABLE_ANALYTICS:-false}"
export REACT_APP_THEME="${REACT_APP_THEME:-light}"
export REACT_APP_CHART_REFRESH_INTERVAL="${REACT_APP_CHART_REFRESH_INTERVAL:-30000}"

# Backend environment variables with defaults
export PORT="${PORT:-5001}"
export NODE_ENV="${NODE_ENV:-production}"
export LOG_LEVEL="${LOG_LEVEL:-info}"
export MAX_FILE_SIZE="${MAX_FILE_SIZE:-50mb}"
export UPLOAD_PATH="${UPLOAD_PATH:-/app/backend/uploads}"

echo "Environment variables set:"
echo "  REACT_APP_API_URL: $REACT_APP_API_URL"
echo "  REACT_APP_APP_NAME: $REACT_APP_APP_NAME"
echo "  REACT_APP_VERSION: $REACT_APP_VERSION"
echo "  PORT: $PORT"
echo "  NODE_ENV: $NODE_ENV"

# Function to replace environment variables in JavaScript files
replace_env_vars() {
    local file="$1"
    echo "Processing file: $file"
    
    # Create a temporary file for replacements
    local temp_file="${file}.tmp"
    cp "$file" "$temp_file"
    
    # Replace environment variable placeholders with actual values
    # These placeholders will be in the built JS files after webpack build
    sed -i "s|REACT_APP_API_URL_PLACEHOLDER|$REACT_APP_API_URL|g" "$temp_file" 2>/dev/null || true
    sed -i "s|REACT_APP_APP_NAME_PLACEHOLDER|$REACT_APP_APP_NAME|g" "$temp_file" 2>/dev/null || true
    sed -i "s|REACT_APP_VERSION_PLACEHOLDER|$REACT_APP_VERSION|g" "$temp_file" 2>/dev/null || true
    sed -i "s|REACT_APP_ENABLE_CHATBOT_PLACEHOLDER|$REACT_APP_ENABLE_CHATBOT|g" "$temp_file" 2>/dev/null || true
    sed -i "s|REACT_APP_ENABLE_FILE_UPLOAD_PLACEHOLDER|$REACT_APP_ENABLE_FILE_UPLOAD|g" "$temp_file" 2>/dev/null || true
    sed -i "s|REACT_APP_ENABLE_ANALYTICS_PLACEHOLDER|$REACT_APP_ENABLE_ANALYTICS|g" "$temp_file" 2>/dev/null || true
    sed -i "s|REACT_APP_THEME_PLACEHOLDER|$REACT_APP_THEME|g" "$temp_file" 2>/dev/null || true
    sed -i "s|REACT_APP_CHART_REFRESH_INTERVAL_PLACEHOLDER|$REACT_APP_CHART_REFRESH_INTERVAL|g" "$temp_file" 2>/dev/null || true
    
    # Move the temporary file back
    mv "$temp_file" "$file"
}

# Find and process all JavaScript files in the build directory
if [ -d "$FRONTEND_BUILD_DIR" ]; then
    echo "Processing JavaScript files in $FRONTEND_BUILD_DIR..."
    find "$FRONTEND_BUILD_DIR" -name "*.js" -type f | while read -r file; do
        replace_env_vars "$file"
    done
    
    # Also process HTML files for any inline scripts
    find "$FRONTEND_BUILD_DIR" -name "*.html" -type f | while read -r file; do
        replace_env_vars "$file"
    done
    
    echo "Environment variable replacement completed."
else
    echo "Warning: Frontend build directory not found at $FRONTEND_BUILD_DIR"
fi

# Create runtime configuration file for frontend
echo "Creating runtime configuration..."
cat > "$FRONTEND_BUILD_DIR/config.js" << EOF
window.RUNTIME_CONFIG = {
    API_URL: "$REACT_APP_API_URL",
    APP_NAME: "$REACT_APP_APP_NAME",
    VERSION: "$REACT_APP_VERSION",
    ENABLE_CHATBOT: $REACT_APP_ENABLE_CHATBOT,
    ENABLE_FILE_UPLOAD: $REACT_APP_ENABLE_FILE_UPLOAD,
    ENABLE_ANALYTICS: $REACT_APP_ENABLE_ANALYTICS,
    THEME: "$REACT_APP_THEME",
    CHART_REFRESH_INTERVAL: $REACT_APP_CHART_REFRESH_INTERVAL
};
EOF

echo "Runtime configuration created at $FRONTEND_BUILD_DIR/config.js"

# Ensure uploads directory exists and has correct permissions
mkdir -p "$UPLOAD_PATH"
chmod 755 "$UPLOAD_PATH"

echo "Starting services with supervisor..."

# Start supervisor to manage both nginx and backend
exec /usr/bin/supervisord -c /etc/supervisor/conf.d/supervisord.conf
