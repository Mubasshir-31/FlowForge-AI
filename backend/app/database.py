from pymongo import MongoClient
from pymongo.database import Database
from pymongo.errors import PyMongoError

from app.config import settings


client: MongoClient | None = None


def get_database() -> Database:
    """Return the configured MongoDB database instance."""
    global client

    if not settings.MONGO_URI:
        raise ValueError("MONGO_URI is not configured.")

    if client is None:
        client = MongoClient(settings.MONGO_URI, serverSelectionTimeoutMS=5000)

    return client[settings.DATABASE_NAME]


def check_database_connection() -> tuple[bool, str | None]:
    """Ping MongoDB and return whether the connection is healthy."""
    try:
        database = get_database()
        database.command("ping")
        return True, None
    except (PyMongoError, ValueError) as error:
        return False, str(error)
