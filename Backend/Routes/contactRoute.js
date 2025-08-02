const express = require("express");
const {
  sendMessage,
  replyMessage,
  getAllMessages,
  getMyMessages,
} = require("../Controller/contactController");
const { protect, isAdmin } = require("../middlewares/authMiddleware");

const router = express.Router();

router.post("/sendMessage", protect, sendMessage); 
router.get("/myMessages", protect, getMyMessages);
router.get("/vieAllMessage", protect, isAdmin, getAllMessages);
router.put("/:id/reply", protect, isAdmin, replyMessage);

module.exports = router;
