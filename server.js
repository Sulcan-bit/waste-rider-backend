// server.js
const express = require("express");
const cors = require("cors");
const { v4: uuidv4 } = require("uuid");

const app = express();
app.use(cors());
app.use(express.json());

// In-memory storage for demo
const requests = {};
const drivers = [
  { id: "driver1", name: "Mike", vehicle: "1/2 ton" },
  { id: "driver2", name: "Sarah", vehicle: "3/4 ton" },
  { id: "driver3", name: "John", vehicle: "1 ton+" },
];

// Create a new waste pickup request
app.post("/request", (req, res) => {
  const id = uuidv4();
  const { userLocation, category, weightKg, description, estimate } = req.body;

  requests[id] = {
    id,
    userLocation,
    category,
    weightKg,
    description,
    estimate,
    status: "searching",
    driver: null,
    pickupTime: null,
    notes: null,
    createdAt: Date.now(),
  };

  // Simulate driver search (2 seconds)
  setTimeout(() => {
    const driver = drivers[Math.floor(Math.random() * drivers.length)];

    requests[id].status = "accepted";
    requests[id].driver = driver;
    // For demo, fixed pickup time; you can compute real times later
    requests[id].pickupTime = "03/01/26 10:00 AM";
    requests[id].notes = "Driver will text when arriving.";
  }, 2000);

  res.json({ requestId: id });
});

// Check request status
app.get("/request/:id", (req, res) => {
  const id = req.params.id;
  if (!requests[id]) return res.status(404).json({ error: "Not found" });
  res.json(requests[id]);
});

// Cancel request (with $25 + GST if within 30 minutes of pickup)
app.post("/request/:id/cancel", (req, res) => {
  const id = req.params.id;
  const request = requests[id];
  if (!request) return res.status(404).json({ error: "Not found" });

  const now = Date.now();
  const thirtyMinutes = 30 * 60 * 1000;
  let cancellationFee = 0;

  if (request.pickupTime) {
    const pickupTimestamp = new Date(request.pickupTime).getTime();
    if (pickupTimestamp - now <= thirtyMinutes) {
      cancellationFee = 25 * 1.05; // $25 + 5% GST
    }
  }

  request.status = "cancelled";
  request.cancellationFee = cancellationFee;

  res.json({
    status: "cancelled",
    cancellationFee,
  });
});

const PORT = 4000;
app.listen(PORT, () => {
  console.log(`Waste Rider backend running on http://localhost:${PORT}`);
});

