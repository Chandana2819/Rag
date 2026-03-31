// backend/routes/form_routes.js
const express    = require("express");
const rateLimit  = require("express-rate-limit");
const router     = express.Router();
const formController = require("../controllers/form_controller");

// Rate limit — max 10 submissions per IP per 15 minutes
const formLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max:      10,
  message:  { error: "Too many submissions, please try again later" },
  standardHeaders: true,
});

// Routes
router.post("/contact",     formLimiter, formController.submitContact);
router.post("/partner",     formLimiter, formController.submitPartner);
router.post("/sponsorship", formLimiter, formController.submitSponsorship);

module.exports = router;