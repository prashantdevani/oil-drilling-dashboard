#!/bin/bash

# Custom build and run script for oil drilling dashboard
# Configured for NAS upload path and custom ports
# Optimized for ARM64 (Apple Silicon) Mac

# Load environment variables from .env file if it exists
if [ -f ".env" ]; then
    echo "Loading environment variables from .env file..."
    set -a
    source .env
    set +a
fi

# Set default environment variables if not already set
export OPENAI_API_KEY="${OPENAI_API_KEY:-}"
export REACT_APP_API_URL="${REACT_APP_API_URL:-http://localhost/api}"
export PORT="${PORT:-5001}"
export FRONTEND_PORT="3131"
export BACKEND_PORT="8181"

# Check if OPENAI_API_KEY is set
if [ -z "$OPENAI_API_KEY" ]; then
    echo "Warning: OPENAI_API_KEY is not set. Chatbot functionality will not work."
    echo "Please set OPENAI_API_KEY environment variable or create a .env file."
    echo ""
    echo "Example:"
    echo "  export OPENAI_API_KEY='your-api-key-here'"
    echo "  ./build-docker-container.sh"
    echo ""
fi

echo "Building Docker image for ARM64..."
echo "Platform: $(uname -m)"

# Build for ARM64 (native to your Mac)
docker build --platform linux/arm64 -t oil-drilling-dashboard .

if [ $? -eq 0 ]; then
    echo "Build successful! Starting container..."
    
    # Stop and remove existing container if it exists
    docker stop oil-drilling-dashboard-container 2>/dev/null
    docker rm oil-drilling-dashboard-container 2>/dev/null

    docker run -d \
        --name oil-drilling-dashboard-container \
        -p 80:80 \
        -p "4141:3000" \
        -p "8181:5001" \
        -v /Users/prashantdevani/Downloads/data/Upload:/app/backend/uploads \
        -e OPENAI_API_KEY="${OPENAI_API_KEY}" \
        -e REACT_APP_API_URL="http://localhost:8181/api" \
        -e PORT="8181" \
        -e FRONTEND_PORT="4141" \
        -e CORS_ALLOWED_ORIGINS="http://localhost:4141" \
        oil-drilling-dashboard
    
else
    echo "Build failed"
    exit 1
fi
