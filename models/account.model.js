const mongoose = require("mongoose");

const accountSchema = new mongoose.Schema({
    email: String,
    password: String,
    phone: String,
    image: String,
});

module.exports = mongoose.model("Account", accountSchema);