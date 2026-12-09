import logging
from motor.motor_asyncio import AsyncIOMotorClient
from app.config import settings

logger = logging.getLogger("studybuddy.database")

class Database:
    client: AsyncIOMotorClient = None
    db = None

    @classmethod
    def connect_db(cls):
        logger.info(f"Connecting to MongoDB at: {settings.MONGODB_URL}")
        cls.client = AsyncIOMotorClient(settings.MONGODB_URL)
        # Parse the database name from the URL or default to 'studybuddy'
        # Example URL: mongodb+srv://user:pass@cluster/studybuddy?auth...
        db_name = "studybuddy"
        try:
            # Check if there is a path component in the URI
            path = settings.MONGODB_URL.split("://")[-1].split("/")[-1].split("?")[0]
            if path:
                db_name = path
        except Exception:
            pass
        cls.db = cls.client[db_name]
        logger.info(f"Connected to database: {db_name}")

    @classmethod
    def close_db(cls):
        if cls.client:
            cls.client.close()
            logger.info("MongoDB connection closed")

def get_db():
    return Database.db

def get_collection(name: str):
    return Database.db[name]
