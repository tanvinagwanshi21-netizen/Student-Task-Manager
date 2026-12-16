
const API = "api/tasks.php";

let allTasks = [];

// Display message
function showMessage(message) {
    document.getElementById("message").textContent = message;
}

// Load tasks using GET
async function loadTasks() {
    try {
        let response = await fetch(API);
        let result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Unable to load tasks");
        }

        // PostgreSQL API returns a direct array
        allTasks = result;

        displayTasks();

    } catch (error) {
        showMessage(error.message);
    }
}

// Display tasks dynamically
function displayTasks() {
    let list = document.getElementById("taskList");
    let filter = document.getElementById("filterStatus").value;

    list.innerHTML = "";

    let tasks = allTasks.filter(function(task) {
        return filter === "All" || task.status === filter;
    });

    if (tasks.length === 0) {
        list.textContent = "No tasks found.";
        return;
    }

    tasks.forEach(function(task) {
        let card = document.createElement("div");
        card.className = "task-card";

        if (task.status === "Completed") {
            card.classList.add("completed");
        }

        let title = document.createElement("h3");
        title.textContent = task.title;

        let description = document.createElement("p");
        description.textContent = task.description || "No description";

        let status = document.createElement("p");
        status.textContent = "Status: " + task.status;

        // Update button
        let updateButton = document.createElement("button");

        updateButton.textContent =
            task.status === "Pending" ? "Mark Completed" : "Mark Pending";

        updateButton.addEventListener("click", function() {
            updateTask(task.id, task.status);
        });

        // Delete button
        let deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {
            deleteTask(task.id);
        });

        card.appendChild(title);
        card.appendChild(description);
        card.appendChild(status);
        card.appendChild(updateButton);
        card.appendChild(deleteButton);

        list.appendChild(card);
    });
}

// Add task using POST
document.getElementById("taskForm")
.addEventListener("submit", async function(event) {
    event.preventDefault();

    let title = document.getElementById("title").value.trim();
    let description = document.getElementById("description").value.trim();

    if (title === "") {
        showMessage("Please enter a task title.");
        return;
    }

    try {
        let response = await fetch(API, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                title: title,
                description: description
            })
        });

        let result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Unable to add task");
        }

        showMessage(result.message);
        document.getElementById("taskForm").reset();

        await loadTasks();

    } catch (error) {
        showMessage(error.message);
    }
});

// Update task using PUT
async function updateTask(id, currentStatus) {
    let newStatus =
        currentStatus === "Pending" ? "Completed" : "Pending";

    try {
        let response = await fetch(API, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                id: id,
                status: newStatus
            })
        });

        let result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Unable to update task");
        }

        showMessage(result.message);
        await loadTasks();

    } catch (error) {
        showMessage(error.message);
    }
}

// Delete task using DELETE
async function deleteTask(id) {
    if (!confirm("Are you sure you want to delete this task?")) {
        return;
    }

    try {
        let response = await fetch(API, {
            method: "DELETE",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                id: id
            })
        });

        let result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Unable to delete task");
        }

        showMessage(result.message);
        await loadTasks();

    } catch (error) {
        showMessage(error.message);
    }
}

// Filter tasks
document.getElementById("filterStatus")
.addEventListener("change", displayTasks);

// Load tasks when page opens
loadTasks();
