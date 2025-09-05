import express from "express";
import dotenv from "dotenv";
import connectDB from "./db/index.js";
import taskRouter from "./routes/task.js";
import userRouter from "./routes/user.js";
import cookieParser from "cookie-parser";

dotenv.config();

const app = express();

const PORT = process.env.PORT;
connectDB();

app.use(express.json());
app.use(cookieParser());
app.use("/api/task", taskRouter);
app.use("/api/user", userRouter);
// app.get("/", (req, res) => {
//   res.send("hello from backend");
// });

app.listen(PORT, () => {
  console.log(`Server sucessfully running at port ${PORT}`);
});
