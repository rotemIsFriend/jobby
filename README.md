# 🚀 Jobby - AI-Powered Job Search Platform

> **Enterprise-grade job discovery with intelligent interview preparation**

A sophisticated full-stack application that revolutionizes job searching through AI-powered interview coaching, smart recommendations, and automated job aggregation. Built with modern microservices architecture and production-ready practices.

[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://typescriptlang.org/)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi)](https://fastapi.tiangolo.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white)](https://mongodb.com/)
[![Docker](https://img.shields.io/badge/Docker-2CA5E0?style=for-the-badge&logo=docker&logoColor=white)](https://docker.com/)
[![OpenAI](https://img.shields.io/badge/OpenAI-412991?style=for-the-badge&logo=openai&logoColor=white)](https://openai.com/)

---

## ✨ Features

### 🤖 **AI Interview Coaching**
- **Job-specific preparation** with ChatGPT integration
- **Technology-focused questions** based on actual job requirements
- **Real-time conversation** with contextual feedback
- **Progressive difficulty** adapting to your responses

### 🎯 **Smart Job Discovery**
- **Automated job aggregation** from Remotive API (4x daily)
- **Intelligent recommendations** based on your preferences
- **Advanced filtering** by technology, location, experience level
- **Real-time search** with infinite scroll pagination

### 💫 **Modern User Experience**
- **Dual theme system** (light/dark mode)
- **Responsive design** with mobile-first approach
- **Smooth animations** and micro-interactions
- **Optimistic UI updates** for instant feedback

### 📊 **Personal Dashboard**
- **Progress tracking** with visual analytics
- **Recent activity** timeline
- **Saved jobs management** with CSV export
- **Personalized statistics** and insights

---

## 🏗️ Architecture

```mermaid
graph TB
    subgraph "Client Layer"
        A[React TypeScript Frontend<br/>Port 3000]
    end
    
    subgraph "API Gateway"
        B[FastAPI Backend<br/>Port 8000]
    end
    
    subgraph "Microservices"
        C[LLM Service<br/>OpenAI Integration<br/>Port 8001]
    end
    
    subgraph "Data Layer"
        D[MongoDB<br/>Port 27017]
    end
    
    A --> B
    B --> C
    B --> D
    
    style A fill:#61dafb,stroke:#333,stroke-width:2px,color:#000
    style B fill:#009688,stroke:#333,stroke-width:2px,color:#fff
    style C fill:#ff6b6b,stroke:#333,stroke-width:2px,color:#fff
    style D fill:#4caf50,stroke:#333,stroke-width:2px,color:#fff
```

### 🔧 **Technology Stack**

| Layer | Technologies |
|-------|-------------|
| **Frontend** | React 18, TypeScript, Material-UI v5, React Router v6 |
| **Backend** | FastAPI, Python 3.9+, MongoDB, Pydantic, JWT Auth |
| **AI/ML** | OpenAI GPT-3.5-turbo, Dedicated microservice |
| **Database** | MongoDB with Motor async driver |
| **DevOps** | Docker, Docker Compose, Health checks |
| **External** | Remotive API, APScheduler for automation |

---

## 🚀 Quick Start

### Prerequisites

```bash
# Required
- Docker & Docker Compose
- OpenAI API Key

# Optional (for local development)
- Node.js 18+
- Python 3.9+
```

### 1. Clone Repository

```bash
git clone https://github.com/yourusername/jobby.git
cd jobby
```

### 2. Environment Configuration

Create the following environment files:

#### **Backend Environment** (`.env` in `/backend/app/`)
```env
SECRET_KEY=your-super-secret-key-min-32-chars
MONGO_URI=mongodb://mongo:27017
ACCESS_TOKEN_EXPIRE_MINUTES=30
ALGORITHM=HS256
OPENAI_API_KEY=sk-your-openai-api-key-here
```

#### **LLM Service Environment** (`.env` in `/llm_service/`)
```env
OPENAI_API_KEY=sk-your-openai-api-key-here
```

#### **Frontend Environment** (`.env` in `/frontend/`)
```env
REACT_APP_API_BASE_URL=http://localhost:8000
```

### 3. Launch Application

```bash
# Start all services with Docker Compose
docker-compose up -d

# View logs (optional)
docker-compose logs -f

# Check service health
docker-compose ps
```

### 4. Access Application

| Service | URL | Description |
|---------|-----|-------------|
| **Frontend** | http://localhost:3000 | Main application interface |
| **Backend API** | http://localhost:8000 | API documentation (Swagger) |
| **LLM Service** | http://localhost:8001 | AI interview service |
| **MongoDB** | mongodb://localhost:27017 | Database (internal) |

---

## 🛠️ Local Development

### Backend Development

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Frontend Development

```bash
cd frontend
npm install
npm start
```

### LLM Service Development

```bash
cd llm_service
pip install -r requirements.txt
python main.py
```

---

## 🔑 API Keys Setup

### OpenAI API Key (Required)

1. **Get API Key**: Visit [OpenAI Platform](https://platform.openai.com/api-keys)
2. **Create new key** with appropriate permissions
3. **Add to environment files** (both backend and LLM service need it)
4. **Verify connection** by testing the interview feature

> ⚠️ **Important**: Keep your API keys secure and never commit them to version control

---

## 📚 API Documentation

### Interactive Documentation

- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

### Key Endpoints

```bash
# Authentication
POST /auth/register          # User registration
POST /auth/login            # User login

# Jobs
GET  /jobs                  # List all jobs
GET  /jobs/{id}            # Get job details
GET  /jobs/filter          # Filter jobs

# Favorites
GET    /favorites          # Get saved jobs
POST   /favorites/{id}     # Save job
DELETE /favorites/{id}     # Remove saved job

# User Profile
GET   /users/profile       # Get user profile
PATCH /users/profile       # Update profile

# Dashboard
GET /dashboard             # Get dashboard data

# AI Interview
GET  /interview/jobs       # Get interview-ready jobs
POST /interview/start      # Start interview session
POST /interview/continue   # Continue conversation
```

---

## 🧪 Testing

### Backend Tests

```bash
cd backend
pytest -v
pytest --cov=app tests/  # With coverage
```

### Frontend Tests

```bash
cd frontend
npm test
npm run test:coverage
```

### Integration Tests

```bash
# Test full application stack
docker-compose -f docker-compose.test.yml up --abort-on-container-exit
```

---

## 📦 Deployment

### Production Deployment

```bash
# Production build
docker-compose -f docker-compose.prod.yml up -d

# Scale services
docker-compose up -d --scale backend=3
```

### Environment Variables for Production

```env
# Additional production variables
NODE_ENV=production
FASTAPI_ENV=production
MONGO_URI=mongodb://your-production-mongo-cluster
SECRET_KEY=your-production-secret-key
CORS_ORIGINS=https://yourdomain.com
```

### Health Checks

```bash
# Check service health
curl http://localhost:8000/docs        # Backend health
curl http://localhost:8001/health      # LLM service health
curl http://localhost:3000             # Frontend health
```

---

## 🎯 Key Features Deep Dive

### AI Interview Coaching

The interview system uses OpenAI's GPT-3.5-turbo to provide:

- **Contextual Questions**: Generated based on actual job descriptions
- **Technology Focus**: Questions specific to the job's tech stack
- **Progressive Conversation**: AI remembers context throughout the session
- **Feedback Loop**: Constructive feedback on user responses

### Smart Recommendations

The recommendation engine analyzes:

- **Saved Jobs**: Technology patterns from user's favorites
- **Skill Matching**: Compatibility scoring with job requirements
- **User Behavior**: Learning from interaction patterns
- **Fallback Strategies**: Ensuring relevant suggestions for new users

### Automated Job Import

Background scheduler that:

- **Fetches Jobs**: 4x daily from Remotive API
- **Cleans Data**: Removes HTML, standardizes formats
- **Deduplicates**: Prevents duplicate job listings
- **Enriches Data**: Infers experience levels, extracts metadata

---

## 🔧 Configuration

### Database Configuration

```javascript
// MongoDB Indexes (automatically created)
db.users.createIndex({ "email": 1 }, { unique: true })
db.users.createIndex({ "username": 1 }, { unique: true })
db.jobs.createIndex({ "external_id": 1 }, { unique: true })
db.jobs.createIndex({ "created_at": -1 })
db.jobs.createIndex({ "technologies": 1 })
```

### Performance Tuning

```yaml
# Docker Compose performance settings
services:
  backend:
    deploy:
      resources:
        limits:
          memory: 512M
        reservations:
          memory: 256M
  
  mongo:
    command: mongod --wiredTigerCacheSizeGB 0.5
```

---

## 🐛 Troubleshooting

### Common Issues

**🔧 Services not starting**
```bash
# Check Docker status
docker-compose ps
docker-compose logs [service-name]
```

**🔧 Database connection issues**
```bash
# Verify MongoDB health
docker-compose exec mongo mongosh --eval "db.adminCommand('ping')"
```

**🔧 OpenAI API errors**
```bash
# Check API key validity
curl -H "Authorization: Bearer $OPENAI_API_KEY" https://api.openai.com/v1/models
```

**🔧 Frontend build errors**
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Debug Mode

```bash
# Enable debug logging
export LOG_LEVEL=DEBUG
docker-compose up
```

---

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

### Development Workflow

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

### Code Style

- **Backend**: Follow PEP 8, use `black` formatter
- **Frontend**: ESLint + Prettier configuration
- **Commits**: Conventional Commits specification

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- **[Remotive](https://remotive.io/)** for providing excellent remote job API
- **[OpenAI](https://openai.com/)** for powerful language model capabilities
- **[Material-UI](https://mui.com/)** for beautiful React components
- **[FastAPI](https://fastapi.tiangolo.com/)** for modern Python web framework

---

## 📧 Support

- **Issues**: [GitHub Issues](https://github.com/yourusername/jobby/issues)
- **Discussions**: [GitHub Discussions](https://github.com/yourusername/jobby/discussions)
- **Email**: support@jobby.dev

---

<div align="center">

**⭐ Star this repository if you found it helpful!**

Built with ❤️ by [Your Name](https://github.com/yourusername)

</div>