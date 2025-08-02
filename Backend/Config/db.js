const mongoose = require("mongoose");
require("dotenv").config()

const connectDb = () =>
  mongoose
    .connect(process.env.MONGO_URI)
    .then(() => console.log("Database Connected"))
    .catch((err) => console.log(err));

module.exports = connectDb;
