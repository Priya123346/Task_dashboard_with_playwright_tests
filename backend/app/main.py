# Standard library imports for dynamic SQL construction.
from typing import Any, Dict, List, Optional

# Third-party imports for API routing, errors, and middleware.
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from psycopg2 import IntegrityError

# Local imports for database initialization and request/response schemas.
from .database import get_connection, initialize_database
from .schemas import TaskCreate, TaskRead, TaskUpdate, UserCreate, UserRead

app = FastAPI(title="Task Dashboard API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup_event() -> None:
    """
    Ensures required tables exist before serving requests.

    Inputs:
    - None.

    Outputs:
    - None.

    Important side effects:
    - Creates database tables when missing.
    """
    initialize_database()


def _map_user(row: tuple) -> Dict[str, Any]:
    """
    Converts a users table row tuple into API response shape.

    Inputs:
    - row: Tuple with (id, name, email).

    Outputs:
    - Dictionary matching UserRead schema.

    Important side effects:
    - None.
    """
    return {"id": row[0], "name": row[1], "email": row[2]}


def _map_task(row: tuple) -> Dict[str, Any]:
    """
    Converts a tasks table row tuple into API response shape.

    Inputs:
    - row: Tuple with (id, title, description, status, user_id).

    Outputs:
    - Dictionary matching TaskRead schema.

    Important side effects:
    - None.
    """
    return {
        "id": row[0],
        "title": row[1],
        "description": row[2],
        "status": row[3],
        "user_id": row[4],
    }


@app.post("/api/users", response_model=UserRead)
def create_user(payload: UserCreate) -> Dict[str, Any]:
    """
    Creates a user record.

    Inputs:
    - payload: UserCreate data (name, email).

    Outputs:
    - Created user object.

    Important side effects:
    - Inserts a row into users table.
    """
    try:
        with get_connection() as connection:
            with connection.cursor() as cursor:
                cursor.execute(
                    """
                    INSERT INTO users (name, email)
                    VALUES (%s, %s)
                    RETURNING id, name, email;
                    """,
                    (payload.name, payload.email),
                )
                created = cursor.fetchone()
    except IntegrityError as error:
        raise HTTPException(status_code=400, detail="Email already exists.") from error
    return _map_user(created)


@app.get("/api/users", response_model=List[UserRead])
def get_users() -> List[Dict[str, Any]]:
    """
    Fetches all users sorted by id.

    Inputs:
    - None.

    Outputs:
    - List of user objects.

    Important side effects:
    - None.
    """
    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute("SELECT id, name, email FROM users ORDER BY id ASC;")
            rows = cursor.fetchall()
    return [_map_user(row) for row in rows]


@app.get("/api/users/{user_id}", response_model=UserRead)
def get_user(user_id: int) -> Dict[str, Any]:
    """
    Fetches one user by id.

    Inputs:
    - user_id: Primary key of user.

    Outputs:
    - Single user object.

    Important side effects:
    - None.
    """
    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                "SELECT id, name, email FROM users WHERE id = %s;",
                (user_id,),
            )
            row = cursor.fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="User not found.")
    return _map_user(row)


@app.post("/api/tasks", response_model=TaskRead)
def create_task(payload: TaskCreate) -> Dict[str, Any]:
    """
    Creates a task record.

    Inputs:
    - payload: TaskCreate data.

    Outputs:
    - Created task object.

    Important side effects:
    - Inserts a row into tasks table.
    """
    with get_connection() as connection:
        with connection.cursor() as cursor:
            if payload.user_id is not None:
                cursor.execute("SELECT id FROM users WHERE id = %s;", (payload.user_id,))
                if not cursor.fetchone():
                    raise HTTPException(status_code=400, detail="Assigned user does not exist.")

            cursor.execute(
                """
                INSERT INTO tasks (title, description, status, user_id)
                VALUES (%s, %s, %s, %s)
                RETURNING id, title, description, status, user_id;
                """,
                (payload.title, payload.description, payload.status, payload.user_id),
            )
            created = cursor.fetchone()
    return _map_task(created)


@app.get("/api/tasks", response_model=List[TaskRead])
def get_tasks(
    status: Optional[str] = Query(default=None),
    user_id: Optional[int] = Query(default=None),
) -> List[Dict[str, Any]]:
    """
    Fetches tasks with optional status and user filters.

    Inputs:
    - status: Optional status filter.
    - user_id: Optional assigned-user filter.

    Outputs:
    - List of matching task objects.

    Important side effects:
    - None.
    """
    conditions: List[str] = []
    params: List[Any] = []

    if status is not None:
        conditions.append("status = %s")
        params.append(status)
    if user_id is not None:
        conditions.append("user_id = %s")
        params.append(user_id)

    query = "SELECT id, title, description, status, user_id FROM tasks"
    if conditions:
        query += " WHERE " + " AND ".join(conditions)
    query += " ORDER BY id ASC;"

    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute(query, tuple(params))
            rows = cursor.fetchall()
    return [_map_task(row) for row in rows]


@app.get("/api/tasks/{task_id}", response_model=TaskRead)
def get_task(task_id: int) -> Dict[str, Any]:
    """
    Fetches one task by id.

    Inputs:
    - task_id: Primary key of task.

    Outputs:
    - Single task object.

    Important side effects:
    - None.
    """
    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                "SELECT id, title, description, status, user_id FROM tasks WHERE id = %s;",
                (task_id,),
            )
            row = cursor.fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Task not found.")
    return _map_task(row)


@app.put("/api/tasks/{task_id}", response_model=TaskRead)
def update_task(task_id: int, payload: TaskUpdate) -> Dict[str, Any]:
    """
    Updates one task record with provided fields.

    Inputs:
    - task_id: Primary key of task.
    - payload: TaskUpdate fields.

    Outputs:
    - Updated task object.

    Important side effects:
    - Updates a row in tasks table.
    """
    updates: List[str] = []
    params: List[Any] = []

    provided_fields = payload.model_fields_set

    if "title" in provided_fields:
        if payload.title is None:
            raise HTTPException(status_code=400, detail="Title cannot be null.")
        updates.append("title = %s")
        params.append(payload.title)
    if "description" in provided_fields:
        updates.append("description = %s")
        params.append(payload.description)
    if "status" in provided_fields:
        if payload.status is None:
            raise HTTPException(status_code=400, detail="Status cannot be null.")
        updates.append("status = %s")
        params.append(payload.status)
    if "user_id" in provided_fields:
        if payload.user_id is not None:
            with get_connection() as connection:
                with connection.cursor() as cursor:
                    cursor.execute("SELECT id FROM users WHERE id = %s;", (payload.user_id,))
                    if not cursor.fetchone():
                        raise HTTPException(status_code=400, detail="Assigned user does not exist.")
        updates.append("user_id = %s")
        params.append(payload.user_id)

    if not updates:
        raise HTTPException(status_code=400, detail="No fields provided for update.")

    params.append(task_id)
    query = (
        "UPDATE tasks SET "
        + ", ".join(updates)
        + " WHERE id = %s RETURNING id, title, description, status, user_id;"
    )

    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute(query, tuple(params))
            updated = cursor.fetchone()
    if not updated:
        raise HTTPException(status_code=404, detail="Task not found.")
    return _map_task(updated)


@app.delete("/api/tasks/{task_id}")
def delete_task(task_id: int) -> Dict[str, str]:
    """
    Deletes a task record by id.

    Inputs:
    - task_id: Primary key of task.

    Outputs:
    - Simple success message.

    Important side effects:
    - Removes a row from tasks table.
    """
    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute("DELETE FROM tasks WHERE id = %s RETURNING id;", (task_id,))
            deleted = cursor.fetchone()
    if not deleted:
        raise HTTPException(status_code=404, detail="Task not found.")
    return {"message": "Task deleted."}
