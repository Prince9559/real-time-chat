
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Message = require("../models/Message");

const chatSocket = (io) => {

  io.use(async (socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        socket.handshake.query?.token ||
        socket.handshake.headers.authorization?.split(" ")[1];

      console.log("Socket token received:", !!token);

      if (!token) {
        return next(new Error("Authentication token missing"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);

      if (!user) {
        return next(new Error("User not found"));
      }

      socket.user = user;
      next();

    } catch (error) {
      console.log("Socket Auth Error:", error.message);
      next(new Error("Invalid or expired token"));
    }
  });


  io.on("connection", (socket) => {

    console.log(`${socket.user.username} connected`);
    socket.join("general");
    console.log(`${socket.user.username} joined general room`);


    
    socket.on("sendMessage", async (data, callback) => {
      console.log("sendMessage event received");
      console.log("Received data type:", typeof data);
      console.log("Received data:", data);

      try {

        let messageData = data;
        if (typeof messageData === "string") {
          messageData = JSON.parse(messageData);
        }

        const { text } = messageData || {};

        if ( typeof text !== "string" ||!text.trim()) {
          if (typeof callback === "function") {
            callback({
              success: false,
              message: "Message cannot be empty",
            });
          }
          return;
        }

        if (text.trim().length > 2000) {
          if (typeof callback === "function") {
            callback({
              success: false,
              message: "Message is too long",
            });
          }
          return;
        }

         
        console.log("Step 1: MongoDB state:", Message.db.readyState);
        console.log("Step 2: Saving message...");

        const message = await Message.create({
          sender: socket.user._id,
          text: text.trim(),
          room: "general",
        });

        console.log("Step 3: Message saved:", message._id);

        const populatedMessage = await Message.findById(
          message._id
        ).populate("sender", "name username");

        console.log("Step 4: Sender populated");

        io.to("general").emit(
          "receiveMessage",
          populatedMessage
        );

        console.log("Step 5: Message broadcasted successfully");

        if (typeof callback === "function") {
          callback({
            success: true,
            message: "Message sent successfully",
            data: populatedMessage,
          });
        }

      } catch (error) {

        console.error("Socket Message Error:", error);

        if (typeof callback === "function") {
          callback({
            success: false,
            message: "Failed to send message",
          });
        }
      }
    });


    socket.on("disconnect", () => {
      console.log(`${socket.user.username} disconnected`);
    });

  });
};

module.exports = chatSocket;
