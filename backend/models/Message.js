
const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    text: {
      type: String,
      required: [true, "Message cannot be empty"],
      trim: true,
      maxlength: 2000,
    },

    room: {
      type: String,
      default: "general",
      enum: ["general"],
    },
  },
  {
    timestamps: true,
  }
);

messageSchema.index({ createdAt: -1 });

const Message = mongoose.model("Message", messageSchema);

module.exports = Message;
