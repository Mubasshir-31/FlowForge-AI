from typing import Literal

from pydantic import BaseModel, Field


WorkflowStatus = Literal["active", "inactive"]


class WorkflowCreate(BaseModel):
    workflow_name: str = Field(..., min_length=3)
    trigger_type: str = Field(..., min_length=3)
    action_type: str = Field(..., min_length=3)
    status: WorkflowStatus = "inactive"


class WorkflowResponse(BaseModel):
    id: str
    user_id: str
    workflow_name: str
    trigger_type: str
    action_type: str
    status: WorkflowStatus
    created_at: str
    webhook_url: str | None = None


class ExecutionLogResponse(BaseModel):
    id: str
    workflow_id: str
    execution_status: str
    message: str
    payload: dict | None = None
    action_result: dict | None = None
    executed_at: str
