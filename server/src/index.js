import dotenv from "dotenv";
import { connectDB } from "./config/db.js";
import { createApp } from "./app.js";

dotenv.config();
const app = createApp();

const port = process.env.PORT || 5001;
connectDB()
  .then(() => app.listen(port, () => console.log(`Server running on ${port}`)))
  .catch((error) => {
    console.error("Database connection failed:", error.message);
    process.exit(1);
  });
