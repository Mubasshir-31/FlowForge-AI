from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes import ai, auth, health, webhook, workflow, workflow_data


app = FastAPI(
    title="FlowForge AI",
    version="1.0.0",
)

allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://flow-forge-ai-tan.vercel.app",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router, prefix="/api")
app.include_router(auth.router, prefix="/api/auth")
app.include_router(ai.router, prefix="/api/ai")
app.include_router(workflow.router, prefix="/api/workflows")
app.include_router(webhook.router, prefix="/api/webhooks")
app.include_router(workflow_data.router, prefix="/api/workflow-data")


@app.get("/")
def read_root():
    return {"message": "Welcome to FlowForge AI API"}
