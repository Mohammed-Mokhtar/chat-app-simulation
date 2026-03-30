import jwt from "jsonwebtoken";
import { User } from "../../database/models/users.model.js";

export const auth = async (req, res, next) => {
  try {
    const { token } = req.headers;
    if (!token) return res.status(401).json({ message: "token is required" });
    const payload = jwt.verify(token, "secret_key");
    const user = await User.findById(payload.id);
    if (!user)
      return res.status(404).json({ message: "this user is not exist" });
    req.user = user;
    next();
  } catch (err) {
    res.status(401).json({ message: "invalid token", error: err.message });
  }
};
