from fastapi import APIRouter, HTTPException, status
from pymongo.errors import PyMongoError

from app.services.webhook_service import (
    UnsupportedWebhookTriggerError,
    WorkflowInactiveError,
    execute_webhook_workflow,
)
from app.services.workflow_service import InvalidWorkflowIdError, WorkflowNotFoundError


router = APIRouter(tags=["Webhooks"])


@router.post("/{workflow_id}")
def receive_webhook(workflow_id: str, payload: dict):
    """Public endpoint for external apps to trigger webhook workflows."""
    try:
        execution_log = execute_webhook_workflow(workflow_id, payload)

        return {
            "message": "Webhook received and workflow executed",
            "workflow_id": workflow_id,
            "execution_status": execution_log["execution_status"],
            "action_result": execution_log["action_result"],
        }
    except WorkflowNotFoundError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        )
    except InvalidWorkflowIdError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Workflow not found",
        )
    except (WorkflowInactiveError, UnsupportedWebhookTriggerError) as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error),
        )
    except PyMongoError:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Database error.",
        )
