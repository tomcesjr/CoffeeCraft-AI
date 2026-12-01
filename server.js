
require("dotenv").config();

const express = require("express");
const path = require("path");
const session = require("express-session");
const MongoStore = require("connect-mongo").default;

// Database connection
const connectDB = require("./config/db");

// API routes
const authRoutes = require("./routes/authRoutes");
const coffeeRoutes = require("./routes/coffeeRoutes");
const favoritesRoutes = require("./routes/favoritesRoutes");

const app = express();
const PORT = process.env.PORT || 3000;

app.disable("x-powered-by");

// Render / production proxy configuration
if (process.env.NODE_ENV === "production") {
    app.set("trust proxy", 1);
}

// Parse incoming requests
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true }));

// ===================================
// SESSION CONFIGURATION
// ===================================

app.use(session({
    name: "connect.sid",
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,

    store: MongoStore.create({
        mongoUrl: process.env.MONGODB_URI,
        dbName: "coffeecraft"
    }),

    cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 1000 * 60 * 60 * 24
    }
}));

// ===================================
// API ROUTES
// Sessions must be configured first
// ===================================

app.use("/api/auth", authRoutes);
app.use("/api/coffee", coffeeRoutes);
app.use("/api/favorites", favoritesRoutes);

// ===================================
// PROTECTED DASHBOARD
// ===================================

app.get("/dashboard", (req, res) => {
    if (!req.session?.userId) {
        return res.redirect("/login.html");
    }

    res.sendFile(
        path.join(__dirname, "private", "dashboard.html")
    );
});

// ===================================
// PROTECTED FAVORITES PAGE
// ===================================

app.get("/favorites", (req, res) => {
    if (!req.session?.userId) {
        return res.redirect("/login.html");
    }

    res.sendFile(
        path.join(__dirname, "private", "favorites.html")
    );
});

// ===================================
// PUBLIC FRONTEND
// ===================================

app.use(express.static(path.join(__dirname, "public")));

// ===================================
// HEALTH CHECK
// ===================================

app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "CoffeeCraft AI is running!"
    });
});

// ===================================
// START SERVER
// ===================================

async function startServer() {
    try {
        await connectDB();

        app.listen(PORT, "0.0.0.0", () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error(
            "Server startup failed:",
            error.message
        );

        process.exit(1);
    }
}

startServer();