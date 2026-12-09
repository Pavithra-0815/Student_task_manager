
// Get HTML elements

const taskForm = document.getElementById("taskForm");
const taskName = document.getElementById("taskName");
const subject = document.getElementById("subject");
const dueDate = document.getElementById("dueDate");
const priority = document.getElementById("priority");

const taskList = document.getElementById("taskList");
const totalTasks = document.getElementById("totalTasks");
const pendingTasks = document.getElementById("pendingTasks");
const completedTasks = document.getElementById("completedTasks");

const searchInput = document.getElementById("searchInput");
const filterTasks = document.getElementById("filterTasks");
const clearCompleted = document.getElementById("clearCompleted");

// Load saved tasks from browser storage

let tasks = [];

try {
    tasks = JSON.parse(
        localStorage.getItem("studentTasks")
    ) || [];

    if (!Array.isArray(tasks)) {
        tasks = [];
    }
} catch (error) {
    tasks = [];
}

// Save tasks

function saveTasks() {
    localStorage.setItem(
        "studentTasks",
        JSON.stringify(tasks)
    );
}

// Update dashboard statistics

function updateStats() {

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const pending = tasks.length - completed;

    totalTasks.textContent = tasks.length;
    pendingTasks.textContent = pending;
    completedTasks.textContent = completed;
}

// Format date for display

function formatDate(dateString) {

    const date = new Date(dateString + "T00:00:00");

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

// Display all tasks

function displayTasks() {

    taskList.innerHTML = "";

    const searchText = searchInput.value.toLowerCase();
    const selectedFilter = filterTasks.value;

    const filteredTasks = tasks.filter(task => {

        const matchesSearch =
            task.name.toLowerCase().includes(searchText) ||
            task.subject.toLowerCase().includes(searchText);

        const matchesFilter =
            selectedFilter === "All" ||
            (selectedFilter === "Pending" && !task.completed) ||
            (selectedFilter === "Completed" && task.completed);

        return matchesSearch && matchesFilter;

    });

    if (filteredTasks.length === 0) {

        const emptyMessage = document.createElement("div");
        emptyMessage.className = "empty-message";
        emptyMessage.textContent = "No tasks found. Add a new task! 🎓";

        taskList.appendChild(emptyMessage);
        updateStats();
        return;
    }

    filteredTasks.forEach(task => {

        const taskCard = document.createElement("div");

        taskCard.className = "task-item";

        if (task.completed) {
            taskCard.classList.add("completed");
        }

        // Task details

        const details = document.createElement("div");
        details.className = "task-details";

        const heading = document.createElement("h3");
        heading.textContent = task.name;

        const subjectText = document.createElement("p");
        subjectText.textContent = "📘 Subject: " + task.subject;

        const dateText = document.createElement("p");
        dateText.textContent = "📅 Due Date: " + formatDate(task.date);

        const priorityLabel = document.createElement("span");
        priorityLabel.className = "priority " + task.priority;
        priorityLabel.textContent = task.priority + " Priority";

        const statusText = document.createElement("p");
        statusText.textContent = task.completed
            ? "✅ Completed"
            : "⏳ Pending";

        details.append(
            heading,
            subjectText,
            dateText,
            priorityLabel,
            statusText
        );

        // Action buttons

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const completeButton = document.createElement("button");
        completeButton.className = "complete-btn";
        completeButton.textContent = task.completed
            ? "Undo"
            : "Complete";

        completeButton.addEventListener("click", () => {

            const currentTask = tasks.find(
                item => item.id === task.id
            );

            if (currentTask) {
                currentTask.completed = !currentTask.completed;
                saveTasks();
                displayTasks();
            }

        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {

            tasks = tasks.filter(
                item => item.id !== task.id
            );

            saveTasks();
            displayTasks();

        });

        actions.append(completeButton, deleteButton);

        taskCard.append(details, actions);

        taskList.appendChild(taskCard);

    });

    updateStats();
}

// Add new task

taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = taskName.value.trim();
    const subjectName = subject.value.trim();
    const date = dueDate.value;

    if (!name || !subjectName || !date) {
        alert("Please fill in all the fields!");
        return;
    }

    const newTask = {

        id: Date.now().toString() +
            Math.random().toString(36).slice(2),

        name: name,
        subject: subjectName,
        date: date,
        priority: priority.value,
        completed: false

    };

    tasks.push(newTask);

    saveTasks();

    taskForm.reset();

    priority.value = "Medium";

    displayTasks();

    alert("Task added successfully! 🎉");

});

// Search tasks

searchInput.addEventListener("input", displayTasks);

// Filter tasks

filterTasks.addEventListener("change", displayTasks);

// Clear completed tasks

clearCompleted.addEventListener("click", function() {

    const completedCount = tasks.filter(
        task => task.completed
    ).length;

    if (completedCount === 0) {
        alert("There are no completed tasks to clear.");
        return;
    }

    const confirmDelete = confirm(
        "Are you sure you want to clear all completed tasks?"
    );

    if (confirmDelete) {

        tasks = tasks.filter(
            task => !task.completed
        );

        saveTasks();
        displayTasks();

    }

});

// Set minimum date to today

const today = new Date();

const localToday = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
].join("-");

dueDate.min = localToday;

// Load tasks when website opens

displayTasks();
