from fastapi import APIRouter, Depends, HTTPException, status
from pymongo.errors import PyMongoError

from app.schemas.workflow_schema import (
    ExecutionLogResponse,
    WorkflowCreate,
    WorkflowResponse,
)
from app.services.workflow_service import (
    InvalidWorkflowIdError,
    UnauthorizedWorkflowAccessError,
    WorkflowNotFoundError,
    create_workflow,
    delete_workflow,
    execute_workflow,
    get_single_workflow,
    get_user_workflows,
    get_workflow_logs,
)
from app.utils.jwt_handler import get_current_user


router = APIRouter(tags=["Workflows"])


def get_current_user_id(current_user: dict) -> str:
    return str(current_user["_id"])


def handle_workflow_error(error: Exception):
    if isinstance(error, InvalidWorkflowIdError):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error),
        )

    if isinstance(error, WorkflowNotFoundError):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        )

    if isinstance(error, UnauthorizedWorkflowAccessError):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=str(error),
        )

    if isinstance(error, (PyMongoError, ValueError)):
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Database error.",
        )

    raise error


@router.post("")
def create_new_workflow(
    workflow_data: WorkflowCreate,
    current_user: dict = Depends(get_current_user),
):
    try:
        create_workflow(get_current_user_id(current_user), workflow_data)
        return {"message": "Workflow created successfully"}
    except (
        PyMongoError,
        ValueError,
        InvalidWorkflowIdError,
        UnauthorizedWorkflowAccessError,
        WorkflowNotFoundError,
    ) as error:
        handle_workflow_error(error)


@router.get("", response_model=list[WorkflowResponse])
def read_user_workflows(current_user: dict = Depends(get_current_user)):
    try:
        return get_user_workflows(get_current_user_id(current_user))
    except (
        PyMongoError,
        ValueError,
        InvalidWorkflowIdError,
        UnauthorizedWorkflowAccessError,
        WorkflowNotFoundError,
    ) as error:
        handle_workflow_error(error)


@router.get("/{workflow_id}", response_model=WorkflowResponse)
def read_single_workflow(
    workflow_id: str,
    current_user: dict = Depends(get_current_user),
):
    try:
        return get_single_workflow(workflow_id, get_current_user_id(current_user))
    except (
        PyMongoError,
        ValueError,
        InvalidWorkflowIdError,
        UnauthorizedWorkflowAccessError,
        WorkflowNotFoundError,
    ) as error:
        handle_workflow_error(error)


@router.delete("/{workflow_id}")
def remove_workflow(
    workflow_id: str,
    current_user: dict = Depends(get_current_user),
):
    try:
        delete_workflow(workflow_id, get_current_user_id(current_user))
        return {"message": "Workflow deleted successfully"}
    except (
        PyMongoError,
        ValueError,
        InvalidWorkflowIdError,
        UnauthorizedWorkflowAccessError,
        WorkflowNotFoundError,
    ) as error:
        handle_workflow_error(error)


@router.post("/{workflow_id}/execute")
def run_workflow(
    workflow_id: str,
    current_user: dict = Depends(get_current_user),
):
    try:
        execute_workflow(workflow_id, get_current_user_id(current_user))
        return {
            "workflow_id": workflow_id,
            "execution_status": "success",
            "message": "Workflow executed successfully",
        }
    except (
        PyMongoError,
        ValueError,
        InvalidWorkflowIdError,
        UnauthorizedWorkflowAccessError,
        WorkflowNotFoundError,
    ) as error:
        handle_workflow_error(error)


@router.get("/{workflow_id}/logs", response_model=list[ExecutionLogResponse])
def read_workflow_logs(
    workflow_id: str,
    current_user: dict = Depends(get_current_user),
):
    try:
        return get_workflow_logs(workflow_id, get_current_user_id(current_user))
    except (
        PyMongoError,
        ValueError,
        InvalidWorkflowIdError,
        UnauthorizedWorkflowAccessError,
        WorkflowNotFoundError,
    ) as error:
        handle_workflow_error(error)
