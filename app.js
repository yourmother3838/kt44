
import express from "express";
import path from "path";
import fileUpload from "express-fileupload";
import { fileURLToPath } from "url";
import connectDB from "./src/config/db.js";

import userRouter from "./src/routes/userRoute.js";
import episodeRouter from "./src/routes/episodeRoute.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.use(express.json());
app.use(fileUpload({ createParentPath: true }));
app.use("/uploads", express.static(path.resolve(__dirname, "uploads")));

app.use("/api", userRouter);
app.use("/api", episodeRouter);

connectDB();

const PORT = 5000;

app.listen(PORT, () => {
  console.log("Сервер успешно запущен: " + PORT);
});
