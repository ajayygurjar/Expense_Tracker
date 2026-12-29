const { mongoose, Expense, User } = require("../models");
const { logError } = require("../utils/logger");

exports.addExpense = async (req, res) => {
  const session = await mongoose.startSession();
  try {
    const { description, note } = req.body;
    const amount = parseFloat(req.body.amount);
    let category = req.body.category;

    if (!amount || !description) {
      return res.status(400).json({ message: "All fields are required" });
    }
    category = (category || "others").trim().toLowerCase() || "others";

    // The expense and the user's running total are saved in one transaction.
    let expense;
    await session.withTransaction(async () => {
      [expense] = await Expense.create(
        [{ amount, description, category, note, userId: req.user.userId }],
        { session }
      );
      await User.updateOne(
        { _id: req.user.userId },
        { $inc: { totalCost: amount } },
        { session }
      );
    });

    return res.status(201).json({
      message: "Expense added successfully",
      expense,
    });
  } catch (error) {
    console.error(error);
    logError(error, req, res);
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  } finally {
    await session.endSession();
  }
};

exports.getExpenses = async (req, res) => {
  try {
    // Parse and validate pagination parameters
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const pageSize = Math.min(Math.max(parseInt(req.query.pageSize) || 10, 1), 100);
    const offset = (page - 1) * pageSize;

    // Get total count for this user
    const totalCount = await Expense.countDocuments({
      userId: req.user.userId,
    });

    // Fetch paginated expenses
    const expenses = await Expense.find({ userId: req.user.userId })
      .sort({ createdAt: -1 })
      .skip(offset)
      .limit(pageSize);

    // Calculate total pages
    const totalPages = Math.ceil(totalCount / pageSize) || 1; // Ensure at least 1

    res.status(200).json({
      expenses,
      pagination: {
        currentPage: page,
        pageSize,
        totalPages,
        totalCount,
      },
    });
  } catch (error) {
    console.error(error);
    logError(error, req, res);
    res.status(500).json({ message: "Server error" });
  }
};

exports.deleteExpenses = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(404).json({ message: "Expense not found" });
  }

  const session = await mongoose.startSession();
  try {
    let found = false;
    await session.withTransaction(async () => {
      const expense = await Expense.findOneAndDelete(
        { _id: id, userId: req.user.userId },
        { session }
      );
      if (!expense) {
        return;
      }
      found = true;

      const user = await User.findById(req.user.userId).session(session);
      if (user) {
        user.totalCost = Math.max(0, user.totalCost - expense.amount);
        await user.save({ session });
      }
    });

    if (!found) {
      return res.status(404).json({ message: "Expense not found" });
    }
    return res.status(200).json({ message: "Expense deleted successfully" });
  } catch (error) {
    console.error(error);
    logError(error, req, res);
    return res.status(500).json({ message: "Server error" });
  } finally {
    await session.endSession();
  }
};

exports.getCategories = async (req, res) => {
  try {
    const categories = await Expense.distinct("category", {
      userId: req.user.userId,
    });

    res.status(200).json({ categories });
  } catch (error) {
    console.error(error);
    logError(error, req, res);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getExpenseReport = async (req, res) => {
  try {
    // aggregate() does not cast automatically, so build the ObjectId here.
    const userId = new mongoose.Types.ObjectId(req.user.userId);

    // GROUP BY year, month with SUM(amount)
    const monthlySummary = await Expense.aggregate([
      { $match: { userId } },
      {
        $group: {
          _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } },
          totalAmount: { $sum: "$amount" },
        },
      },
      { $sort: { "_id.year": -1, "_id.month": -1 } },
      {
        $project: {
          _id: 0,
          year: "$_id.year",
          month: "$_id.month",
          totalAmount: 1,
        },
      },
    ]);

    const [total] = await Expense.aggregate([
      { $match: { userId } },
      { $group: { _id: null, totalExpense: { $sum: "$amount" } } },
    ]);

    const expenses = await Expense.find({ userId }).sort({ createdAt: -1 });

    res.status(200).json({
      monthlySummary,
      totalExpense: total ? total.totalExpense : 0,
      expenses,
    });
  } catch (error) {
    console.error("Report Error:", error);
    logError(error, req, res);
    res.status(500).json({ message: "Failed to fetch report" });
  }
};
