
from sqlalchemy import text
from app.core.database import engine

try:
    with engine.connect() as connection:
        result = connection.execute(text("SELECT version()"))

        print("================================")
        print("DATASTRAW DATABASE CONNECTION")
        print("================================")
        print("PostgreSQL connected successfully!")
        print(result.scalar())
        print("================================")

except Exception as error:
    print("Database connection failed!")
    print(error)
