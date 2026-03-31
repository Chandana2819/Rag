const express = require("express");
const router = express.Router();
const { getLogs } = require("../controllers/log_controller");

router.get("/", getLogs);

module.exports = router;
