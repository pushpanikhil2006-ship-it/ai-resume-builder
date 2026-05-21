import dotenv from "dotenv";
import { connectDB } from "./config/db.js";
import { createApp } from "./app.js";

dotenv.config();

// DEBUG: Verify environment variables
console.log("ENV DEBUG CHECK:");
console.log("MONGO_URI:", process.env.MONGO_URI ? "SET" : "UNDEFINED");
console.log("JWT_SECRET:", process.env.JWT_SECRET ? "SET" : "UNDEFINED");
console.log("PORT:", process.env.PORT);
console.log("CLIENT_URL:", process.env.CLIENT_URL);

const app = createApp();

const port = process.env.PORT || 5001;
connectDB()
  .then(() => app.listen(port, () => console.log(`Server running on ${port}`)))
  .catch((error) => {
    console.error("Database connection failed:", error.message);
    process.exit(1);
  });
