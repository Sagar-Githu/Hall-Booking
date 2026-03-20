import React, { useState } from "react";
import "./Booking.css";

// MUI Components
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import dayjs from 'dayjs';

const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#b14fff' },
    background: { paper: '#1e1e24' },
  },
  typography: { fontFamily: '"Segoe UI", sans-serif' },
  components: {
    MuiTextField: { styleOverrides: { root: { marginBottom: '20px' } } },
  },
});

export default function Booking({ onClose }) {
  // Booking Data State
  const [formData, setFormData] = useState({
    fullName: "", phone: "", address: "",
    functionType: "", hallType: "", guestCount: "", dateTime: null,
  });

  // Payment Data State
  const [payment, setPayment] = useState({
    total: "",
    advance: "",
    remaining: 0,
    status: "Pending",
    mode: "" 
  });

  const [loading, setLoading] = useState(false);
  const [conflict, setConflict] = useState(null); 
  const [showConfirm, setShowConfirm] = useState(false); 
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  
  // ✅ NEW: Success Popup State
  const [showSuccess, setShowSuccess] = useState(false); 

  // Handle Booking Inputs
  const handleChange = (prop) => (event) => {
    setFormData({ ...formData, [prop]: event.target.value });
  };

  const handleDateChange = (newValue) => {
    setFormData({ ...formData, dateTime: newValue });
  };

  // Payment Logic
  const handlePaymentChange = (prop) => (event) => {
    const rawValue = event.target.value.replace(/,/g, '');
    if (isNaN(rawValue) && rawValue !== "") return;

    setPayment(prev => {
        const newData = { ...prev, [prop]: rawValue };
        const total = parseFloat(newData.total) || 0;
        const advance = parseFloat(newData.advance) || 0;
        let rem = total - advance;
        if(rem < 0) rem = 0;

        let status = "Pending";
        if (total > 0 && rem === 0) status = "Full Paid";
        else if (advance > 0) status = "Partial Paid";

        return { ...newData, remaining: rem, status: status };
    });
  };

  // === STEP 1: CHECK AVAILABILITY ===
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.dateTime || !formData.hallType) {
      alert("Please select Date, Time, and Hall Type!");
      return;
    }

    setLoading(true);
    setConflict(null);
    setShowConfirm(false);

    const dateToCheck = dayjs(formData.dateTime).format('DD MMM YYYY');

    try {
      const checkResponse = await fetch('http://localhost:5000/api/check-availability', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ selectedDate: dateToCheck, hallType: formData.hallType }),
      });

      const checkResult = await checkResponse.json();

      if (checkResult.status === "booked") {
        setConflict({
            bookedBy: checkResult.bookedBy,           
            alternativeHall: checkResult.alternativeHall, 
            suggestedDates: checkResult.suggestedDates,   
            currentDate: dateToCheck,
            currentHall: formData.hallType
        });
      } else {
        setShowConfirm(true);
      }
    } catch (error) {
      alert("❌ Server Error.");
    } finally {
      setLoading(false);
    }
  };

  const proceedToPayment = () => {
    setShowConfirm(false); 
    setShowPaymentForm(true); 
  };

  // ✅ NEW: Helper function for Google Calendar Link
  const createCalendarLink = () => {
    if (!formData.dateTime) return "";

    const eventTitle = `Booking: ${formData.fullName} (${formData.hallType})`;
    const eventDetails = `Customer: ${formData.fullName}\nPhone: ${formData.phone}\nRemaining Due: ${payment.remaining}`;
    
    // Format: YYYYMMDDTHHmmss (Required by Google)
    // Adding 4 hours duration roughly
    const startTime = dayjs(formData.dateTime).format('YYYYMMDDTHHmmss');
    const endTime = dayjs(formData.dateTime).add(4, 'hour').format('YYYYMMDDTHHmmss');

    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(eventTitle)}&dates=${startTime}/${endTime}&details=${encodeURIComponent(eventDetails)}&location=${encodeURIComponent(formData.address)}`;
  };

  // === STEP 3: FINAL SAVE (Updated) ===
  const finalSave = async (e) => {
    e.preventDefault(); 
    setLoading(true);
    
    const fullBookingDate = dayjs(formData.dateTime).format('DD MMM YYYY, h:mm A');
    const todayPaymentDate = new Date(); 

    const finalData = { 
        ...formData, 
        bookingDate: fullBookingDate, // Save formatted date
        totalAmount: payment.total,
        advanceAmount: payment.advance,
        remainingAmount: payment.remaining,
        paymentStatus: payment.status,
        paymentMode: payment.mode,
        paymentDate: todayPaymentDate
    };

    try {
      const saveResponse = await fetch('http://localhost:5000/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(finalData),
      });

      if (saveResponse.ok) {
        // ✅ SUCCESS: Form band mat karo, bas popup dikhao
        setShowPaymentForm(false);
        setShowSuccess(true);
      } else {
        alert("❌ Error saving booking.");
      }
    } catch (error) {
      alert("Server Error");
    } finally {
      setLoading(false);
    }
  };

  // Helper Switchers
  const handleSwitchHall = (altHall) => { 
    setFormData({ ...formData, hallType: altHall }); 
    setConflict(null); 
  };

  const handleSwitchDate = (newDateStr) => {
    const oldTime = dayjs(formData.dateTime);
    // Parse 'DD MMM YYYY' correctly
    const newDateObj = dayjs(newDateStr, 'DD MMM YYYY').hour(oldTime.hour()).minute(oldTime.minute());
    setFormData({ ...formData, dateTime: newDateObj });
    setConflict(null);
  };

  return (
    <ThemeProvider theme={darkTheme}>
      <div className="booking-overlay">
        <div className="booking-glass">
          
          <button className="close-btn" onClick={onClose}>×</button>
          
          {!showPaymentForm && !showSuccess && <h2 className="booking-title">Book Your Hall</h2>}

          {/* === 🔴 CONFLICT POPUP === */}
          {conflict && (
            <div className="conflict-box">
                <h3 className="conflict-header">⚠️ Slot Already Booked</h3>
                <p className="conflict-text" style={{ fontSize: '1.1rem', marginBottom: '15px' }}>
                <strong>{conflict.currentDate}</strong> ({conflict.currentHall}) is booked by:<br/>
                <span className="booked-by-name" style={{ color: '#ff5252', fontSize: '1.4rem', fontWeight: 'bold' }}>
                    {conflict.bookedBy}
                </span>
                </p>
                <div className="suggestions">
                {conflict.alternativeHall ? (
                    <div className="suggestion-card" style={{borderColor: '#4caf50', borderLeft: '5px solid #4caf50', background: 'rgba(76, 175, 80, 0.1)', padding: '15px', borderRadius: '8px'}}>
                    <p style={{color:'#4caf50', margin: 0, fontSize: '1.1rem'}}>
                        ✅ <strong>{conflict.alternativeHall}</strong> is Available!
                    </p>
                    <button className="suggestion-btn" onClick={() => handleSwitchHall(conflict.alternativeHall)} style={{width: '100%', padding: '10px', background: '#4caf50', border: 'none', color: 'white', fontWeight: 'bold', borderRadius: '5px', cursor: 'pointer', marginTop:'10px'}}>
                        Book {conflict.alternativeHall} Instead
                    </button>
                    </div>
                ) : (
                    <div className="suggestion-card" style={{borderColor: '#ff9800', borderLeft: '5px solid #ff9800', background: 'rgba(255, 152, 0, 0.1)', padding: '10px'}}>
                        <p style={{color:'#ff9800', margin: 0}}>❌ Both AC & Non-AC are full.</p>
                    </div>
                )}
                {conflict.suggestedDates && conflict.suggestedDates.length > 0 && (
                    <div className="suggestion-card" style={{marginTop:'15px', textAlign: 'left'}}>
                    <p style={{color:'#fff', margin: '0 0 10px 0'}}>📅 <strong>Next Available Dates:</strong></p>
                    <div style={{display:'flex', flexWrap:'wrap', gap:'10px'}}>
                        {conflict.suggestedDates.map((date, index) => (
                        <button key={index} onClick={() => handleSwitchDate(date)} style={{background: '#222', border: '1px solid #555', color: '#64b5f6', padding: '8px 12px', borderRadius: '20px', cursor: 'pointer'}}>
                            {date}
                        </button>
                        ))}
                    </div>
                    </div>
                )}
                </div>
                <button className="cancel-btn" onClick={() => setConflict(null)} style={{marginTop: '20px'}}>Close</button>
            </div>
          )}

          {/* === 🟢 CONFIRMATION POPUP === */}
          {showConfirm && (
            <div className="confirm-box">
              <h3 className="confirm-header">🎉 Date Available!</h3>
              <div className="confirm-details">
                <p><strong>Name:</strong> {formData.fullName}</p>
                <p><strong>Hall:</strong> {formData.hallType}</p>
                <p><strong>Date:</strong> {dayjs(formData.dateTime).format('DD MMM YYYY')}</p>
              </div>
              <div className="confirm-buttons">
                <button className="final-save-btn" onClick={proceedToPayment}>Proceed to Payment ➝</button>
                <button className="cancel-btn" onClick={() => setShowConfirm(false)}>Cancel</button>
              </div>
            </div>
          )}

          {/* === 💰 PAYMENT FORM === */}
          {showPaymentForm && (
            <div className="payment-modal-container">
                <h3 style={{ textAlign: 'center', color: '#fff', fontSize: '1.5rem', marginBottom: '10px' }}>
                💳 Payment Details
                </h3>
                <form onSubmit={finalSave} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                    <div className="modern-input-group">
                        <label>💰 Total</label>
                        <input 
                            type="text" 
                            className="neon-input" 
                            required 
                            value={payment.total ? Number(payment.total).toLocaleString('en-IN') : ""} 
                            onChange={handlePaymentChange('total')} 
                            placeholder="0" 
                        />
                    </div>
                    <div className="modern-input-group">
                        <label>💸 Advance</label>
                        <input 
                            type="text" 
                            className="neon-input" 
                            required 
                            value={payment.advance ? Number(payment.advance).toLocaleString('en-IN') : ""} 
                            onChange={handlePaymentChange('advance')} 
                            placeholder="0" 
                        />
                    </div>
                </div>

                <div className="modern-input-group">
                    <label style={{ color: payment.remaining > 0 ? '#ff4d4d' : '#00ff88' }}>📉 Remaining Due</label>
                    <input 
                        type="text" 
                        readOnly 
                        value={`₹ ${payment.remaining.toLocaleString('en-IN')}`} 
                        className="neon-input remaining-box" 
                        style={{ borderColor: payment.remaining === 0 ? '#00ff88' : '#ff4d4d', color: payment.remaining === 0 ? '#00ff88' : '#ff4d4d' }} 
                    />
                </div>

                <div className={`status-badge ${payment.status === 'Full Paid' ? 'full' : payment.status === 'Partial Paid' ? 'partial' : 'pending'}`}>
                    Status: {payment.status}
                </div>
                {(payment.advance > 0 || payment.total > 0) && (
                    <div className="modern-input-group">
                    <label>🏦 Payment Mode</label>
                    <select required value={payment.mode} onChange={(e) => setPayment({...payment, mode: e.target.value})} className="neon-select">
                        <option value="">Select Mode...</option>
                        <option value="Cash">💵 Cash</option>
                        <option value="UPI">📱 UPI / GPay</option>
                        <option value="Card">💳 Credit / Debit Card</option>
                        <option value="Cheque">🏦 Cheque</option>
                    </select>
                    </div>
                )}
                <button type="submit" className="glow-btn" disabled={loading}>{loading ? "Processing..." : "✅ Confirm Booking"}</button>
                <button type="button" onClick={() => setShowPaymentForm(false)} style={{ background: 'transparent', border: 'none', color: '#888', cursor: 'pointer', marginTop: '-10px', fontSize: '0.9rem' }}>Back to details</button>
                </form>
            </div>
          )}

          {/* === 🎉 SUCCESS & CALENDAR POPUP (NEW) === */}
          {showSuccess && (
            <div className="confirm-box" style={{ animation: 'fadeIn 0.5s', textAlign: 'center' }}>
              <div style={{ fontSize: '4rem', marginBottom: '10px' }}>✅</div>
              <h3 className="confirm-header" style={{ color: '#00e676', fontSize: '1.8rem' }}>Booking Confirmed!</h3>
              
              <p style={{ color: '#ccc', fontSize: '1rem', marginBottom: '20px' }}>
                Receipt Email has been sent.<br/>
                Don't forget to add this to your calendar!
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                
                {/* 📅 GOOGLE CALENDAR BUTTON */}
                <a 
                  href={createCalendarLink()} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="glow-btn"
                  style={{ 
                    textDecoration: 'none', 
                    background: '#4285F4', // Google Blue Color
                    display: 'flex', 
                    justifyContent: 'center', 
                    alignItems: 'center',
                    gap: '10px',
                    boxShadow: '0 4px 15px rgba(66, 133, 244, 0.4)'
                  }}
                >
                  📅 Add to Google Calendar
                </a>

                {/* CLOSE BUTTON */}
                <button 
                  className="cancel-btn" 
                  style={{ padding: '12px' }}
                  onClick={() => {
                    setShowSuccess(false);
                    onClose(); 
                    window.location.reload(); // Refresh to clear form
                  }}
                >
                  Close & Refresh
                </button>
              </div>
            </div>
          )}

          {/* === NORMAL BOOKING FORM === */}
          {!conflict && !showConfirm && !showPaymentForm && !showSuccess && (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column' }}>
              <TextField label="Full Name" variant="outlined" required fullWidth value={formData.fullName} onChange={handleChange('fullName')} />
              <Box sx={{ display: 'flex', gap: 2 }}>
                <TextField label="Phone Number" type="tel" variant="outlined" required fullWidth value={formData.phone} onChange={handleChange('phone')} />
                <TextField label="Address" variant="outlined" required fullWidth value={formData.address} onChange={handleChange('address')} />
              </Box>
              <Box sx={{ display: 'flex', gap: 2, mt: 0 }}>
                <TextField select label="Function Type" required fullWidth value={formData.functionType} onChange={handleChange('functionType')}>
                  <MenuItem value="wedding">Wedding</MenuItem>
                  <MenuItem value="birthday">Birthday</MenuItem>
                  <MenuItem value="corporate">Corporate</MenuItem>
                </TextField>
                <TextField select label="Hall Type" required fullWidth value={formData.hallType} onChange={handleChange('hallType')}>
                  <MenuItem value="AC">AC Hall</MenuItem>
                  <MenuItem value="Non-AC">Non-AC Hall</MenuItem>
                </TextField>
              </Box>
              <TextField label="Number of Guests" type="number" variant="outlined" required fullWidth value={formData.guestCount} onChange={handleChange('guestCount')} inputProps={{ min: "1" }} />
              
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DateTimePicker 
                    label="Select Date & Time" 
                    value={formData.dateTime} 
                    onChange={handleDateChange} 
                    format="DD/MM/YYYY hh:mm A" 
                    slotProps={{ textField: { fullWidth: true, required: true } }} 
                    sx={{ mb: 3, mt: 0 }} 
                />
              </LocalizationProvider>

              <Button variant="contained" type="submit" disabled={loading} size="large" sx={{ background: 'linear-gradient(135deg, #b14fff, #6a00ff)', fontWeight: 'bold', padding: '12px' }}>
                {loading ? "Checking..." : "Proceed"}
              </Button>
            </form>
          )}
        </div>
      </div>
    </ThemeProvider>
  );
}