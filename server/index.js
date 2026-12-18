
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const authRoutes = require("./routes/auth");    
const app = express();
const eventRoutes = require("./routes/event");
const bookingRoutes = require("./routes/booking");

dotenv.config();

// Middleware
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.status(200).json({ message: "Event system API is running" });
});

//  routes
app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/bookings", bookingRoutes);
 

// MongoDB Connection
if (!process.env.MONGO_URI) {
    console.error("MONGO_URI is not configured. Database-backed routes will not work.");
} else {
    mongoose.connect(process.env.MONGO_URI)
        .then(() => {
            console.log("Connected to MongoDB");
        })
        .catch((err) => {
            console.error("Error connecting to MongoDB:", err);
        });
}

// Server
const port = process.env.PORT || 3000;

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});
