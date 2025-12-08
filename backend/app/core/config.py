from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "Feudal Game"
    
    # позже: DATABASE_URL, SECRET_KEY, REDIS_URL, etc

settings = Settings()
