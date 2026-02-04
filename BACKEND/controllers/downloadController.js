const { Expense, Download, User } = require("../models");
const { uploadToS3, generatePresignedUrl } = require("../services/s3Service");
const { logError } = require("../utils/logger");

/**
 * Convert expenses to CSV format
 */
function convertToCSV(expenses) {
  let csv = "Date,Description,Category,Amount,Note\n";

  expenses.forEach((expense) => {
    const date = new Date(expense.createdAt).toLocaleDateString();
    const description = `"${expense.description.replace(/"/g, '""')}"`;
    const category = expense.category;
    const amount = expense.amount;
    const note = expense.note ? `"${expense.note.replace(/"/g, '""')}"` : "";

    csv += `${date},${description},${category},${amount},${note}\n`;
  });

  return csv;
}

/**
 * POST /api/download/expenses
 */
exports.downloadExpenses = async (req, res) => {
  try {
    const userId = req.user.userId;

    const user = await User.findByPk(userId);
    if (!user || !user.isPremium) {
      return res.status(401).json({
        success: false,
        message: "This feature is only available for premium users.",
      });
    }

    const expenses = await Expense.findAll({
      where: { userId },
      order: [["createdAt", "DESC"]],
    });

    if (!expenses.length) {
      return res.status(404).json({
        success: false,
        message: "No expenses found to download.",
      });
    }

    const csvData = convertToCSV(expenses);
    const filename = `expenses-${new Date().toISOString().split("T")[0]}-${Date.now()}.csv`;

    const fileKey = await uploadToS3(csvData, filename, userId);
    const fileUrl = await generatePresignedUrl(fileKey);

    await Download.create({
      userId,
      fileKey,
      filename,
      downloadedAt: new Date(),
    });

    return res.status(200).json({
      success: true,
      fileUrl,
      filename,
      message: "Download ready!",
    });
  } catch (error) {
    logError(error, req, res);
    return res.status(500).json({
      success: false,
      message: "Failed to generate download.",
      error: error.message,
    });
  }
};

/**
 * GET /api/download/history
 */
exports.getDownloadHistory = async (req, res) => {
  try {
    const userId = req.user.userId;

    const user = await User.findByPk(userId);
    if (!user || !user.isPremium) {
      return res.status(401).json({
        success: false,
        message: "This feature is only available for premium users.",
      });
    }

    const downloads = await Download.findAll({
      where: { userId },
      order: [["downloadedAt", "DESC"]],
      limit: 50,
    });

    const downloadsWithUrls = await Promise.all(
      downloads.map(async (download) => ({
        id: download.id,
        filename: download.filename,
        downloadedAt: download.downloadedAt,
        fileUrl: await generatePresignedUrl(download.fileKey),
      }))
    );

    return res.status(200).json({
      success: true,
      downloads: downloadsWithUrls,
    });
  } catch (error) {
    logError(error, req, res);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch download history.",
      error: error.message,
    });
  }
};
