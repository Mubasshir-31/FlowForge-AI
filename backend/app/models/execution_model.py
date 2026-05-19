from datetime import datetime, timezone


def create_execution_log_document(
    workflow_id: str,
    execution_status: str,
    message: str,
    payload: dict | None = None,
    action_result: dict | None = None,
) -> dict:
    """Build the MongoDB document for a workflow execution log."""
    return {
        "workflow_id": workflow_id,
        "execution_status": execution_status,
        "message": message,
        "payload": payload,
        "action_result": action_result,
        "executed_at": datetime.now(timezone.utc),
    }
