const User = require("../models/User");
const OTP = require("../models/OTP");
const bcrypt = require("bcryptjs");
const { sendOtpEmail } = require("../utils/email");
const jwt = require("jsonwebtoken");

const generateAuthToken = (id, role) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: "1h" });
};

// Register User
const registerUser = async (req, res) => {
    const { name, email, password } = req.body;

    try {
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: "User already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role: "user",
            isverified: false,
        });

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        await OTP.create({ email, otp, action: "account_verification" });
        await sendOtpEmail(email, otp, "account_verification");

        return res.status(201).json({
            message: "User registered successfully. Please verify your email with the OTP sent.",
            email: user.email,
        });
    } catch (error) {
        console.error("Error registering user:", error);
        return res.status(500).json({ message: "Error registering user" });
    }
};

const loginUser = async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: "User not found. Please sign up first." });
        }

        const isMatchPassword = await bcrypt.compare(password, user.password);
        if (!isMatchPassword) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        if (!user.isverified && user.role === "user") {
            const otp = Math.floor(100000 + Math.random() * 900000).toString();
            await OTP.deleteMany({ email, action: "account_verification" });
            await OTP.create({ email, otp, action: "account_verification" });
            await sendOtpEmail(email, otp, "account_verification");
            return res.status(400).json({
                message: "Please verify your email with the OTP sent to your email address.",
            });
        }

        return res.status(200).json({
            message: "Login successful",
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            token: generateAuthToken(user._id, user.role),
        });
    } catch (error) {
        console.error("Error logging in user:", error);
        return res.status(500).json({ message: "Error logging in user" });
    }
};

const verifyOtp = async (req, res) => {
    const { email, otp } = req.body;

    try {
        const otpRecord = await OTP.findOne({ email, otp, action: "account_verification" });
        if (!otpRecord) {
            return res.status(400).json({ message: "Invalid or expired OTP" });
        }

        const user = await User.findOneAndUpdate(
            { email },
            { isverified: true },
            { new: true }
        );
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        await OTP.deleteMany({ email, action: "account_verification" });
        return res.json({
            message: "Email verified successfully. You can now login",
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            token: generateAuthToken(user._id, user.role),
        });
    } catch (error) {
        console.error("Error verifying OTP:", error);
        return res.status(500).json({ message: "Error verifying OTP" });
    }
};

exports.registerUser = registerUser;
exports.loginUser = loginUser;
exports.verifyOtp = verifyOtp;