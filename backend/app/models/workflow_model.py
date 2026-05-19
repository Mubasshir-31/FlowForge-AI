from datetime import datetime, timezone


def create_workflow_document(
    user_id: str,
    workflow_name: str,
    trigger_type: str,
    action_type: str,
    status: str,
) -> dict:
    """Build the MongoDB document for a workflow."""
    return {
        "user_id": user_id,
        "workflow_name": workflow_name,
        "trigger_type": trigger_type,
        "action_type": action_type,
        "status": status,
        "created_at": datetime.now(timezone.utc),
    }
