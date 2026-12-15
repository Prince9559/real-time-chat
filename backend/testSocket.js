const { io } = require("socket.io-client");

const token = "PASTE_YOUR_NEW_JWT_TOKEN_HERE";

const socket = io("http://localhost:5000", {
  auth: {
    token: token,
  },
});

socket.on("connect", () => {
  console.log("Connected successfully:", socket.id);

  socket.emit("sendMessage", {
    text: "Hello from Socket.IO!",
  }, (response) => {
    console.log("Send response:", response);
  });
});

socket.on("receiveMessage", (message) => {
  console.log("Received message:", message);
});

socket.on("connect_error", (error) => {
  console.log("Connection Error:", error.message);
});