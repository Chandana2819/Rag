const mongoose = require("mongoose");

module.exports = mongoose.model(
  "Sponsorship",
  new mongoose.Schema({
    email:String
  },{timestamps:true})
);
