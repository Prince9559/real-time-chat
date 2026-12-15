
const Message = require("../models/Message");

const getMessages = async (req, res) => {
  try {
    const messages = await Message.find({
      room: "general",
    })
      .populate("sender", "name username")
      .sort({ createdAt: -1 })
      .limit(100);

    
    messages.reverse();
    return res.status(200).json({
      success: true,
      count: messages.length,
      messages,
    });
  } catch (error) {
    console.error("Get Messages Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch messages",
    });
  }
};


const sendMessage = async (req, res) => {
  try {
    const { text } = req.body;
    if (typeof text !== "string" || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: "Message cannot be empty",
      });
    }

    if (text.trim().length > 2000) {
      return res.status(400).json({
        success: false,
        message: "Message cannot exceed 2000 characters",
      });
    }

     
    const message = await Message.create({
      sender: req.user._id,
      text: text.trim(),
      room: "general",
    });

     
    const populatedMessage = await Message.findById(message._id).populate("sender", "name username");

    return res.status(201).json({
      success: true,
      message: "Message sent successfully",
      data: populatedMessage,
    });

  } catch (error) {
    console.error("Send Message Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to send message",
    });
  }
};


module.exports = {
  getMessages,
  sendMessage,
};
