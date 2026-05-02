const express = require("express");
const cors = require("cors");

const categoryController = require("./controller/category");
const sleepRecordController = require("./controller/sleepRecord");

const app = express();
const port = 8888;

// === Middleware ===
app.use(cors()); // povoli volani z React frontendu (jiny port)
app.use(express.json()); // parsuje application/json -> req.body
app.use(express.urlencoded({ extended: true })); // parsuje form data

// === Healthcheck ===
app.get("/", (req, res) => {
  res.json({
    name: "SleepTrack backend",
    status: "running",
    endpoints: ["/category", "/sleepRecord"],
  });
});

// === Registrace controlleru ===
app.use("/category", categoryController);
app.use("/sleepRecord", sleepRecordController);

// === 404 - neznama routa ===
app.use((req, res) => {
  res.status(404).json({
    code: "endpointNotFound",
    message: `Endpoint ${req.method} ${req.originalUrl} not found`,
  });
});

// === Globalni error handler (4 argumenty - tak Express pozna error middleware) ===
app.use((err, req, res, next) => {
  console.error("[ERROR]", err);
  res.status(500).json({
    code: "unexpectedError",
    message: err.message || "Internal server error",
  });
});

// === Start serveru ===
app.listen(port, () => {
  console.log(`SleepTrack backend listening on http://localhost:${port}`);
});
