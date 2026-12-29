const mongoose = require("mongoose");
require("dotenv").config();

// Every model's JSON output gets an `id` field (string version of `_id`) and
// drops `__v`, so API responses keep the same shape the frontend already uses.
mongoose.set("toJSON", { virtuals: true, versionKey: false });

const MONGODB_URI =
  process.env.MONGODB_URI ||
  "mongodb://127.0.0.1:27019/expense_tracker?directConnection=true";

const connectDB = () =>
  mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 });

module.exports = { mongoose, connectDB };
