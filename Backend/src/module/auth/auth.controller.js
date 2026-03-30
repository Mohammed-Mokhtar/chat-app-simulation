import { Router } from "express";
import jwt from "jsonwebtoken";
import { User } from "../../database/models/users.model.js";

const router = Router();

router.post("/signup", async (req, res) => {
  const { name, email, password } = req.body;
  const existedEmail = await User.findOne({ email });
  if (existedEmail) return res.json({ message: "user already exist" });
  const userAdded = await User.create({ name, email, password });
  res.status(201).json({ message: "user added", userAdded });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const existedUser = await User.findOne({ email, password });
  if (!existedUser)
    return res.status(401).json({ message: "email or password are incorrect" });
  const token = jwt.sign({ id: existedUser._id }, "secret_key");
  res
    .status(200)
    .json({ message: "login success", token, userId: existedUser._id });
});

export default router;
