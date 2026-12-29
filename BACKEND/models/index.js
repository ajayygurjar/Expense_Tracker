const { mongoose } = require("../config/database");

// Relationships are expressed inside the schemas: Expense, Order,
// ForgotPasswordRequest and Download each hold a `userId` reference to User.
const User = require("./User");
const Expense = require("./Expense");
const Order = require("./Order");
const ForgotPasswordRequest = require("./ForgotPasswordRequest");
const Download = require("./Download");

module.exports = {
  mongoose,
  User,
  Expense,
  Order,
  ForgotPasswordRequest,
  Download,
};
