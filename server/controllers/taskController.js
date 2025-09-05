import Task from "../models/task.js";
import { isValidObjectId } from "mongoose";

export const createTask = async (req, res) => {
  try {
    const { title, description } = req.body;

    if (!title || !description) {
      return res
        .status(400)
        .json({ error: "Title and description are required" });
    }

    const userId = req.user.id;

    const newTask = new Task({ title, description, user: userId });
    await newTask.save();

    res.status(201).json({
      task: {
        title: newTask.title,
        description: newTask.description,
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getTasks = async (req, res) => {
  try {
    const userId = req.user.id;

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5;

    const skip = (page - 1) * limit;

    const tasks = await Task.find({ user: userId })
      .sort({ createdAt: -1 }) // latest first
      .skip(skip)
      .limit(limit);

    const total = await Task.countDocuments({ user: userId });

    res.status(200).json({
      tasks,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.log("Error while fetching tasks", error);
    res.status(500).json({ error: "Error while fetching tasks" });
  }
};

export const getTask = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id))
      return res.status(400).json({ error: "Invalid task ID" });
    const task = await Task.findOne({ _id: id, user: req.user.id });
    if (!task) {
      return res.status(404).json({ error: "Task not found" });
    }
    res.status(200).json(task);
  } catch (error) {
    console.log("Error while fetching task", error);
    res.status(500).json({ error: "Error while fetching task" });
  }
};

export const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id))
      return res.status(400).json({ error: "Invalid task ID" });
    const task = await Task.findOneAndDelete({ _id: id, user: req.user.id });
    if (!task) return res.status(404).json({ error: "Task not found!" });

    await Task.findByIdAndDelete(id);
    res.json({ message: "Task removed sucessfully" });
  } catch (error) {
    console.log("Error while deleting task", error);
    res.status(500).json({ error: "Error while deleting task" });
  }
};

export const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description } = req.body;
    if (!isValidObjectId(id))
      return res.status(400).json({ error: "Invalid task ID" });
    const task = await Task.findOne({ _id: id, user: req.user.id });
    if (!task)
      return res
        .status(404)
        .json({ error: "Invalid request, task not found!" });

    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;

    const updatedTask = await task.save();

    res
      .status(200)
      .json({ message: "Task updated successfully", task: updatedTask });
  } catch (error) {
    console.log("Error while updating task", error);
    res.status(500).json({ error: "Error while updating task" });
  }
};

export const searchTasks = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q) {
      return res.status(400).json({ error: "Search query is required" });
    }

    const results = await Task.find({
      $or: [
        { title: { $regex: q, $options: "i" } },
        { description: { $regex: q, $options: "i" } },
      ],
    });

    if (results.length === 0) {
      return res
        .status(404)
        .json({ error: "No tasks found matching your query" });
    }

    res.status(200).json(results);
  } catch (error) {
    console.error("Error while searching tasks:", error);
    res.status(500).json({ error: "Server error while searching tasks" });
  }
};

export const toggleTaskStatus = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id))
      return res.status(400).json({ error: "Invalid task ID" });

    const task = await Task.findOne({ _id: id, user: req.user.id });
    if (!task)
      return res.status(404).json({ error: "Task not found or unauthorized" });

    task.completed = !task.completed;
    const updatedTask = await task.save();

    res.status(200).json({ message: "Task status toggled", task: updatedTask });
  } catch (error) {
    console.error("Error toggling task:", error);
    res.status(500).json({ error: "Error toggling task" });
  }
};
