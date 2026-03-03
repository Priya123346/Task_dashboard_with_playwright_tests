// Shared TypeScript types used by API helpers and UI components.
export type User = {
  id: number;
  name: string;
  email: string;
};

export type Task = {
  id: number;
  title: string;
  description: string | null;
  status: string;
  user_id: number | null;
};

// Base URL for FastAPI backend; can be overridden for deployments.
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8000";

async function fetchJson<T>(path: string, init?: RequestInit): Promise<T> {
  /*
    Executes a backend HTTP request and parses JSON on success.
    Inputs: API path and optional fetch init object.
    Outputs: Typed JSON response body.
    Important side effects: Throws for non-2xx responses.
  */
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {})
    }
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `Request failed with status ${response.status}`);
  }

  return (await response.json()) as T;
}

export async function getUsers(): Promise<User[]> {
  /*
    Retrieves all users from backend.
    Inputs: None.
    Outputs: Array of users sorted by backend order.
    Important side effects: Network call to FastAPI.
  */
  return fetchJson<User[]>("/api/users");
}

export async function createUser(payload: { name: string; email: string }): Promise<User> {
  /*
    Creates a user record in backend.
    Inputs: Name and email values.
    Outputs: Created user.
    Important side effects: Persists a new user.
  */
  return fetchJson<User>("/api/users", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export async function getTasks(filters?: {
  status?: string;
  userId?: number;
}): Promise<Task[]> {
  /*
    Retrieves tasks with optional status and user filters.
    Inputs: Optional status and userId.
    Outputs: Filtered task array.
    Important side effects: Network call to FastAPI.
  */
  const query = new URLSearchParams();
  if (filters?.status) {
    query.set("status", filters.status);
  }
  if (typeof filters?.userId === "number") {
    query.set("user_id", String(filters.userId));
  }

  const suffix = query.toString() ? `?${query.toString()}` : "";
  return fetchJson<Task[]>(`/api/tasks${suffix}`);
}

export async function createTask(payload: {
  title: string;
  description?: string;
  status: string;
  user_id?: number | null;
}): Promise<Task> {
  /*
    Creates a task in backend.
    Inputs: Title, optional description, status, and optional assigned user.
    Outputs: Created task.
    Important side effects: Persists a new task.
  */
  return fetchJson<Task>("/api/tasks", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export async function updateTask(
  taskId: number,
  payload: { status?: string; user_id?: number | null }
): Promise<Task> {
  /*
    Updates selected mutable task fields.
    Inputs: Task id and partial update payload.
    Outputs: Updated task object.
    Important side effects: Modifies existing task row.
  */
  return fetchJson<Task>(`/api/tasks/${taskId}`, {
    method: "PUT",
    body: JSON.stringify(payload)
  });
}

export async function deleteTask(taskId: number): Promise<{ message: string }> {
  /*
    Deletes a task record from backend.
    Inputs: Task id.
    Outputs: Backend confirmation message.
    Important side effects: Removes one task row.
  */
  return fetchJson<{ message: string }>(`/api/tasks/${taskId}`, {
    method: "DELETE"
  });
}
