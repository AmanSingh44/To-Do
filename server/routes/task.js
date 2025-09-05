import express from "express";

import {
  createTask,
  deleteTask,
  getTask,
  getTasks,
  updateTask,
  searchTasks,
  toggleTaskStatus,
} from "../controllers/taskController.js";
import isAuth from "../middlewares/auth.js";

const router = express.Router();

router.post("/", isAuth, createTask);
router.get("/", isAuth, getTasks);
router.get("/search", isAuth, searchTasks);
router.get("/:id", isAuth, getTask);
router.delete("/:id", isAuth, deleteTask);
router.put("/:id", isAuth, updateTask);
router.patch("/:id/toggle", isAuth, toggleTaskStatus);

export default router;
