const Booking = require("../models/Booking");
const OTP   = require("../models/OTP");
const Event = require("../models/Event");
const User = require("../models/User");
const { sendOTPEmail ,sendBookingEmail } = require("../utils/email"); 


const generateOTP = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
}
exports.sendBookingOTP = async (req, res) => {
const otp = generateOTP();
await OTP.findOneAndDelete({ email: req.user.email, action: "event_booking" });
await OTP.create({ email: req.user.email, otp: otp, action: "event_booking" });
await sendOTPEmail(req.user.email, otp, "event_booking");
return res.status(200).json({ message: "OTP sent successfully" });

}

exports.bookEvent = async (req, res) => {
    const { eventId,  otp } = req.body;
    const otpRecord = await OTP.findOne({ email: req.user.email, action: "event_booking" });
    if(!otpRecord){
        return res.status(400).json({ message: "OTP not found. Please request a new OTP." });
    }
const event = await Event.findById(eventId);
if(!event){
    return res.status(404).json({ message: "Event not found" });
}

if(event.availableSeats <= 0) {
    return res.status(400).json({ message: "No available seats for this event" });

}
const existingBooking = await  Booking.findOne({ userId: req.user._id, eventId: eventId });
if(existingBooking){
    return res.status(400).json({ message: "You have already booked this event" });
}

const booking = await Booking.create({

userId: req.user._id,
eventId,
status: "pending",
paymentStatus: "non_paid",
amount: event.ticketPrice

})

await OTP.deleteMany({ email: req.user.email, action: "event_booking" });
res.status(201).json({ message: "Booking created successfully", booking }); 
}

exports.confirmBooking = async (req, res) => {
    const paymentStatus = req.body.paymentStatus;
    if(!['paid', 'failed'].includes(paymentStatus)){
        return res.status(400).json({ message: "Invalid payment status" });
    }
    const  booking = await Booking.findById(req.params.id).populate('eventId');
    if(!booking){
        return res.status(404).json({ message: "Booking not found" });
    }
    if(booking.status === 'connfirmed'){
        return res.status(400).json({ message: "Booking is already confirmed" });
    }
     const event = booking.eventId;
     if(event.availableSeats<= 0){
        return res.status(400).json({ message: "No available seats for this event" });
     }
     booking.status = 'confirmed';
    if(paymentStatus ){
    booking.paymentStatus = paymentStatus;
    }
    await booking.save();
    event.availableSeats -= 1;
    await event.save();


    //  after admin confirmation send email to user about booking confirmation
    await sendBookingEmail(req.user.email, event.title, booking.amount);
    res.status(200).json({ message: "Booking confirmed successfully", booking });

}

exports.getMyBookings = async (req, res) => {
    const bookings = await  Booking.find({ userId: req.user._id }).populate('eventId');
    res.status(200).json({ bookings });
}

exports.cancelBooking = async (req, res) => {
    const booking = await Booking.findById(req.params.id).populate('eventId');
    if(!booking){
        return res.status(404).json({ message: "Booking not found" });
    }
    if(booking.userId.toString() !== req.user._id.toString()){
        return res.status(403).json({ message: "You are not authorized to cancel this booking" });
    }

    booking.status = 'cancelled';
    await booking.save();
    if(booking.status === 'confirmed'){
        const event = booking.eventId;
        event.availableSeats += 1;
        await event.save();

    }
    await booking.remove();
    res.status(200).json({ message: "Booking cancelled successfully" });
}