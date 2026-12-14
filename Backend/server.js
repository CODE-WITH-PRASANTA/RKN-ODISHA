const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const categoryRoute = require("./route/categoryRoute");
const breakingNewsRoute = require("./route/breakingNewsRoute");

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/rkn_odisha";

app.use(cors());
app.use(express.json({ limit: "10mb" }));

app.get("/", (req, res) => {
  res.json({ status: "ok", message: "Backend server is running" });
});

app.use("/api/categories", categoryRoute);
app.use("/api/breaking-news", breakingNewsRoute);

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("Connected to MongoDB");
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection error:", error.message);
    process.exit(1);
  });
