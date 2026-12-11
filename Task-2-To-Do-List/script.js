
/* =================================
   1. SELECT HTML ELEMENTS
================================= */

const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskPriority = document.getElementById("task-priority");
const taskDate = document.getElementById("task-date");
const taskList = document.getElementById("task-list");
const searchInput = document.getElementById("search-input");
const submitBtn = document.getElementById("submit-btn");
const emptyMessage = document.getElementById("empty-message");
const clearCompletedBtn = document.getElementById("clear-completed");

const totalTasks = document.getElementById("total-tasks");
const pendingTasks = document.getElementById("pending-tasks");
const doneTasks = document.getElementById("done-tasks");
const productivity = document.getElementById("productivity");

const progressLabel = document.getElementById("progress-label");
const progressFill = document.getElementById("progress-fill");


/* =================================
   2. APPLICATION STATE
================================= */

let tasks = [];

try {
    tasks = JSON.parse(localStorage.getItem("taskflow-tasks")) || [];
    
    if (!Array.isArray(tasks)) {
        tasks = [];
    }
} catch {
    tasks = [];
}

let currentFilter = "all";


/* =================================
   3. HELPER FUNCTIONS
================================= */

function getToday() {
    const date = new Date();

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function saveTasks() {
    localStorage.setItem(
        "taskflow-tasks",
        JSON.stringify(tasks)
    );
}

function createId() {
    return crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random()}`;
}

function formatDate(dateString) {
    if (!dateString) return "";

    const [year, month, day] = dateString.split("-");

    const date = new Date(year, month - 1, day);

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}


/* =================================
   4. ADD NEW TASK
================================= */

taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const text = taskInput.value.trim();
    const priority = taskPriority.value;
    const dueDate = taskDate.value;

    if (!text) {
        taskInput.focus();
        return;
    }

    if (dueDate && dueDate < getToday()) {
        alert("Please select today or a future date.");
        return;
    }

    const newTask = {
        id: createId(),
        text: text,
        priority: priority,
        dueDate: dueDate,
        completed: false,
        createdAt: new Date().toISOString()
    };

    tasks.push(newTask);

    saveTasks();

    taskForm.reset();

    renderApp();

    taskInput.focus();

});


/* =================================
   5. FILTER TASKS
================================= */

function getFilteredTasks() {

    const searchText = searchInput.value
        .trim()
        .toLowerCase();

    return tasks.filter(function(task) {

        const matchesSearch = task.text
            .toLowerCase()
            .includes(searchText);

        const matchesFilter =
            currentFilter === "all" ||
            (currentFilter === "active" && !task.completed) ||
            (currentFilter === "completed" && task.completed);

        return matchesSearch && matchesFilter;

    });

}


/* =================================
   6. RENDER TASKS
================================= */

function renderTasks() {

    taskList.innerHTML = "";

    const filteredTasks = getFilteredTasks();

    emptyMessage.style.display =
        filteredTasks.length === 0 ? "block" : "none";

    filteredTasks.forEach(function(task) {

        // Create task container
        const li = document.createElement("li");

        li.className = "task-item";

        if (task.completed) {
            li.classList.add("completed");
        }

        li.dataset.id = task.id;


        // Create checkbox
        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.className = "task-check";
        checkbox.checked = task.completed;
        checkbox.dataset.action = "complete";


        // Task details
        const details = document.createElement("div");

        details.className = "task-details";

        const title = document.createElement("p");

        title.className = "task-title";
        title.textContent = task.text;


        // Metadata
        const meta = document.createElement("div");

        meta.className = "task-meta";

        const priority = document.createElement("span");

        priority.className = `priority ${task.priority}`;
        priority.textContent =
            task.priority.charAt(0).toUpperCase() +
            task.priority.slice(1);

        meta.appendChild(priority);


        // Due date
        if (task.dueDate) {

            const deadline = document.createElement("span");

            deadline.className = "task-deadline";
            deadline.textContent = `Due: ${formatDate(task.dueDate)}`;

            if (
                task.dueDate < getToday() &&
                !task.completed
            ) {
                deadline.classList.add("overdue");
                deadline.textContent += " · Overdue";
            }

            meta.appendChild(deadline);

        }


        details.appendChild(title);
        details.appendChild(meta);


        // Action buttons
        const actions = document.createElement("div");

        actions.className = "task-actions";


        const editButton = document.createElement("button");

        editButton.className = "action-btn edit-btn";
        editButton.textContent = "Edit";
        editButton.dataset.action = "edit";


        const deleteButton = document.createElement("button");

        deleteButton.className = "action-btn delete-btn";
        deleteButton.textContent = "Delete";
        deleteButton.dataset.action = "delete";


        actions.appendChild(editButton);
        actions.appendChild(deleteButton);


        // Add all elements to task
        li.appendChild(checkbox);
        li.appendChild(details);
        li.appendChild(actions);

        taskList.appendChild(li);

    });

}


/* =================================
   7. UPDATE DASHBOARD
================================= */

function updateDashboard() {

    const total = tasks.length;

    const completed = tasks.filter(function(task) {
        return task.completed;
    }).length;

    const pending = total - completed;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);


    totalTasks.textContent = total;
    pendingTasks.textContent = pending;
    doneTasks.textContent = completed;

    productivity.textContent = `${percentage}%`;

    progressLabel.textContent = `${percentage}%`;

    progressFill.style.width = `${percentage}%`;


    // Sidebar counts
    document.getElementById("all-count").textContent = total;
    document.getElementById("active-count").textContent = pending;
    document.getElementById("completed-count").textContent = completed;

}


/* =================================
   8. FILTER NAVIGATION
================================= */

function setFilter(filter) {

    currentFilter = filter;

    document.querySelectorAll("[data-filter]").forEach(function(button) {

        button.classList.toggle(
            "active",
            button.dataset.filter === filter
        );

    });

    renderTasks();

}

document.querySelectorAll("[data-filter]").forEach(function(button) {

    button.addEventListener("click", function() {
        setFilter(button.dataset.filter);
    });

});


/* =================================
   9. SEARCH TASKS
================================= */

searchInput.addEventListener("input", function() {
    renderTasks();
});


/* =================================
   10. TASK ACTIONS
================================= */

taskList.addEventListener("click", function(event) {

    const button = event.target.closest("button");

    if (!button || !taskList.contains(button)) {
        return;
    }

    const li = button.closest(".task-item");
    const taskId = li.dataset.id;

    const action = button.dataset.action;

    if (action === "edit") {

        const selectedTask = tasks.find(function(task) {
            return task.id === taskId;
        });

        if (!selectedTask) return;

        const updatedText = prompt(
            "Edit your task:",
            selectedTask.text
        );

        if (updatedText === null) return;

        if (updatedText.trim() === "") {
            alert("Task cannot be empty.");
            return;
        }

        selectedTask.text = updatedText.trim();

    }

    else if (action === "delete") {

        const confirmDelete = confirm(
            "Are you sure you want to delete this task?"
        );

        if (!confirmDelete) return;

        tasks = tasks.filter(function(task) {
            return task.id !== taskId;
        });

    }

    saveTasks();
    renderApp();

});


/* =================================
   11. COMPLETE TASKS
================================= */

taskList.addEventListener("change", function(event) {

    if (!event.target.matches(".task-check")) {
        return;
    }

    const li = event.target.closest(".task-item");

    if (!li) return;

    const taskId = li.dataset.id;

    const selectedTask = tasks.find(function(task) {
        return task.id === taskId;
    });

    if (!selectedTask) return;

    selectedTask.completed = event.target.checked;

    saveTasks();
    renderApp();

});


/* =================================
   12. CLEAR COMPLETED TASKS
================================= */

clearCompletedBtn.addEventListener("click", function() {

    const hasCompletedTasks = tasks.some(function(task) {
        return task.completed;
    });

    if (!hasCompletedTasks) {
        alert("There are no completed tasks to clear.");
        return;
    }

    const confirmClear = confirm(
        "Delete all completed tasks?"
    );

    if (!confirmClear) return;

    tasks = tasks.filter(function(task) {
        return !task.completed;
    });

    saveTasks();
    renderApp();

});


/* =================================
   13. RENDER ENTIRE APPLICATION
================================= */

function renderApp() {

    renderTasks();

    updateDashboard();

}


/* =================================
   14. DISPLAY CURRENT DATE
================================= */

document.getElementById("today-date").textContent =
    new Date().toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric"
    });


/* =================================
   15. INITIALIZE APPLICATION
================================= */

renderApp();

