const express = require("express");
const router = express.Router();
const Event = require("../models/Event");

/* -------------------------------------------------------------------------- */
/*                          GET ALL EVENTS (FOR UI)                           */
/* -------------------------------------------------------------------------- */

router.get("/", async (req, res) => {
  try {
    const events = await Event.find().sort({ createdAt: -1 });
    res.json(events);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch events" });
  }
});

module.exports = router;
