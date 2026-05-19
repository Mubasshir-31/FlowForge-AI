from bson import ObjectId
from bson.errors import InvalidId

from app.database import get_database
from app.models.execution_model import create_execution_log_document
from app.models.workflow_model import create_workflow_document


class InvalidWorkflowIdError(Exception):
    """Raised when a workflow ID is not a valid MongoDB ObjectId."""


class WorkflowNotFoundError(Exception):
    """Raised when a workflow does not exist for the current user."""


class UnauthorizedWorkflowAccessError(Exception):
    """Raised when a user tries to access another user's workflow."""


def get_workflows_collection():
    database = get_database()
    return database["workflows"]


def get_execution_logs_collection():
    database = get_database()
    return database["execution_logs"]


def convert_to_object_id(workflow_id: str) -> ObjectId:
    try:
        return ObjectId(workflow_id)
    except InvalidId:
        raise InvalidWorkflowIdError("Invalid workflow ID.")


def serialize_workflow(workflow: dict) -> dict:
    """Convert a MongoDB workflow document into an API response."""
    workflow_id = str(workflow["_id"])
    workflow_response = {
        "id": str(workflow["_id"]),
        "user_id": workflow["user_id"],
        "workflow_name": workflow["workflow_name"],
        "trigger_type": workflow["trigger_type"],
        "action_type": workflow["action_type"],
        "status": workflow["status"],
        "created_at": workflow["created_at"].isoformat(),
    }

    if workflow["trigger_type"] == "webhook":
        workflow_response["webhook_url"] = f"/api/webhooks/{workflow_id}"

    return workflow_response


def serialize_execution_log(execution_log: dict) -> dict:
    """Convert a MongoDB execution log document into an API response."""
    return {
        "id": str(execution_log["_id"]),
        "workflow_id": execution_log["workflow_id"],
        "execution_status": execution_log["execution_status"],
        "message": execution_log["message"],
        "payload": execution_log.get("payload"),
        "action_result": execution_log.get("action_result"),
        "executed_at": execution_log["executed_at"].isoformat(),
    }


def create_workflow(user_id: str, workflow_data) -> None:
    workflow_document = create_workflow_document(
        user_id=user_id,
        workflow_name=workflow_data.workflow_name,
        trigger_type=workflow_data.trigger_type,
        action_type=workflow_data.action_type,
        status=workflow_data.status,
    )

    get_workflows_collection().insert_one(workflow_document)


def get_user_workflows(user_id: str) -> list[dict]:
    workflows = get_workflows_collection().find({"user_id": user_id}).sort("created_at", -1)
    return [serialize_workflow(workflow) for workflow in workflows]


def get_user_workflow_by_id(workflow_id: str, user_id: str) -> dict:
    object_id = convert_to_object_id(workflow_id)
    workflow = get_workflows_collection().find_one({"_id": object_id})

    if workflow is None:
        raise WorkflowNotFoundError("Workflow not found.")

    if workflow["user_id"] != user_id:
        raise UnauthorizedWorkflowAccessError("Unauthorized access.")

    return workflow


def get_single_workflow(workflow_id: str, user_id: str) -> dict:
    workflow = get_user_workflow_by_id(workflow_id, user_id)
    return serialize_workflow(workflow)


def delete_workflow(workflow_id: str, user_id: str) -> None:
    workflow = get_user_workflow_by_id(workflow_id, user_id)

    get_workflows_collection().delete_one({"_id": workflow["_id"]})
    get_execution_logs_collection().delete_many({"workflow_id": workflow_id})


def execute_workflow(workflow_id: str, user_id: str) -> dict:
    get_user_workflow_by_id(workflow_id, user_id)

    execution_log_document = create_execution_log_document(
        workflow_id=workflow_id,
        execution_status="success",
        message="Workflow executed successfully",
    )
    result = get_execution_logs_collection().insert_one(execution_log_document)

    execution_log_document["_id"] = result.inserted_id
    return serialize_execution_log(execution_log_document)


def get_workflow_logs(workflow_id: str, user_id: str) -> list[dict]:
    get_user_workflow_by_id(workflow_id, user_id)

    execution_logs = (
        get_execution_logs_collection()
        .find({"workflow_id": workflow_id})
        .sort("executed_at", -1)
    )

    return [serialize_execution_log(execution_log) for execution_log in execution_logs]
