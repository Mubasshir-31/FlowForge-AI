from app.database import get_database
from app.models.user_model import create_user_document
from app.utils.hash import hash_password, verify_password


class DuplicateUserError(Exception):
    """Raised when a user tries to register with an existing email."""


def get_users_collection():
    database = get_database()
    return database["users"]


def get_user_by_email(email: str) -> dict | None:
    """Find a user by email address."""
    return get_users_collection().find_one({"email": email})


def register_user(username: str, email: str, password: str) -> None:
    """Create a new user after checking duplicate email addresses."""
    users_collection = get_users_collection()

    existing_user = users_collection.find_one({"email": email})
    if existing_user:
        raise DuplicateUserError("User already exists.")

    hashed_password = hash_password(password)
    user_document = create_user_document(username, email, hashed_password)
    users_collection.insert_one(user_document)


def authenticate_user(email: str, password: str) -> dict | None:
    """Return the user when credentials are valid, otherwise return None."""
    user = get_user_by_email(email)

    if not user:
        return None

    if not verify_password(password, user["hashed_password"]):
        return None

    return user
