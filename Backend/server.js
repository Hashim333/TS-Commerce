const express = require('express');
const connectDb = require('./Config/db');
const cors = require('cors');
require("dotenv").config();
const path = require("path");

const app = express();
const port = process.env.PORT || 5000;

// Connect to database
connectDb();

// Middleware
app.use(cors({
    origin: "http://localhost:3000",
    methods: "GET,POST,PUT,DELETE,OPTIONS,HEAD,PATCH",
    allowedHeaders: "Content-Type,Authorization",
    credentials: true
}));

app.use(express.json());

// Routes
app.use("/api/users", require("./Routes/userRoutes"));
app.use("/api/admin", require("./Routes/adminRoute"));
app.use("/api/seller", require("./Routes/sellerRoutes"));
app.use("/api/product", require("./Routes/productRoute"));

app.use("/api/contact", require("./Routes/contactRoute"));
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: "An internal error occurred!" });
});

// Start server
app.listen(port, () => console.log(`Server running at port ${port}`));
