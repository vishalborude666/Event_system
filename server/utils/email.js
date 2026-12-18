
const nodemailer = require("nodemailer");
const dotenv = require("dotenv");

dotenv.config();

// Create a transporter for sending emails
const transporter = nodemailer.createTransport({
    service: "Gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
})

const sendBookingEmail = async (userEmail, userName, eventTitle) => {
    try {
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: userEmail,
            subject: `booking confirm: ${eventTitle}`,
            html: `
        <h2>Hi ${userName}!</h2>
        <p>Your booking for the event <strong>${eventTitle}</strong> is successfully confirmed.</p>
        <p>Thank you for choosing Eventora.</p>
      `
        };
        await transporter.sendMail(mailOptions);
    } catch (error) {
        console.error(`error sending booking email to ${userEmail}:`, error);
    }
};

exports.sendOtpEmail = async(email,otp,type)=>{
    try{
        const title = type ==="account_verification" ? "verify your eventsystem account" : "eventsystem booking verification";
        const message = type === "account_verification" 
        ?   `Please use the following OTP to verify your new account`
        : `Please use the following OTP to verify and confirm your event booking`; 


    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject:title,
        html :
      `
                <div style="font-family: Arial, sans-serif; text-align: center; padding: 20px;">
                    <h2 style="color: #111;">${title}</h2>
                    <p style="color: #555; font-size: 16px;">${message}</p>
                    <div style="margin: 20px auto; padding: 15px; font-size: 24px; font-weight: bold; background: #f4f4f4; width: max-content; letter-spacing: 5px;">
                        ${otp}
                    </div>
                    <p style="color: #999; font-size: 12px;">This code expires in 5 minutes. If you didn't request this, please ignore this email.</p>
                </div>
            `
    };
    await transporter.sendMail(mailOptions);
    console.log(`otp sent to ${email} for ${type}`);
     }
catch(error){
    console.error(`error sending  mail to ${email}for ${type}:`,error);
}}