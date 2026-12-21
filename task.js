
/* AIRA DATABASE TASK MANAGEMENT */

let missionCount = 0;

// LOAD TASKS FROM MONGODB
async function loadTasks() {

    try {

        const response = await fetch(`${API}/api/tasks`);

        if (!response.ok) {
            throw new Error("Failed to load tasks");
        }

        const tasks = await response.json();

        const container =
            document.getElementById("timelineContainer");

        container.innerHTML = "";

        missionCount = tasks.length;

        tasks.forEach(task => {
            renderTask(task);
        });

        updateTaskCount();

        addLog("Tasks synchronized with MongoDB.");

    } catch (error) {

        addLog("Database connection failed: " + error.message);

    }

}


// RENDER TASK ON DASHBOARD
function renderTask(task) {

    const container =
        document.getElementById("timelineContainer");

    const item = document.createElement("div");

    item.className = "timeline-item";

    const dot = document.createElement("div");

    dot.className = "timeline-dot";

    const info = document.createElement("div");

    info.style.flex = "1";
    info.style.minWidth = "0";

    const title = document.createElement("b");

    title.textContent = task.title;

    if (task.status === "Completed") {
        title.style.textDecoration = "line-through";
        title.style.color = "#00e6a0";
    }

    const description = document.createElement("small");

    description.textContent =
        task.status + " • " +
        new Date(task.createdAt).toLocaleDateString();

    const controls = document.createElement("div");

    controls.style.display = "flex";
    controls.style.gap = "6px";
    controls.style.marginTop = "7px";

    const completeButton = document.createElement("button");

    completeButton.textContent =
        task.status === "Completed" ? "Undo" : "Complete";

    completeButton.className = "command-btn";

    completeButton.style.width = "auto";
    completeButton.style.margin = "0";
    completeButton.style.padding = "6px";

    completeButton.onclick = () => {
        updateTask(task._id, task.status);
    };

    const deleteButton = document.createElement("button");

    deleteButton.textContent = "Delete";

    deleteButton.className = "command-btn";

    deleteButton.style.width = "auto";
    deleteButton.style.margin = "0";
    deleteButton.style.padding = "6px";
    deleteButton.style.color = "#ff718b";

    deleteButton.onclick = () => {
        deleteTask(task._id);
    };

    controls.appendChild(completeButton);
    controls.appendChild(deleteButton);

    info.appendChild(title);
    info.appendChild(description);
    info.appendChild(controls);

    item.appendChild(dot);
    item.appendChild(info);

    container.appendChild(item);

}


// ADD NEW TASK TO DATABASE
async function addMission() {

    const name = prompt("Enter new AIRA task:");

    if (!name || !name.trim()) return;

    try {

        const response = await fetch(`${API}/api/tasks`, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                title: name.trim()
            })

        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        addFeed(
            "New database task created: " + name,
            "SUCCESS"
        );

        addLog("Task saved to MongoDB.");

        await loadTasks();

        updateMemory();

        speak("New task added successfully.");

    } catch (error) {

        addLog("Task save error: " + error.message);

        alert("Unable to save task. Check your backend.");

    }

}


// UPDATE TASK STATUS
async function updateTask(id, currentStatus) {

    const newStatus =
        currentStatus === "Completed"
        ? "Pending"
        : "Completed";

    try {

        const response = await fetch(
            `${API}/api/tasks/${id}`,
            {
                method: "PATCH",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    status: newStatus
                })
            }
        );

        if (!response.ok) {
            throw new Error("Update failed");
        }

        addFeed("Task status updated.", "SUCCESS");

        await loadTasks();

    } catch (error) {

        addLog("Task update failed: " + error.message);

    }

}


// DELETE TASK
async function deleteTask(id) {

    if (!confirm("Delete this task permanently?")) {
        return;
    }

    try {

        const response = await fetch(
            `${API}/api/tasks/${id}`,
            {
                method: "DELETE"
            }
        );

        if (!response.ok) {
            throw new Error("Delete failed");
        }

        addFeed("Task deleted from database.", "SUCCESS");

        await loadTasks();

    } catch (error) {

        addLog("Task deletion failed: " + error.message);

    }

}


// UPDATE TASK COUNTER
function updateTaskCount() {

    document.getElementById("taskCount").textContent =
        missionCount;

}
