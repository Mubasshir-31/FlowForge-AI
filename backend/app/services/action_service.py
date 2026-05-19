from app.database import get_database
from app.models.workflow_data_model import create_workflow_data_document


def get_workflow_data_collection():
    database = get_database()
    return database["workflow_data"]


def save_payload_to_database(workflow: dict, payload: dict) -> dict:
    """Save incoming webhook payload into the workflow_data collection."""
    workflow_id = str(workflow["_id"])
    workflow_data_document = create_workflow_data_document(
        workflow_id=workflow_id,
        user_id=workflow["user_id"],
        payload=payload,
        action_type=workflow["action_type"],
    )

    result = get_workflow_data_collection().insert_one(workflow_data_document)

    return {
        "status": "success",
        "message": "Payload saved to database",
        "saved_data_id": str(result.inserted_id),
    }


def execute_action(workflow: dict, payload: dict) -> dict:
    """Run the action configured on a workflow."""
    if workflow["action_type"] == "save_to_database":
        return save_payload_to_database(workflow, payload)

    return {
        "status": "failed",
        "message": "Unsupported action type",
    }
