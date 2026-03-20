// src/useBookingLogic.js
import { useState, useEffect } from "react";

export const useBookingLogic = () => {
  
  // === 1. DATABASE (Simulated) ===
  const getTomorrowDate = () => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  };

  const [confirmedBookings, setConfirmedBookings] = useState([
    { id: 1, name: "Sagar Gupta", hall: "Grand Ballroom", date: "2026-01-23", guests: 500, phone: "9876543210" },
    { id: 2, name: "Rahul Demo", hall: "Royal Suite", date: getTomorrowDate(), guests: 200, phone: "9999999999" } 
  ]);

  // === 2. STATES ===
  const [urgentReminders, setUrgentReminders] = useState([]);
  const [userDate, setUserDate] = useState("");
  const [userName, setUserName] = useState("");
  const [userPhone, setUserPhone] = useState("");
  const [bookingStatus, setBookingStatus] = useState(""); 

  // === 3. LOGIC: CHECK AVAILABILITY ===
  const checkAvailability = () => {
    if (!userDate) {
      alert("Please select a date.");
      return;
    }
    const isTaken = confirmedBookings.some(booking => booking.date === userDate);
    if (isTaken) {
      setBookingStatus("booked");
    } else {
      setBookingStatus("available");
    }
  };

  // === 4. LOGIC: CONFIRM BOOKING ===
  const confirmBooking = () => {
    if (!userName || !userPhone) return;

    const newBooking = {
      id: confirmedBookings.length + 1,
      name: userName,
      hall: "Grand Ballroom", // Default
      date: userDate,
      guests: 500,
      phone: userPhone
    };

    setConfirmedBookings([...confirmedBookings, newBooking]);
    setBookingStatus("confirmed");
  };

  // === 5. LOGIC: REMINDER CHECK (Runs automatically) ===
  const checkReminders = (isLoggedIn) => {
    if (isLoggedIn) {
      const today = new Date();
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      const tomorrowStr = tomorrow.toISOString().split('T')[0];

      const upcoming = confirmedBookings.filter(b => b.date === tomorrowStr);
      setUrgentReminders(upcoming);
    }
  };

  // === 6. LOGIC: GOOGLE CALENDAR LINK ===
  const addToCalendar = (booking) => {
    const title = encodeURIComponent(`🏰 Booking: ${booking.name}`);
    const details = encodeURIComponent(
      `Customer: ${booking.name}\nPhone: ${booking.phone}\nHall: ${booking.hall}\nGuests: ${booking.guests}\n\nREMINDER: Staff aur cleaning arrange karwa lena.`
    );
    const dateClean = booking.date.replace(/-/g, ""); 
    const dates = `${dateClean}/${dateClean}`; 
    const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${dates}&details=${details}`;
    window.open(url, '_blank');
  };

  // === 7. RESET FORM ===
  const resetForm = () => {
    setBookingStatus("");
    setUserDate("");
    setUserName("");
    setUserPhone("");
  };

  // Return everything so Desktop.js can use it
  return {
    confirmedBookings,
    urgentReminders,
    userDate, setUserDate,
    userName, setUserName,
    userPhone, setUserPhone,
    bookingStatus, setBookingStatus,
    checkAvailability,
    confirmBooking,
    checkReminders,
    addToCalendar,
    resetForm
  };
};