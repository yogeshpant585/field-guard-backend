import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 8081;

/* -------------------------------------------------
   TEMP IN-MEMORY DEVICE STORE
   (Later DB se replace ho sakta hai)
------------------------------------------------- */
const devices = {
  "71abfba6-7e39-4ae2-84c0-e924a3fd9105": {
    authToken: "4d9e2a85428d1a68b57f7d2b2bf81a0be4ba8e4147751d9e32ee2788cac1d251",
    motorState: "OFF",
    soilMoisture: 0,
    lastSeen: null
  }
};

/* -------------------------------------------------
   HEARTBEAT  (ESP8266 → BACKEND)
------------------------------------------------- */
app.post("/device-api/heartbeat", (req, res) => {
  const { deviceId, authToken, soilMoisture } = req.body;

  const device = devices[deviceId];
  if (!device || device.authToken !== authToken) {
    return res.status(401).json({ error: "Invalid device credentials" });
  }

  device.soilMoisture = soilMoisture ?? device.soilMoisture;
  device.lastSeen = new Date().toISOString();

  console.log("Heartbeat:", deviceId);

  return res.json({
    success: true,
    motorState: device.motorState
  });
});

/* -------------------------------------------------
   MOTOR CONTROL (APP → BACKEND)
------------------------------------------------- */
app.post("/device-api/motor-control", (req, res) => {
  const { deviceId, authToken, motorState } = req.body;

  const device = devices[deviceId];
  if (!device || device.authToken !== authToken) {
    return res.status(401).json({ error: "Invalid device credentials" });
  }

  device.motorState = motorState;
  console.log("Motor updated:", motorState);

  res.json({ success: true, motorState });
});

/* -------------------------------------------------
   DEVICE STATUS (APP → BACKEND)  ✅ MISSING FIX
------------------------------------------------- */
app.get("/device-api/status", (req, res) => {
  const { deviceId, authToken } = req.query;

  const device = devices[deviceId];
  if (!device || device.authToken !== authToken) {
    return res.status(401).json({ error: "Invalid device credentials" });
  }

  res.json({
    motorState: device.motorState,
    soilMoisture: device.soilMoisture,
    lastSeen: device.lastSeen
  });
});

/* -------------------------------------------------
   START SERVER
------------------------------------------------- */
app.listen(PORT, "0.0.0.0", () => {
  console.log(`✅ Backend running on http://0.0.0.0:${PORT}`);
});
