// Playwright test imports for browser interactions and assertions.
import { expect, test, type Page } from "@playwright/test";

function buildUniqueValue(prefix: string): string {
  /*
    Produces unique values to avoid clashes across repeated test runs.
    Inputs: Prefix string for readability.
    Outputs: Unique string containing timestamp.
    Important side effects: None.
  */
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}

function getTaskItemByTitle(page: Page, title: string) {
  /*
    Locates the task list item element by task title text.
    Inputs: Playwright page object and task title.
    Outputs: Locator for matching task list item.
    Important side effects: None.
  */
  return page.locator("li.task-item", {
    has: page.locator("h3", { hasText: title })
  });
}

test("creates user and task, updates assignment/status, filters and deletes task", async ({ page }) => {
  const userName = buildUniqueValue("User");
  const userEmail = `${buildUniqueValue("user").toLowerCase()}@example.com`;
  const taskTitle = buildUniqueValue("Task");

  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Task Management Dashboard" })).toBeVisible();

  await page.getByTestId("user-name-input").fill(userName);
  await page.getByTestId("user-email-input").fill(userEmail);
  await page.getByTestId("create-user-button").click();

  await expect(page.getByTestId("task-assignee-input")).toContainText(userName);

  await page.getByTestId("task-title-input").fill(taskTitle);
  await page.getByTestId("task-description-input").fill("Initial description");
  await page.getByTestId("task-status-input").selectOption("pending");
  await page.getByTestId("task-assignee-input").selectOption({ label: userName });
  await page.getByTestId("create-task-button").click();

  const taskItem = getTaskItemByTitle(page, taskTitle);
  await expect(taskItem).toBeVisible();
  await expect(taskItem).toContainText("Assigned To: " + userName);

  await taskItem.getByLabel("Status").selectOption("completed");
  await expect(taskItem.getByLabel("Status")).toHaveValue("completed");

  await page.getByTestId("filter-status-select").selectOption("completed");
  await page.getByTestId("filter-user-select").selectOption({ label: userName });
  await page.getByTestId("apply-filter-button").click();
  await expect(taskItem).toBeVisible();

  await taskItem.getByRole("button", { name: "Delete Task" }).click();
  await expect(page.locator("li.task-item", { has: page.locator("h3", { hasText: taskTitle }) })).toHaveCount(0);
});
