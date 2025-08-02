const Message = require("../Model/contactModel");

// User sends a message
const sendMessage = async (req, res) => {
  try {
    const { subject, message } = req.body;
    const newMessage = await Message.create({
      user: req.user._id,
      subject,
      message,
    });
    res.status(201).json(newMessage);
  } catch (err) {
    res.status(500).json({ error: "message sending failed" });
  }
};

// Admin replies to a message
const replyMessage = async (req, res) => {
  try {
    const { reply } = req.body;
    const message = await Message.findById(req.params.id); // <-- fix: use `req.params.id`
    if (!message) return res.status(404).json({ message: "Message not found" });

    message.reply = reply;
    message.status = "replied";
    await message.save();

    res.json({ message: "Reply sent", data: message });
  } catch (err) {
    res.status(500).json({ error: "Reply failed" });
  }
};

// Admin gets all messages
const getAllMessages = async (req, res) => {
  try {
    const messages = await Message.find().populate("user", "name email");
    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch messages" });
  }
};

// User gets own messages
const getMyMessages = async (req, res) => {
  try {
    const messages = await Message.find({ user: req.user._id });
    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch your messages" });
  }
};

module.exports = {
  sendMessage,
  replyMessage,
  getAllMessages,
  getMyMessages,
};
