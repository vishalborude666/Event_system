const express = require("express");
const  router = express.Router();
const bcrypt = require("bcryptjs");
const { registerUser, loginUser,verifyOtp } = require("../controllers/authControler");

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/verify-otp", verifyOtp);


module.exports= router;