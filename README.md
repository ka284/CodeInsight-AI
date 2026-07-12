# CodeInsight AI – AI Software Engineering Assistant

A modern full-stack AI-powered platform that helps developers understand, analyze, document, and improve software projects automatically.

## 🚀 Features

- **User Authentication** – JWT-based register/login/logout
- **Project Upload** – ZIP file upload & GitHub repository import
- **AI Code Analysis** – Language detection, framework detection, dependency analysis
- **Documentation Generator** – Auto-generate README, API docs, module docs
- **Architecture Generator** – Folder structure, class diagrams, UML, dependency graphs
- **AI Chat Assistant** – Ask questions about your uploaded project
- **Code Review** – Detect code smells, duplicate code, high complexity
- **Security Scanner** – SQL injection, hardcoded secrets, weak auth detection
- **Refactoring Suggestions** – Performance improvements, best practices
- **Dashboard Analytics** – Health score, documentation score, security score

## 🛠 Technology Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js, Tailwind CSS, React Router, Axios |
| Backend | Django, Django REST Framework |
| Database | PostgreSQL (SQLite for dev) |
| AI | IBM Granite, watsonx.ai, LangChain |
| Deployment | Docker, Vercel (Frontend), Render (Backend) |

## 📁 Project Structure

```
codeinsight-ai/
├── backend/                    # Django REST API
│   ├── codeinsight/            # Project settings
│   ├── apps/
│   │   ├── authentication/     # JWT auth
│   │   ├── projects/           # Project management
│   │   ├── analysis/           # AI code analysis
│   │   ├── documentation/      # Doc generation
│   │   ├── chat/               # AI chat assistant
│   │   ├── security/           # Security scanning
│   │   └── codereview/         # Code review
│   ├── ai/                     # watsonx.ai / LangChain integration
│   ├── utils/                  # Shared utilities
│   └── requirements.txt
├── frontend/                   # React application
│   ├── src/
│   │   ├── components/         # Reusable UI components
│   │   ├── pages/              # Page components
│   │   ├── hooks/              # Custom React hooks
│   │   ├── context/            # React context (auth, theme)
│   │   ├── services/           # Axios API services
│   │   └── utils/              # Helper functions
│   └── package.json
├── docker/                     # Docker configs
├── docker-compose.yml
└── docs/                       # Project documentation
```

## 🚀 Getting Started

### Prerequisites
- Python 3.11+
- Node.js 18+
- Docker & Docker Compose

### Development Setup

1. **Clone the repository**
```bash
git clone <repo-url>
cd codeinsight-ai
```

2. **Backend Setup**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env       # Fill in your credentials
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

3. **Frontend Setup**
```bash
cd frontend
npm install
cp .env.example .env       # Set REACT_APP_API_URL
npm start
```

4. **Docker (Full Stack)**
```bash
docker-compose up --build
```

### Environment Variables

**Backend `.env`:**
```env
SECRET_KEY=your-django-secret-key
DEBUG=True
DATABASE_URL=sqlite:///db.sqlite3
WATSONX_API_KEY=your-watsonx-api-key
WATSONX_PROJECT_ID=your-project-id
WATSONX_URL=https://us-south.ml.cloud.ibm.com
ALLOWED_HOSTS=localhost,127.0.0.1
CORS_ALLOWED_ORIGINS=http://localhost:3000
```

**Frontend `.env`:**
```env
REACT_APP_API_URL=http://localhost:8000/api
```

## 📡 API Documentation

Base URL: `http://localhost:8000/api`

| Method | Endpoint | Description |
|--------|---------|-------------|
| POST | `/auth/register/` | Register new user |
| POST | `/auth/login/` | Login & get JWT |
| POST | `/auth/logout/` | Logout |
| GET | `/auth/profile/` | Get user profile |
| GET | `/projects/` | List projects |
| POST | `/projects/upload/` | Upload ZIP project |
| POST | `/projects/github/` | Import GitHub repo |
| GET | `/projects/{id}/` | Project detail |
| POST | `/analysis/{id}/run/` | Run AI analysis |
| GET | `/documentation/{id}/` | Get documentation |
| POST | `/chat/{id}/message/` | Chat with AI |
| GET | `/security/{id}/report/` | Security report |
| GET | `/codereview/{id}/report/` | Code review report |

## 🐳 Docker

```bash
# Development
docker-compose up --build

# Production
docker-compose -f docker-compose.prod.yml up --build
```

## 📄 License

MIT License – see [LICENSE](LICENSE) for details.

---

Built with ❤️ using IBM Bob, IBM Granite & watsonx.ai
# CodeInsight-AI
