const Event = require("../models/Event");
const { processEvent } = require("../services/eventEngine");

exports.createEvent = async (req, res) => {
  try {
    const { name, payload } = req.body;

    if (!name || !payload) {
      return res.status(400).json({
        message: "Event name and payload are required"
      });
    }


    const event = await Event.create({ name, payload });

    await processEvent(event);

    res.status(201).json({
      message: "Event processed",
      event
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
