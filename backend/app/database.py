# Standard library imports for context-manager support and environment loading.
import os
from contextlib import contextmanager

# Third-party import for PostgreSQL driver operations.
import psycopg2


# Connection URL for PostgreSQL. Defaults to a local dev database.
DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql://postgres:postgres@localhost:5532/task_dashboard",
)


@contextmanager
def get_connection():
    """
    Opens a PostgreSQL connection for a single unit of work.

    Inputs:
    - None (reads DATABASE_URL from process environment).

    Outputs:
    - Yields a live psycopg2 connection object.

    Important side effects:
    - Commits on success and rolls back on exception.
    - Always closes the connection on exit.
    """
    connection = psycopg2.connect(DATABASE_URL)
    try:
        yield connection
        connection.commit()
    except Exception:
        connection.rollback()
        raise
    finally:
        connection.close()


def initialize_database() -> None:
    """
    Creates required tables if they do not already exist.

    Inputs:
    - None.

    Outputs:
    - None.

    Important side effects:
    - Executes DDL statements against PostgreSQL.
    """
    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                """
                CREATE TABLE IF NOT EXISTS users (
                    id SERIAL PRIMARY KEY,
                    name VARCHAR(100) NOT NULL,
                    email VARCHAR(255) UNIQUE NOT NULL
                );
                """
            )
            cursor.execute(
                """
                CREATE TABLE IF NOT EXISTS tasks (
                    id SERIAL PRIMARY KEY,
                    title VARCHAR(200) NOT NULL,
                    description TEXT,
                    status VARCHAR(50) NOT NULL DEFAULT 'pending',
                    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL
                );
                """
            )
