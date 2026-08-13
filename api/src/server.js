require("dotenv").config();

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const tenantRoutes = require("./routes/tenants");
const submissionRoutes = require("./routes/submissions");

const app = express();

// Dynamic CORS configuration allowing localhost and wildcard example.local subdomains & custom origins
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      // Allow localhost, example.local, and any port
      if (
        origin.includes("localhost") ||
        origin.includes("127.0.0.1") ||
        origin.includes("example.local")
      ) {
        return callback(null, true);
      }
      // Allow all origins in dev mode
      return callback(null, true);
    },
    credentials: true,
  })
);

app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/tenants", tenantRoutes);
app.use("/api", submissionRoutes);

const PORT = process.env.PORT || 4000;

async function start() {
  try {
    const mongoUri = process.env.MONGODB_URI || "mongodb://localhost:27017/multitenant_poc";
    await mongoose.connect(mongoUri);

    console.log(`MongoDB connected to: ${mongoUri}`);

    app.listen(PORT, () => {
      console.log(`API running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start API:", error);
    process.exit(1);
  }
}

start();