from app.models.execution_model import create_execution_log_document
from app.services.action_service import execute_action
from app.services.workflow_service import (
    WorkflowNotFoundError,
    convert_to_object_id,
    get_execution_logs_collection,
    get_workflows_collection,
    serialize_execution_log,
)


class WorkflowInactiveError(Exception):
    """Raised when a webhook is called for an inactive workflow."""


class UnsupportedWebhookTriggerError(Exception):
    """Raised when a workflow does not use a webhook trigger."""


def execute_webhook_workflow(workflow_id: str, payload: dict) -> dict:
    """Validate and execute a workflow from its public webhook endpoint."""
    object_id = convert_to_object_id(workflow_id)
    workflow = get_workflows_collection().find_one({"_id": object_id})

    if workflow is None:
        raise WorkflowNotFoundError("Workflow not found")

    if workflow["status"] != "active":
        raise WorkflowInactiveError("Workflow is not active")

    if workflow["trigger_type"] != "webhook":
        raise UnsupportedWebhookTriggerError("Workflow does not support webhook trigger")

    action_result = execute_action(workflow, payload)
    execution_status = "success" if action_result["status"] == "success" else "failed"

    execution_log_document = create_execution_log_document(
        workflow_id=workflow_id,
        execution_status=execution_status,
        message=action_result["message"],
        payload=payload,
        action_result=action_result,
    )
    result = get_execution_logs_collection().insert_one(execution_log_document)

    execution_log_document["_id"] = result.inserted_id
    return serialize_execution_log(execution_log_document)
