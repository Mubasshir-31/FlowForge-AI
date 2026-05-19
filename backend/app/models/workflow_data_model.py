from datetime import datetime, timezone


def create_workflow_data_document(
    workflow_id: str,
    user_id: str,
    payload: dict,
    action_type: str,
) -> dict:
    """Build the MongoDB document for data saved by a workflow action."""
    return {
        "workflow_id": workflow_id,
        "user_id": user_id,
        "payload": payload,
        "action_type": action_type,
        "created_at": datetime.now(timezone.utc),
    }
