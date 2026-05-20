# FlowForge AI

FlowForge AI is a full-stack automation app where a user can describe a simple workflow, turn it into a webhook automation, receive external payloads, run an action, and inspect everything that happened afterward.

## Live Demo

Frontend Live Demo: https://flow-forge-ai-tan.vercel.app

Backend API: your Render backend URL

## Project Overview

The current version focuses on one practical automation path: webhook data comes in, FlowForge validates the workflow, saves the payload to MongoDB, and records an execution log. The dashboard gives users a clean way to generate workflow drafts with AI, create workflows, copy webhook URLs, test execution, and review saved data.

## Why I Built This

I built FlowForge AI to practice the parts of automation products that matter in real applications: protected APIs, webhook handling, reliable persistence, execution logs, and a frontend that makes the system understandable. It is intentionally scoped, but the foundation is ready for more actions and integrations later.

## Features

- Register, login, logout, and protected dashboard routes
- AI-assisted workflow draft generation
- Workflow create, list, execute, and delete
- Public webhook URLs for active webhook workflows
- Action engine with `save_to_database`
- Execution logs with payload and action result
- Saved payload viewer
- MongoDB-backed persistence
- React dashboard with screenshot-ready UI

## Architecture

```text
User
  -> React Frontend
  -> FastAPI Backend
  -> JWT Auth
  -> AI Workflow Generator
  -> Workflow Engine
  -> Webhook Trigger
  -> Action Engine
  -> MongoDB
  -> Logs + Saved Data
```

## Tech Stack

Frontend:

- React
- Vite
- Axios
- React Router

Backend:

- FastAPI
- Python
- JWT
- OpenRouter AI
- MongoDB

Tools:

- Postman
- Git
- GitHub

## Screenshots

## Login Page

![Login Page](docs/screenshots/login-page.png)

## Register Page

![Register Page](docs/screenshots/register-page.png)

## About Page

![About Page](docs/screenshots/about-page.png)

## Dashboard

![Dashboard](docs/screenshots/dashboard.png)

## AI Workflow Generator

![AI Workflow Generator](docs/screenshots/ai-workflow-generator.png)

## Execution Logs

![Execution Logs](docs/screenshots/execution-logs.png)

## Saved Workflow Data

![Saved Workflow Data](docs/screenshots/saved-workflow-data.png)

## Delete Confirmation

![Delete Confirmation](docs/screenshots/delete-confirmation.png)

## Local Setup

Backend setup:

```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python run.py
```

Frontend setup:

```powershell
cd frontend
npm install
npm run dev
```

## Environment Variables

Create `backend/.env`:

```env
MONGO_URI=your_mongodb_uri
DATABASE_NAME=flowforge_ai
JWT_SECRET_KEY=your_secret_key
OPENROUTER_API_KEY=your_openrouter_api_key
OPENROUTER_MODEL=openai/gpt-oss-20b:free
ENVIRONMENT=development
```

## API Routes

Auth:

```text
POST /api/auth/register
POST /api/auth/login
GET /api/auth/me
```

Workflows:

```text
POST /api/workflows
GET /api/workflows
GET /api/workflows/{workflow_id}
DELETE /api/workflows/{workflow_id}
POST /api/workflows/{workflow_id}/execute
GET /api/workflows/{workflow_id}/logs
```

Webhooks:

```text
POST /api/webhooks/{workflow_id}
```

Workflow Data:

```text
GET /api/workflow-data/{workflow_id}
```

AI:

```text
POST /api/ai/generate-workflow
```

## Resume Bullet

Built FlowForge AI, a full-stack workflow automation platform using FastAPI, React, MongoDB, JWT, and OpenRouter AI, with webhook triggers, action execution, execution logs, saved payload management, and a polished SaaS dashboard.

## Future Improvements

- Email action integration
- Telegram/WhatsApp alerts
- Workflow scheduling
- Retry engine
- Docker deployment
- Role-based access control
- Multi-step workflow builder
- Analytics dashboard

## Author

MOHD MUBASSHIR KHAN  
GitHub: https://github.com/Mubasshir-31  
LinkedIn: https://www.linkedin.com/in/mohd-mubasshir-khan-0553121bb/
