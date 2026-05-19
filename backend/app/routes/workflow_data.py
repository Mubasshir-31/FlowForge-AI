from fastapi import APIRouter, Depends, HTTPException, status
from pymongo.errors import PyMongoError

from app.services.action_service import get_workflow_data_collection
from app.services.workflow_service import (
    InvalidWorkflowIdError,
    UnauthorizedWorkflowAccessError,
    WorkflowNotFoundError,
    get_user_workflow_by_id,
)
from app.utils.jwt_handler import get_current_user


router = APIRouter(tags=["Workflow Data"])


def serialize_workflow_data(workflow_data: dict) -> dict:
    """Convert saved workflow data into an API response."""
    return {
        "id": str(workflow_data["_id"]),
        "workflow_id": workflow_data["workflow_id"],
        "payload": workflow_data["payload"],
        "action_type": workflow_data["action_type"],
        "created_at": workflow_data["created_at"].isoformat(),
    }


@router.get("/{workflow_id}")
def read_workflow_data(
    workflow_id: str,
    current_user: dict = Depends(get_current_user),
):
    """Return saved payloads for a workflow owned by the current user."""
    user_id = str(current_user["_id"])

    try:
        get_user_workflow_by_id(workflow_id, user_id)

        saved_data = (
            get_workflow_data_collection()
            .find({"workflow_id": workflow_id, "user_id": user_id})
            .sort("created_at", -1)
        )

        return [serialize_workflow_data(item) for item in saved_data]
    except InvalidWorkflowIdError as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error),
        )
    except WorkflowNotFoundError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        )
    except UnauthorizedWorkflowAccessError as error:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=str(error),
        )
    except (PyMongoError, ValueError):
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Database error.",
        )
