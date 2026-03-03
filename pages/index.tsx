// React and Next.js imports for stateful UI interactions.
import { FormEvent, useEffect, useMemo, useState } from "react";

// Local API helper imports for backend operations.
import {
  Task,
  User,
  createTask,
  createUser,
  deleteTask,
  getTasks,
  getUsers,
  updateTask
} from "../lib/api";

const TASK_STATUSES = ["pending", "in_progress", "completed"] as const;

export default function HomePage() {
  /*
    Renders the task dashboard and orchestrates CRUD/assignment flows.
    Inputs: None.
    Outputs: Dashboard page JSX.
    Important side effects: Performs network requests to backend.
  */
  const [users, setUsers] = useState<User[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const [userName, setUserName] = useState<string>("");
  const [userEmail, setUserEmail] = useState<string>("");

  const [taskTitle, setTaskTitle] = useState<string>("");
  const [taskDescription, setTaskDescription] = useState<string>("");
  const [taskStatus, setTaskStatus] = useState<string>("pending");
  const [taskAssignee, setTaskAssignee] = useState<string>("");

  const [statusFilter, setStatusFilter] = useState<string>("");
  const [userFilter, setUserFilter] = useState<string>("");

  const userLookup = useMemo(() => {
    /*
      Builds a quick user-id lookup map for task rendering.
      Inputs: Users state.
      Outputs: Map from user id to user object.
      Important side effects: None.
    */
    return new Map(users.map((user) => [user.id, user]));
  }, [users]);

  useEffect(() => {
    /*
      Loads initial users and tasks when page mounts.
      Inputs: None.
      Outputs: None.
      Important side effects: Triggers backend requests.
    */
    void refreshAll();
  }, []);

  async function refreshAll() {
    /*
      Refreshes users and tasks without active filters.
      Inputs: None.
      Outputs: None.
      Important side effects: Updates UI state via network responses.
    */
    setErrorMessage("");
    setIsLoading(true);
    try {
      const [nextUsers, nextTasks] = await Promise.all([getUsers(), getTasks()]);
      setUsers(nextUsers);
      setTasks(nextTasks);
    } catch (error) {
      setErrorMessage((error as Error).message);
    } finally {
      setIsLoading(false);
    }
  }

  async function applyFilters() {
    /*
      Fetches tasks based on selected filter values.
      Inputs: Current status and user filter state.
      Outputs: None.
      Important side effects: Replaces displayed task list.
    */
    setErrorMessage("");
    setIsLoading(true);
    try {
      const filteredTasks = await getTasks({
        status: statusFilter || undefined,
        userId: userFilter ? Number(userFilter) : undefined
      });
      setTasks(filteredTasks);
    } catch (error) {
      setErrorMessage((error as Error).message);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleUserSubmit(event: FormEvent<HTMLFormElement>) {
    /*
      Submits create-user form and refreshes user list.
      Inputs: Form submit event.
      Outputs: None.
      Important side effects: Creates user row through backend API.
    */
    event.preventDefault();
    setErrorMessage("");
    try {
      await createUser({ name: userName.trim(), email: userEmail.trim() });
      setUserName("");
      setUserEmail("");
      const nextUsers = await getUsers();
      setUsers(nextUsers);
    } catch (error) {
      setErrorMessage((error as Error).message);
    }
  }

  async function handleTaskSubmit(event: FormEvent<HTMLFormElement>) {
    /*
      Submits create-task form and refreshes visible task list.
      Inputs: Form submit event.
      Outputs: None.
      Important side effects: Creates task row through backend API.
    */
    event.preventDefault();
    setErrorMessage("");
    try {
      await createTask({
        title: taskTitle.trim(),
        description: taskDescription.trim() || undefined,
        status: taskStatus,
        user_id: taskAssignee ? Number(taskAssignee) : null
      });
      setTaskTitle("");
      setTaskDescription("");
      setTaskStatus("pending");
      setTaskAssignee("");
      await applyFilters();
    } catch (error) {
      setErrorMessage((error as Error).message);
    }
  }

  async function handleStatusChange(taskId: number, nextStatus: string) {
    /*
      Updates task status and keeps list in sync with active filters.
      Inputs: Task id and selected status.
      Outputs: None.
      Important side effects: Updates backend task row.
    */
    setErrorMessage("");
    try {
      await updateTask(taskId, { status: nextStatus });
      await applyFilters();
    } catch (error) {
      setErrorMessage((error as Error).message);
    }
  }

  async function handleAssignmentChange(taskId: number, nextUserId: string) {
    /*
      Assigns or unassigns a task to a user.
      Inputs: Task id and selected user id string.
      Outputs: None.
      Important side effects: Updates backend task assignee.
    */
    setErrorMessage("");
    try {
      await updateTask(taskId, {
        user_id: nextUserId ? Number(nextUserId) : null
      });
      await applyFilters();
    } catch (error) {
      setErrorMessage((error as Error).message);
    }
  }

  async function handleDelete(taskId: number) {
    /*
      Deletes one task and refreshes the displayed task list.
      Inputs: Task id.
      Outputs: None.
      Important side effects: Removes backend task record.
    */
    setErrorMessage("");
    try {
      await deleteTask(taskId);
      await applyFilters();
    } catch (error) {
      setErrorMessage((error as Error).message);
    }
  }

  return (
    <main className="page">
      <section className="panel">
        <h1>Task Management Dashboard</h1>
        <p className="subtitle">Create users, create tasks, assign ownership, and update status.</p>
        {errorMessage ? (
          <p role="alert" data-testid="error-message" className="error">
            {errorMessage}
          </p>
        ) : null}
      </section>

      <div className="dashboard-grid">
        <div className="left-column">
          <section className="panel">
            <h2>Create User</h2>
            <form onSubmit={handleUserSubmit} className="form-grid">
              <label htmlFor="user-name">Name</label>
              <input
                id="user-name"
                data-testid="user-name-input"
                value={userName}
                onChange={(event) => setUserName(event.target.value)}
                required
              />

              <label htmlFor="user-email">Email</label>
              <input
                id="user-email"
                data-testid="user-email-input"
                type="email"
                value={userEmail}
                onChange={(event) => setUserEmail(event.target.value)}
                required
              />

              <button data-testid="create-user-button" type="submit">
                Create User
              </button>
            </form>
          </section>

          <section className="panel">
            <h2>Create Task</h2>
            <form onSubmit={handleTaskSubmit} className="form-grid">
              <label htmlFor="task-title">Title</label>
              <input
                id="task-title"
                data-testid="task-title-input"
                value={taskTitle}
                onChange={(event) => setTaskTitle(event.target.value)}
                required
              />

              <label htmlFor="task-description">Description</label>
              <textarea
                id="task-description"
                data-testid="task-description-input"
                value={taskDescription}
                onChange={(event) => setTaskDescription(event.target.value)}
              />

              <label htmlFor="task-status">Status</label>
              <select
                id="task-status"
                data-testid="task-status-input"
                value={taskStatus}
                onChange={(event) => setTaskStatus(event.target.value)}
              >
                {TASK_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>

              <label htmlFor="task-assignee">Assign User</label>
              <select
                id="task-assignee"
                data-testid="task-assignee-input"
                value={taskAssignee}
                onChange={(event) => setTaskAssignee(event.target.value)}
              >
                <option value="">Unassigned</option>
                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name}
                  </option>
                ))}
              </select>

              <button data-testid="create-task-button" type="submit">
                Create Task
              </button>
            </form>
          </section>
        </div>

        <div className="right-column">
          <section className="panel">
            <div className="tasks-header">
              <h2>Tasks</h2>
              <div className="task-toolbar">
                <div className="toolbar-field">
                  <label htmlFor="filter-status">Status</label>
                  <select
                    id="filter-status"
                    data-testid="filter-status-select"
                    value={statusFilter}
                    onChange={(event) => setStatusFilter(event.target.value)}
                  >
                    <option value="">All</option>
                    {TASK_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="toolbar-field">
                  <label htmlFor="filter-user">User</label>
                  <select
                    id="filter-user"
                    data-testid="filter-user-select"
                    value={userFilter}
                    onChange={(event) => setUserFilter(event.target.value)}
                  >
                    <option value="">All</option>
                    {users.map((user) => (
                      <option key={user.id} value={user.id}>
                        {user.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="toolbar-actions">
                  <button data-testid="apply-filter-button" onClick={() => void applyFilters()} type="button">
                    Apply
                  </button>
                  <button data-testid="reset-filter-button" onClick={() => void refreshAll()} type="button">
                    Reset
                  </button>
                </div>
              </div>
            </div>
            {isLoading ? <p data-testid="loading-state">Loading...</p> : null}
            {!isLoading && tasks.length === 0 ? <p data-testid="empty-state">No tasks found.</p> : null}

            <ul className="task-list" data-testid="task-list">
              {tasks.map((task) => (
                <li key={task.id} data-testid={`task-item-${task.id}`} className="task-item">
                  <h3>{task.title}</h3>
                  <p>{task.description || "No description"}</p>
                  <p>
                    Assigned To: {task.user_id ? userLookup.get(task.user_id)?.name || `User ${task.user_id}` : "Unassigned"}
                  </p>

                  <label htmlFor={`task-status-${task.id}`}>Status</label>
                  <select
                    id={`task-status-${task.id}`}
                    data-testid={`task-status-select-${task.id}`}
                    value={task.status}
                    onChange={(event) => void handleStatusChange(task.id, event.target.value)}
                  >
                    {TASK_STATUSES.map((status) => (
                      <option key={`${task.id}-${status}`} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>

                  <label htmlFor={`task-assignee-${task.id}`}>Assign</label>
                  <select
                    id={`task-assignee-${task.id}`}
                    data-testid={`task-assignee-select-${task.id}`}
                    value={task.user_id ?? ""}
                    onChange={(event) => void handleAssignmentChange(task.id, event.target.value)}
                  >
                    <option value="">Unassigned</option>
                    {users.map((user) => (
                      <option key={`${task.id}-user-${user.id}`} value={user.id}>
                        {user.name}
                      </option>
                    ))}
                  </select>

                  <button
                    data-testid={`delete-task-button-${task.id}`}
                    onClick={() => void handleDelete(task.id)}
                    type="button"
                  >
                    Delete Task
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </main>
  );
}
