const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const {
  downloadExpenses,
  getDownloadHistory,
} = require("../controllers/downloadController");

router.post("/expenses", authMiddleware, downloadExpenses);

router.get("/history", authMiddleware, getDownloadHistory);

module.exports = router;