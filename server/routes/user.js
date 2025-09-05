import express from "express";

import { register, login, logout } from "../controllers/userController.js";

import userValidation from "../middlewares/validate.js";
import isAuth from "../middlewares/auth.js";

const router = express.Router();

router.post("/register", userValidation, register);
router.post("/login", login);
router.post("/logout", logout);

router.get("/is-auth", isAuth, async (req, res) => {
  const { user } = req;

  res.json({
    user: {
      id: user.id,
      name: user.username,
    },
  });
});

export default router;
