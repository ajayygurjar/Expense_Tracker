const sequelize = require('../config/database');

// Import models
const User = require('./User');
const Expense = require('./Expense');
const Order = require('./Order');
const ForgotPasswordRequest = require('./ForgotPasswordRequest');
const Download = require('./Download'); 

User.hasMany(Expense, { 
  foreignKey: 'userId',
  onDelete: 'CASCADE' 
});

Expense.belongsTo(User, { 
  foreignKey: 'userId' 
});

User.hasMany(Order, {
  foreignKey: 'userId',
  onDelete: 'CASCADE',
});

Order.belongsTo(User, {
  foreignKey: 'userId',
});

User.hasMany(ForgotPasswordRequest, {
  foreignKey: 'userId',
  onDelete: 'CASCADE'
});

ForgotPasswordRequest.belongsTo(User, {
  foreignKey: 'userId'
});


User.hasMany(Download, {
  foreignKey: 'userId',
  onDelete: 'CASCADE'
});

Download.belongsTo(User, {
  foreignKey: 'userId'
});

// Export everything
module.exports = {
  sequelize,
  User,
  Expense,
  Order,
  ForgotPasswordRequest,
  Download, 
};