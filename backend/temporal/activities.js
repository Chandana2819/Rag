require("dotenv").config();

const nodemailer = require("nodemailer");
const mongoose = require("mongoose");
const Log = require("../models/Log");

// ---------- EMAIL ----------
exports.sendEmail = async (data) => {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: data.email,
    subject: "Sponsorship Received",
    text: "Thank you for your sponsorship!",
  });

  console.log("📧 Email sent");
};

// ---------- SAVE LOG ----------
exports.saveLog = async (data) => {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(process.env.MONGO_URI);
  }

  await Log.create({
    eventName: "sponsorship",
    payload: data,
  });

  console.log("📝 Log saved");
};
