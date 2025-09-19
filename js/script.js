class TodoApp {
  constructor() {
    this.tasks = JSON.parse(localStorage.getItem("todoTasks")) || [];
    this.currentFilter = "all";
    this.init();
  }

  init() {
    this.bindEvents();
    this.render();
    this.updateCounts();
    this.setMinDate();
  }

  bindEvents() {
    // Form submission
    document.getElementById("todo-form").addEventListener("submit", (e) => {
      e.preventDefault();
      this.addTask();
    });

    // Filter buttons
    document.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        this.setFilter(e.target.dataset.filter);
      });
    });

    // Real-time validation
    document
      .getElementById("task-input")
      .addEventListener("input", this.validateTaskInput);
    document
      .getElementById("date-input")
      .addEventListener("input", this.validateDateInput);
  }

  setMinDate() {
    // Set minimum date to today
    const today = new Date().toISOString().split("T")[0];
    document.getElementById("date-input").setAttribute("min", today);
  }

  validateTaskInput() {
    const input = document.getElementById("task-input");
    const error = document.getElementById("task-error");

    if (input.value.trim().length === 0 && input.value.length > 0) {
      error.textContent = "Task cannot be empty or just spaces";
      input.setCustomValidity("Task cannot be empty");
    } else if (input.value.trim().length > 100) {
      error.textContent = "Task is too long (max 100 characters)";
      input.setCustomValidity("Task too long");
    } else {
      error.textContent = "";
      input.setCustomValidity("");
    }
  }

  validateDateInput() {
    const input = document.getElementById("date-input");
    const error = document.getElementById("date-error");
    const selectedDate = new Date(input.value);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDate < today) {
      error.textContent = "Due date cannot be in the past";
      input.setCustomValidity("Date cannot be in the past");
    } else {
      error.textContent = "";
      input.setCustomValidity("");
    }
  }

  addTask() {
    const taskInput = document.getElementById("task-input");
    const dateInput = document.getElementById("date-input");

    const taskText = taskInput.value.trim();
    const dueDate = dateInput.value;

    // Validation
    if (!taskText) {
      this.showError("task-error", "Please enter a task description");
      return;
    }

    if (!dueDate) {
      this.showError("date-error", "Please select a due date");
      return;
    }

    // Create new task
    const newTask = {
      id: Date.now().toString(),
      text: taskText,
      dueDate: dueDate,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    this.tasks.unshift(newTask);
    this.saveToStorage();
    this.render();
    this.updateCounts();

    // Reset form
    taskInput.value = "";
    dateInput.value = "";
    this.clearErrors();

    // Show success feedback
    this.showSuccessMessage("Task added successfully!");
  }

  deleteTask(id) {
    const taskElement = document.querySelector(`[data-id="${id}"]`);

    if (taskElement) {
      taskElement.classList.add("removing");
      setTimeout(() => {
        this.tasks = this.tasks.filter((task) => task.id !== id);
        this.saveToStorage();
        this.render();
        this.updateCounts();
      }, 300);
    }
  }

  toggleTask(id) {
    const task = this.tasks.find((task) => task.id === id);
    if (task) {
      task.completed = !task.completed;
      this.saveToStorage();
      this.render();
      this.updateCounts();
    }
  }

  setFilter(filter) {
    this.currentFilter = filter;

    // Update active filter button
    document.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.classList.remove("active");
    });
    document.querySelector(`[data-filter="${filter}"]`).classList.add("active");

    this.render();
  }

  getFilteredTasks() {
    switch (this.currentFilter) {
      case "completed":
        return this.tasks.filter((task) => task.completed);
      case "pending":
        return this.tasks.filter((task) => !task.completed);
      default:
        return this.tasks;
    }
  }

  render() {
    const container = document.getElementById("tasks-container");
    const emptyState = document.getElementById("empty-state");
    const filteredTasks = this.getFilteredTasks();

    if (filteredTasks.length === 0) {
      container.innerHTML = "";
      emptyState.classList.add("show");
      this.updateEmptyStateMessage();
    } else {
      emptyState.classList.remove("show");
      container.innerHTML = filteredTasks
        .map((task) => this.createTaskHTML(task))
        .join("");
      this.bindTaskEvents();
    }
  }

  updateEmptyStateMessage() {
    const emptyState = document.getElementById("empty-state");
    const icon = emptyState.querySelector(".empty-icon");
    const title = emptyState.querySelector("h3");
    const message = emptyState.querySelector("p");

    switch (this.currentFilter) {
      case "completed":
        icon.textContent = "✅";
        title.textContent = "No completed tasks";
        message.textContent = "Complete some tasks to see them here!";
        break;
      case "pending":
        icon.textContent = "⏳";
        title.textContent = "No pending tasks";
        message.textContent = "Great job! All tasks are completed.";
        break;
      default:
        icon.textContent = "📝";
        title.textContent = "No tasks yet";
        message.textContent = "Add your first task above to get started!";
    }
  }

  createTaskHTML(task) {
    const dueDate = new Date(task.dueDate);
    const today = new Date();
    const isOverdue = dueDate < today && !task.completed;
    const isDueToday = dueDate.toDateString() === today.toDateString();

    let dateClass = "";
    if (isOverdue) dateClass = "overdue";
    else if (isDueToday) dateClass = "due-today";

    return `
            <div class="task-item ${
              task.completed ? "completed" : ""
            }" data-id="${task.id}">
                <div class="task-checkbox ${task.completed ? "checked" : ""}" 
                     onclick="todoApp.toggleTask('${task.id}')">
                </div>
                <div class="task-content">
                    <div class="task-text">${this.escapeHtml(task.text)}</div>
                    <div class="task-date ${dateClass}">
                        ${this.formatDate(task.dueDate)}
                        ${
                          isOverdue
                            ? "(Overdue)"
                            : isDueToday
                            ? "(Due Today)"
                            : ""
                        }
                    </div>
                </div>
                <button class="delete-btn" onclick="todoApp.deleteTask('${
                  task.id
                }')">
                    Delete
                </button>
            </div>
        `;
  }

  bindTaskEvents() {
    // Events are bound via onclick in HTML for simplicity
    // In a larger app, you'd use event delegation
  }

  updateCounts() {
    const allCount = this.tasks.length;
    const completedCount = this.tasks.filter((task) => task.completed).length;
    const pendingCount = allCount - completedCount;

    document.getElementById("all-count").textContent = allCount;
    document.getElementById("completed-count").textContent = completedCount;
    document.getElementById("pending-count").textContent = pendingCount;
  }

  saveToStorage() {
    localStorage.setItem("todoTasks", JSON.stringify(this.tasks));
  }

  showError(elementId, message) {
    const errorElement = document.getElementById(elementId);
    errorElement.textContent = message;
    setTimeout(() => {
      errorElement.textContent = "";
    }, 3000);
  }

  clearErrors() {
    document.getElementById("task-error").textContent = "";
    document.getElementById("date-error").textContent = "";
  }

  showSuccessMessage(message) {
    // Create temporary success message
    const successDiv = document.createElement("div");
    successDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #27ae60;
            color: white;
            padding: 12px 24px;
            border-radius: 8px;
            z-index: 1000;
            animation: slideIn 0.3s ease;
        `;
    successDiv.textContent = message;
    document.body.appendChild(successDiv);

    setTimeout(() => {
      successDiv.style.animation = "fadeOut 0.3s ease forwards";
      setTimeout(() => successDiv.remove(), 300);
    }, 2000);
  }

  formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }

  escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }
}

// Initialize the app when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  window.todoApp = new TodoApp();
});

// Service Worker for offline functionality (optional enhancement)
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/sw.js")
      .then((registration) => console.log("SW registered"))
      .catch((error) => console.log("SW registration failed"));
  });
}
