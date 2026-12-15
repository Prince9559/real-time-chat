
const express = require("express");
const http = require("http");
const cors = require("cors");
const dotenv = require("dotenv");
const { Server } = require("socket.io");

dotenv.config();

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const messageRoutes = require("./routes/messageRoutes");
const chatSocket = require("./socket/chatSocket");

const app = express();
const server = http.createServer(app);

 
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL,
    methods: ["GET", "POST"],
    credentials: true,
  },
});

app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  })
);

app.use(express.json());

 
connectDB();

 
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Real-Time Chat Backend is Running",
  });
});

 
app.use("/api/auth", authRoutes);
app.use("/api/messages", messageRoutes);

 
chatSocket(io);

 
const PORT = process.env.PORT || 5000;

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});
