# <¯ Jobby

A modern job search platform with AI-powered interview preparation. Find remote positions and practice interviews with intelligent conversation bots tailored to specific job postings.

## ( Features

- **Smart Job Discovery**: Automated job fetching from Remotive API
- **AI Interview Practice**: Interactive interview preparation with ChatGPT
- **Favorites System**: Save and track your preferred job listings
- **Modern UI**: Clean, responsive interface built with React & Material-UI
- **User Authentication**: Secure JWT-based authentication system

## <× Architecture

- **Frontend**: React TypeScript with Material-UI
- **Backend**: FastAPI with MongoDB
- **LLM Service**: Dedicated OpenAI integration service
- **Database**: MongoDB for data persistence
- **Containerized**: Full Docker setup with docker-compose

## =€ Quick Start

### Prerequisites

- Docker & Docker Compose
- Node.js 16+ (for local development)
- Python 3.8+ (for local development)

### Environment Setup

Create the following environment files:

#### Backend (`.env` in `/backend/app/`)
```env
SECRET_KEY=your-secret-key-here
MONGO_URI=mongodb://localhost:27017
ACCESS_TOKEN_EXPIRE_MINUTES=30
ALGORITHM=HS256
OPENAI_API_KEY=your-openai-api-key
```

#### LLM Service (`.env` in `/llm_service/`)
```env
OPENAI_API_KEY=your-openai-api-key
```

#### Frontend (`.env` in `/frontend/app/`)
```env
REACT_APP_API_BASE_URL=http://localhost:8000
```

### Running with Docker

```bash
# Clone and navigate to project
git clone <repository-url>
cd jobby

# Start all services
docker-compose up -d

# View logs
docker-compose logs -f
```

Access the application:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- LLM Service: http://localhost:8001

### Local Development

#### Backend
```bash
cd backend
pip install -r requirements.txt
python -m app.main
```

#### Frontend
```bash
cd frontend/app
npm install
npm start
```

#### LLM Service
```bash
cd llm_service
pip install -r requirements.txt
python main.py
```

## = API Keys Required

- **OpenAI API Key**: Required for AI interview functionality
  - Get from: https://platform.openai.com/api-keys
  - Used in both backend and LLM service

## ™ Configuration

- MongoDB runs on port 27017
- Backend API serves on port 8000
- Frontend serves on port 3000
- LLM service on port 8001

## >ê Testing

```bash
# Backend tests
cd backend
pytest

# Frontend tests
cd frontend/app
npm test
```

## =Ý License

MIT License