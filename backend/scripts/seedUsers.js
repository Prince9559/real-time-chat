
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const connectDB = require("../config/db");
const User = require("../models/User");

dotenv.config();

const users = [
  {
    name: "Rahul",
    username: "rahul",
    email: "rahul@gmail.com",
    password: "Rahul@123",
  },
  {
    name: "Amit",
    username: "amit",
    email: "amit@gmail.com",
    password: "Amit@123",
  },
  {
    name: "Priya",
    username: "priya",
    email: "priya@gmail.com",
    password: "Priya@123",
  },
  {
    name: "Neha",
    username: "neha",
    email: "neha@gmail.com",
    password: "Neha@123",
  },
];

const seedUsers = async () => {
  try {
    await connectDB();

    for (const user of users) {
      const existingUser = await User.findOne({
        username: user.username,
      });

      if (existingUser) {
        console.log(`User already exists: ${user.username}`);
        continue;
      }

      const hashedPassword = await bcrypt.hash(
        user.password,
        10
      );

      await User.create({
        name: user.name,
        username: user.username,
        email: user.email,
        password: hashedPassword,
      });

      console.log(`User created: ${user.username}`);
    }

    console.log("All users processed successfully");

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("Seed Error:", error.message);

    await mongoose.disconnect();
    process.exit(1);
  }
};

seedUsers();
