const mongoose = require("mongoose");

module.exports = mongoose.model(
  "Partner",
  new mongoose.Schema({
    name:String,
    email:String
  },{timestamps:true})
);
