
require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const Task = require("./models/Task");

const app = express();

app.use(cors());
app.use(express.json());

// MongoDB connection
mongoose.connect(process.env.MONGO_URI)
.then(() => {
    console.log("MongoDB Connected Successfully");
})
.catch(error => {
    console.error("MongoDB Connection Error:", error.message);
});

// Server status
app.get("/", (req, res) => {
    res.json({
        message: "AIRA 2.0 Backend Running",
        database: mongoose.connection.readyState === 1
            ? "Connected"
            : "Disconnected"
    });
});

// GET ALL TASKS
app.get("/api/tasks", async (req, res) => {

    try {

        const tasks = await Task.find()
            .sort({ createdAt: -1 });

        res.json(tasks);

    } catch (error) {

        res.status(500).json({
            message: "Unable to fetch tasks"
        });

    }

});

// ADD NEW TASK
app.post("/api/tasks", async (req, res) => {

    try {

        const { title, description } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({
                message: "Task title is required"
            });
        }

        const task = new Task({
            title: title.trim(),
            description: description || ""
        });

        await task.save();

        res.status(201).json({
            message: "Task added successfully",
            task
        });

    } catch (error) {

        res.status(500).json({
            message: "Unable to save task"
        });

    }

});

// MARK TASK COMPLETED
app.patch("/api/tasks/:id", async (req, res) => {

    try {

        const { status } = req.body;

        if (!["Pending", "Completed"].includes(status)) {
            return res.status(400).json({
                message: "Invalid task status"
            });
        }

        const task = await Task.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true, runValidators: true }
        );

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.json({
            message: "Task updated successfully",
            task
        });

    } catch (error) {

        res.status(500).json({
            message: "Unable to update task"
        });

    }

});

// DELETE TASK
app.delete("/api/tasks/:id", async (req, res) => {

    try {

        const task = await Task.findByIdAndDelete(
            req.params.id
        );

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.json({
            message: "Task deleted successfully"
        });

    } catch (error) {

        res.status(500).json({
            message: "Unable to delete task"
        });

    }

});

// Start server
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`AIRA Backend running on port ${PORT}`);
});
