# Oil Drilling Dashboard

# Author: Prashant Devani

## Demo

You can view a demo of the Oil Drilling Dashboard here:

[Demo Video](https://drive.google.com/file/d/1loHFnbLX8gdQj5AjwMfXKKJEQ4Yastun/view?usp=sharing)

## Live Application

Access the live version of the dashboard:

[Oil Drilling Dashboard](https://oil-drilling-dashboard-alpha.labstack.site/)
## Demo
You can view a demo of the Oil Drilling Dashboard here:

[Demo Video](https://drive.google.com/file/d/1loHFnbLX8gdQj5AjwMfXKKJEQ4Yastun/view?usp=sharing)

## Live Application

Access the live version of the dashboard:

[Oil Drilling Dashboard](https://oil-drilling-dashboard-alpha.labstack.site/)

## Problem Statement

The oil drilling industry requires sophisticated data management and analysis tools to monitor well operations, analyze drilling data, and make informed decisions. This project implements an AI-powered SaaS dashboard for well drilling companies to manage their data effectively, visualize drilling metrics, and interact with an AI assistant for data analysis.

## Requirements

1. **Well List Panel**: Display a sidebar with wells and their details, allowing selection and dynamic dashboard updates
2. **File Upload & Data Visualization**: Upload Excel drilling data with persistence and display depth vs rock composition, DT, and GR measurements
3. **Responsive Design**: Ensure compatibility across desktop, tablet, and mobile devices
4. **Chatbot Integration**: AI assistant for explaining and analyzing drilling data
5. **Deployment & CI/CD**: Host the application with proper deployment pipeline documentation

## Proposed Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **UI Library**: Mantine v7 for components
- **Styling**: Tailwind CSS for custom styling
- **Charts**: Recharts for data visualization
- **State Management**: React hooks (useState, useEffect)
- **API Communication**: Axios for HTTP requests

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript
- **File Processing**: Multer for uploads, XLSX for Excel parsing
- **AI Integration**: OpenAI GPT-3.5-turbo API
- **Storage**: File system (uploads directory) + in-memory data store

### Data Flow
1. Frontend sends requests to Express API endpoints
2. Backend processes Excel files and stores data
3. Charts consume processed data via API
4. Chatbot sends messages to OpenAI API with drilling data context
5. Real-time updates through state management

## Architecture Diagram

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   React App     │    │   Express API    │    │   OpenAI API    │
│                 │    │                  │    │                 │
│ ┌─────────────┐ │    │ ┌──────────────┐ │    │                 │
│ │ WellList    │ │◄──►│ │ /api/wells   │ │    │                 │
│ │ Component   │ │    │ │              │ │    │                 │
│ └─────────────┘ │    │ └──────────────┘ │    │                 │
│                 │    │                  │    │                 │
│ ┌─────────────┐ │    │ ┌──────────────┐ │    │                 │
│ │ FileUpload  │ │◄──►│ │ /api/upload  │ │    │                 │
│ │ Component   │ │    │ │              │ │    │                 │
│ └─────────────┘ │    │ └──────────────┘ │    │                 │
│                 │    │                  │    │                 │
│ ┌─────────────┐ │    │ ┌──────────────┐ │    │                 │
│ │ Charts      │ │◄──►│ │/api/drilling │ │    │                 │
│ │ Component   │ │    │ │-data         │ │    │                 │
│ └─────────────┘ │    │ └──────────────┘ │    │                 │
│                 │    │                  │    │                 │
│ ┌─────────────┐ │    │ ┌──────────────┐ │    │                 │
│ │ Chatbot     │ │◄──►│ │ /api/chat    │ │◄──►│   GPT-3.5      │
│ │ Component   │ │    │ │              │ │    │   Turbo         │
│ └─────────────┘ │    │ └──────────────┘ │    │                 │
└─────────────────┘    └──────────────────┘    └─────────────────┘
       │                         │
       │                         │
   ┌───▼───┐                ┌────▼────┐
   │Browser│                │File     │
   │Storage│                │Storage  │
   └───────┘                └─────────┘
```

## Implementation Details

### Core Components

#### 1. WellList Component
- Displays mock well data in a responsive sidebar
- Implements selection state management
- Shows well status with color-coded badges
- Responsive design with collapsible mobile navigation

#### 2. FileUpload Component
- Handles Excel file uploads (.xlsx, .xls)
- Validates file types and provides user feedback
- Integrates with backend upload endpoint
- Displays upload progress and success/error states

#### 3. DrillingDataChart Component
- Visualizes depth vs DT/GR measurements using Recharts
- Provides metric selection (All, DT only, GR only)
- Shows rock composition distribution statistics
- Responsive chart sizing for different screen sizes

#### 4. Chatbot Component
- Real-time chat interface with AI assistant
- Message history with timestamps
- Context-aware responses about drilling data
- Loading states and error handling

### API Endpoints

- `GET /api/wells` - Retrieve all wells
- `GET /api/wells/:id` - Get specific well details
- `POST /api/upload` - Upload and process Excel files
- `GET /api/drilling-data` - Retrieve processed drilling data
- `POST /api/chat` - Send messages to AI assistant

### Data Models

```typescript
interface Well {
  id: string;
  name: string;
  depth: number;
  location: string;
  status: string;
}

interface DrillingDataPoint {
  depth: number;
  rockComposition: string;
  dt: number;    // Delta Time
  gr: number;    // Gamma Ray
}

interface ChatMessage {
  id: string;
  content: string;
  isUser: boolean;
  timestamp: Date;
}
```

## Deployment Strategy

### Development Environment
```bash
# Install dependencies
npm install

# Start both frontend and backend
npm run dev

# Backend runs on http://localhost:5001
# Frontend runs on http://localhost:3000
```

### Production Deployment

#### Option 1: AWS Deployment
- **Frontend**: Deploy to AWS S3 + CloudFront
- **Backend**: Deploy to AWS EC2 or AWS Lambda
- **Database**: AWS RDS for production data persistence
- **File Storage**: AWS S3 for uploaded files

#### Option 2: Traditional VPS
- **Frontend**: Build and serve static files with nginx
- **Backend**: PM2 process manager with Node.js
- **Database**: PostgreSQL or MongoDB
- **File Storage**: Local file system with backup strategy

## CI/CD Pipeline Configuration

### GitHub Actions Workflow

```yaml
name: Deploy Oil Drilling Dashboard

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install Backend Dependencies
        run: |
          cd backend
          npm ci
      
      - name: Install Frontend Dependencies
        run: |
          cd frontend
          npm ci
      
      - name: Run Tests
        run: |
          cd backend && npm test
          cd ../frontend && npm test

  deploy-backend:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v3
      - name: Deploy to AWS EC2
        run: |
          # Deploy backend to EC2 instance
          # Configure environment variables
          # Restart PM2 processes

  deploy-frontend:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v3
      - name: Build and Deploy to S3
        run: |
          cd frontend
          npm ci
          npm run build
          aws s3 sync build/ s3://${{ secrets.S3_BUCKET }}
          aws cloudfront create-invalidation --distribution-id ${{ secrets.CLOUDFRONT_ID }} --paths "/*"
```

### AWS CodePipeline Alternative

1. **Source Stage**: GitHub repository trigger
2. **Build Stage**: CodeBuild for both frontend and backend
3. **Deploy Stage**: 
   - Frontend to S3/CloudFront
   - Backend to Elastic Beanstalk or ECS

## Monitoring and Maintenance

### Application Monitoring
- **Frontend**: Real User Monitoring (RUM) with CloudWatch
- **Backend**: Application Performance Monitoring with logging
- **API**: Rate limiting and error tracking
- **Database**: Query performance monitoring

### Maintenance Strategy
- **Security Updates**: Automated dependency updates via Dependabot
- **Performance**: Regular performance audits and optimization
- **Scaling**: Horizontal scaling with load balancers
- **Backup**: Automated database and file backups

## Environment Setup

### Backend Environment Variables
```env
PORT=5001
OPENAI_API_KEY=your_openai_api_key
NODE_ENV=production
```

### Frontend Environment Variables
```env
REACT_APP_API_URL=https://your-api-domain.com/api
```

## Security Considerations

1. **File Upload Security**: Validate file types and scan for malware
2. **API Security**: Rate limiting, CORS configuration, input validation
3. **Environment Variables**: Secure storage of API keys
4. **HTTPS**: SSL/TLS encryption for all communications
5. **Authentication**: Future implementation of user authentication

## Performance Optimizations

1. **Frontend**: Code splitting, lazy loading, image optimization
2. **Backend**: Database indexing, caching strategies, compression
3. **Charts**: Data pagination for large datasets
4. **Mobile**: Responsive design with touch-friendly interfaces

## Future Enhancements

1. **Real-time Data**: WebSocket connections for live updates
2. **Advanced Analytics**: Machine learning predictions
3. **Multi-tenant**: Support for multiple drilling companies
4. **Advanced Visualizations**: 3D drilling visualizations
5. **Mobile App**: Native mobile application development

## Demo Video

[Demo video will be recorded showing the complete application walkthrough, including:]
- Application startup and navigation
- Well selection functionality
- File upload and data processing
- Chart interactions and responsive design
- Chatbot AI interactions
- Mobile responsiveness demonstration

## Development Instructions

### Prerequisites
- Node.js 18+
- npm or yarn
- OpenAI API key (for chatbot functionality)

### Setup Steps
1. Clone the repository
2. Install dependencies: `npm install`
3. Set up environment variables (copy .env.example files)
4. Start development servers: `npm run dev`
5. Access the application at http://localhost:3000

### Testing
- Backend API tests: `cd backend && npm test`
- Frontend component tests: `cd frontend && npm test`
- Integration tests: Run full application and test all features

This oil drilling dashboard provides a comprehensive solution for data management, visualization, and AI-powered analysis in the oil drilling industry.
