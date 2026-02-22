require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dayjs = require('dayjs');      // Date formatting ke liye
const nodemailer = require('nodemailer'); // Email ke liye
const cron = require('node-cron');        // Automatic Scheduler

const app = express();
app.use(express.json());
app.use(cors());

// === 1. DATABASE CONNECTION ===
const MONGO_URI = 'mongodb://127.0.0.1:27017/hallBookingDB'; 
mongoose.connect(MONGO_URI)
    .then(() => console.log('✅ MongoDB Connected'))
    .catch(err => console.log('❌ DB Error:', err));

// === 2. SCHEMA (With Payment Fields) ===
const BookingSchema = new mongoose.Schema({
    fullName: String,
    phone: String,
    address: String,
    functionType: String,
    hallType: String,      // "AC" or "Non-AC"
    guestCount: Number,
    bookingDate: String,   // Format: "17 Apr 2027" (DD MMM YYYY)
    
    // Payment Fields
    totalAmount: Number,
    advanceAmount: Number,
    remainingAmount: Number,
    paymentStatus: String,
    paymentMode: String,
    paymentDate: { type: Date, default: Date.now },
    createdAt: { type: Date, default: Date.now }
});

const Booking = mongoose.model('Booking', BookingSchema);

// === 3. EMAIL SETUP (Nodemailer) ===
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: 'YOUR_EMAIL@gmail.com',      // ⚠️ Apna Gmail yahan dalein
        pass: 'xxxx xxxx xxxx xxxx'        // ⚠️ App Password yahan dalein
    }
});

// === 4. AUTOMATIC REMINDER (CRON JOB) ===
// Har Subah 8:00 Baje check karega ('0 8 * * *')
// Testing ke liye aap '* * * * *' (Har minute) use kar sakte hain
cron.schedule('0 8 * * *', async () => {
    console.log("⏰ Checking for tomorrow's bookings...");

    // Logic: Kal ki date nikalna (Aapke naye format 'DD MMM YYYY' mein)
    // Example output: "18 Apr 2027"
    const tomorrowFormatted = dayjs().add(1, 'day').format('DD MMM YYYY');

    try {
        // Database mein match dhundo
        const bookings = await Booking.find({ bookingDate: tomorrowFormatted });

        if (bookings.length > 0) {
            let emailText = `Hello Admin,\n\nKal (${tomorrowFormatted}) ke liye ${bookings.length} Bookings hain:\n\n`;
            
            bookings.forEach((b, index) => {
                emailText += `${index + 1}. ${b.fullName} | ${b.hallType} | Guests: ${b.guestCount}\n`;
                emailText += `   Phone: ${b.phone}\n`;
                emailText += `   Pending Amount: ₹${b.remainingAmount}\n\n`;
            });

            // Email bhejna
            await transporter.sendMail({
                from: 'Hall Booking System',
                to: 'YOUR_EMAIL@gmail.com', // ⚠️ Admin ka email
                subject: `📅 Reminder: Kal ${bookings.length} Events hain!`,
                text: emailText
            });

            console.log("✅ Reminder Email Sent!");
        } else {
            console.log(`💤 Kal (${tomorrowFormatted}) ke liye koi booking nahi hai.`);
        }
    } catch (error) {
        console.error("❌ Email Error:", error);
    }
});

// === 5. ROUTES ===

// (A) SMART CHECK AVAILABILITY
app.post('/api/check-availability', async (req, res) => {
    const { selectedDate, hallType } = req.body; // Expects: { selectedDate: "17 Apr 2027", ... }

    try {
        // Step 1: Find ALL bookings for this Date
        const bookingsOnDate = await Booking.find({ bookingDate: selectedDate });

        // Step 2: Check if the REQUESTED hall is taken
        const conflict = bookingsOnDate.find(b => b.hallType === hallType);

        if (!conflict) {
            return res.json({ status: "available", message: "Date is free!" });
        }

        // ❌ Requested Hall is Booked
        // Step 3: Check if ALTERNATIVE hall is free
        const otherHall = hallType === "AC" ? "Non-AC" : "AC";
        const isOtherBooked = bookingsOnDate.some(b => b.hallType === otherHall);
        
        let alternativeHall = null;
        if (!isOtherBooked) {
            alternativeHall = otherHall;
        }

        // Step 4: Find Next 4 Available Dates
        let suggestedDates = [];
        let nextDate = dayjs(selectedDate); // DayJS use karke date badhayenge

        for (let i = 1; i <= 15; i++) { 
            if (suggestedDates.length >= 4) break; 

            nextDate = nextDate.add(1, 'day');
            const nextDateStr = nextDate.format('DD MMM YYYY'); // Format match karein

            const nextBookings = await Booking.find({ bookingDate: nextDateStr });
            const isNextDateTaken = nextBookings.some(b => b.hallType === hallType);
            
            if (!isNextDateTaken) {
                suggestedDates.push(nextDateStr);
            }
        }

        return res.json({
            status: "booked",
            bookedBy: conflict.fullName,
            alternativeHall: alternativeHall,
            suggestedDates: suggestedDates
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Server Error" });
    }
});

// (B) SAVE BOOKING
app.post('/api/bookings', async (req, res) => {
    try {
        const newBooking = new Booking(req.body);
        await newBooking.save();
        res.status(201).json({ message: "Saved", data: newBooking });
    } catch (error) {
        res.status(500).json({ error: "Failed to save" });
    }
});

// (C) GET ALL
app.get('/api/bookings', async (req, res) => {
    try {
        const bookings = await Booking.find().sort({ createdAt: -1 });
        res.json(bookings);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch" });
    }
});

const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));