from datetime import datetime, timezone


def create_user_document(username: str, email: str, hashed_password: str) -> dict:
    """Build the MongoDB document for a new user."""
    return {
        "username": username,
        "email": email,
        "hashed_password": hashed_password,
        "created_at": datetime.now(timezone.utc),
    }
