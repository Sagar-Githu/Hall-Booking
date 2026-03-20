import React, { useState } from "react";
import hallImg from "./images/hall.jpg";
// Images import
import Mvm from "./images/gg.jpg";
import NN from "./images/nn.jpg";
import UN from "./images/unnamed.jpg";
import UG from "./images/WW.jpg";
import CO from "./images/XX.jpg";
import DE from "./images/FF.jpg";
import Food from "./images/food.jpg";
import AA from "./images/aa.jpg";
import DJ from "./images/dj.jpg";
import PHOTO from "./images/photo.jpg";

// === IMPORT COMPONENTS ===
import TiltedCard from "./assets/TiltedCard.jsx";
import Booking from "./Booking.jsx"; 
import DataCollection from "./DataCollection.jsx"; 

import "./Desktop.css";
import { owner } from "./owner/ownerData.js"
import { useBookingLogic } from "./useBookingLogic.js";

export default function Desktop() {
  // Login States
  const [showLogin, setShowLogin] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  
  // Pending Action State
  const [pendingAction, setPendingAction] = useState(null);

  // Feature States
  const [showBooking, setShowBooking] = useState(false);
  const [showDataCollection, setShowDataCollection] = useState(false);

  // === LOGIN HANDLER ===
  const handleLogin = () => {
    if (username === owner.username && password === owner.password) {
      setIsLoggedIn(true);
      setShowLogin(false);
      setUsername("");
      setPassword("");
      setError("");
      
      // Check Pending Action
      if (pendingAction === 'booking') {
        setShowBooking(true);
      } else if (pendingAction === 'data') {
        setShowDataCollection(true);
      } else {
        alert("Owner Login Successful!");
      }
      
      setPendingAction(null); 
    } else {
      setError("Invalid Username or Password!");
    }
  };

  // === HANDLE BOOK NOW CLICK ===
  const handleBookClick = (e) => {
    e.preventDefault();
    if (isLoggedIn) {
      setShowBooking(true);
    } else {
      setError("Please login to Book a Hall.");
      setPendingAction('booking'); 
      setShowLogin(true);
    }
  };

  // === HANDLE RESTRICTED LINKS ===
  const handleRestrictedAction = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (isLoggedIn) {
      alert("Success! Proceeding...");
    } else {
      setError("Please login first to continue.");
      setPendingAction(null);
      setShowLogin(true);
    }
  };

  // === HANDLE DATA COLLECTION CLICK ===
  const handleDataCollectionClick = (e) => {
    e.preventDefault();
    if(isLoggedIn) {
       setShowDataCollection(true);
    } else {
       setError("Please Login First to view Data!");
       setPendingAction('data'); 
       setShowLogin(true);
    }
  };

  const closeLogin = () => {
    setShowLogin(false);
    setPendingAction(null);
    setError("");
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    alert("Logged out successfully!");
  };

  const cardTextStyle = {
    backgroundColor: "#ffffff",
    padding: "10px 18px",
    borderRadius: "8px",
    color: "#000",
    fontWeight: "bold",
    textAlign: "center",
    boxShadow: "0 4px 15px rgba(0,0,0,0.3)",
    minWidth: "180px",
    position: "absolute",
    bottom: "20px",
    left: "50%",
    transform: "translateX(-50%)"
  };

  return (
    <div className="hero-section">
      {/* NAVBAR */}
      <header>
        <nav className="navbar">
          <a href="#" className="nav-logo">
            <h2 className="logo-text">🏰 Hall Booking</h2>
          </a>
          <ul className="nav-menu">
            <li><a className="nav-link" href="#home">Home</a></li>
            <li><a className="nav-link" href="#about">About</a></li>
            <li><a className="nav-link" href="#services">Services</a></li>
            <li><a className="nav-link" href="#halls">Gallery</a></li>
            <li><a className="nav-link" href="#" onClick={handleRestrictedAction}>Contact</a></li>
            
            {/* DATA COLLECTION BUTTON */}
            <li>
              <a className="nav-link" href="#" onClick={handleDataCollectionClick}>
                Data Collection
              </a>
            </li>
          </ul>

          {!isLoggedIn ? (
            <button className="login-btn" onClick={() => setShowLogin(true)}>Login</button>
          ) : (
            <button className="login-btn" onClick={handleLogout}>Logout</button>
          )}
        </nav>
      </header>

      {/* HERO SECTION */}
      <section className="hero-content" id="home">
        <div className="hero-text">
          <h2 className="title">Hall Booking</h2>
          <h3 className="subtitle">Make your celebrations unforgettable</h3>
          <p className="description">
            Book our luxurious palace hall for weddings, parties, events, and corporate gatherings.
          </p>
          <div className="buttons">
            <button 
              className="button book-now" 
              onClick={handleBookClick}
              style={{border:'none', cursor:'pointer', fontSize:'1.2rem'}}
            >
              Book Now
            </button>
            
            {/* <button 
              className="button contact-us" 
              onClick={handleRestrictedAction}
              style={{cursor:'pointer', fontSize:'1.2rem'}}
            >
              Contact Us
            </button> */}
          </div>
        </div>
        <div className="hero-image-wrapper">
          <img src={hallImg} alt="Hall" />
        </div>
      </section>

    {/* HALLS SECTION */}
      <section className="halls-section" id="halls">
        <h2 className="section-title">Explore Our Halls</h2>

        {/* --- AC HALLS --- */}
        <h3 className="category-title">AC Halls</h3>
        <div className="halls-container">
          <div className="hall-card-wrapper" onClick={handleRestrictedAction}>
            <TiltedCard imageSrc={NN} altText="Grand Ballroom" captionText="Click to Book" containerHeight="320px" containerWidth="320px" imageHeight="300px" imageWidth="300px" rotateAmplitude={15} scaleOnHover={1.15} showMobileWarning={false} showTooltip={true} displayOverlayContent={true} overlayContent={<div style={cardTextStyle}>Grand Ballroom <br /> <span style={{ fontSize: '12px', color: '#555' }}>500 Guests</span></div>} />
          </div>
          <div className="hall-card-wrapper" onClick={handleRestrictedAction}>
            <TiltedCard imageSrc={UN} altText="Royal Suite" captionText="Click to Book" containerHeight="320px" containerWidth="320px" imageHeight="300px" imageWidth="300px" rotateAmplitude={15} scaleOnHover={1.15} showMobileWarning={false} showTooltip={true} displayOverlayContent={true} overlayContent={<div style={cardTextStyle}>Royal Suite <br /> <span style={{ fontSize: '12px', color: '#555' }}>250 Guests</span></div>} />
          </div>
        </div>
        
        {/* --- NON-AC HALLS --- */}
        <h3 className="category-title">Non-AC Halls</h3>
        <div className="halls-container">
          <div className="hall-card-wrapper" onClick={handleRestrictedAction}>
            <TiltedCard imageSrc={Mvm} altText="Garden Lawn" captionText="Click to Book" containerHeight="320px" containerWidth="320px" imageHeight="300px" imageWidth="300px" rotateAmplitude={15} scaleOnHover={1.15} showMobileWarning={false} showTooltip={true} displayOverlayContent={true} overlayContent={<div style={cardTextStyle}>Garden Lawn <br /> <span style={{ fontSize: '12px', color: '#555' }}>800 Guests</span></div>} />
          </div>
          <div className="hall-card-wrapper" onClick={handleRestrictedAction}>
            <TiltedCard imageSrc={UG} altText="Garden Lawn" captionText="Click to Book" containerHeight="320px" containerWidth="320px" imageHeight="300px" imageWidth="300px" rotateAmplitude={15} scaleOnHover={1.15} showMobileWarning={false} showTooltip={true} displayOverlayContent={true} overlayContent={<div style={cardTextStyle}>Garden Lawn <br /> <span style={{ fontSize: '12px', color: '#555' }}>800 Guests</span></div>} />
          </div>
          <div className="hall-card-wrapper" onClick={handleRestrictedAction}>
            <TiltedCard imageSrc={CO} altText="Conference Hall" captionText="Click to Book" containerHeight="320px" containerWidth="320px" imageHeight="300px" imageWidth="300px" rotateAmplitude={15} scaleOnHover={1.15} showMobileWarning={false} showTooltip={true} displayOverlayContent={true} overlayContent={<div style={cardTextStyle}>Conference Hall <br /> <span style={{ fontSize: '12px', color: '#555' }}>300 Guests</span></div>} />
          </div>
        </div>

        {/* --- FUNCTION HALLS (Fixed Syntax) --- */}
        <h3 className="category-title">Function</h3>
        <div className="halls-container">
          <div className="hall-card-wrapper" onClick={handleRestrictedAction}>
            <TiltedCard 
              imageSrc={DE} 
              altText="Deluxe Hall" 
              captionText="Click to Book" 
              containerHeight="320px" 
              containerWidth="320px" 
              imageHeight="300px" 
              imageWidth="300px" 
              rotateAmplitude={15} 
              scaleOnHover={1.15} 
              showMobileWarning={false} 
              showTooltip={true} 
              displayOverlayContent={true} 
              overlayContent={<div style={cardTextStyle}>Deluxe Hall <br /> <span style={{ fontSize: '12px', color: '#555' }}>400 Guests</span></div>} 
            />
          </div>
        </div>
      </section>

      {/* ABOUT SECTION */}
      <section className="about-section" id="about">
        <div className="about-container">
          <div className="about-content">
            <h2 className="section-title">Why Choose Us?</h2>
            <p className="about-text">
              Welcome to <strong>Royal Palace Halls</strong>, where we turn your dream events into reality.
            </p>
            <div className="features-grid">
              <div className="feature-box"><span className="feature-icon">❄️</span><h3>Fully AC</h3><p>Centralized air conditioning.</p></div>
              <div className="feature-box"><span className="feature-icon">🍽️</span><h3>Premium Catering</h3><p>Delicious multi-cuisine food.</p></div>
              <div className="feature-box"><span className="feature-icon">🅿️</span><h3>Ample Parking</h3><p>Secure parking space.</p></div>
              <div className="feature-box"><span className="feature-icon">💡</span><h3>Power Backup</h3><p>24/7 Generator backup.</p></div>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES SECTION */}
      <section className="services-section" id="services">
        <h2 className="section-title">Our Premium Services</h2>
        <div className="services-container">
          <div className="service-card"><div className="service-img"><img src={Food} alt="Catering" /></div><div className="service-content"><h3>Gourmet Catering</h3><p>Exquisite multi-cuisine menus.</p></div></div>
          <div className="service-card"><div className="service-img"><img src={AA} alt="Decoration" /></div><div className="service-content"><h3>Theme Decoration</h3><p>Stunning floral arrangements.</p></div></div>
          <div className="service-card"><div className="service-img"><img src={DJ} alt="Music" /></div><div className="service-content"><h3>Audio & Visuals</h3><p>High-end DJ systems.</p></div></div>
          <div className="service-card"><div className="service-img"><img src={PHOTO} alt="Photography" /></div><div className="service-content"><h3>Photography</h3><p>Professional cinematographers.</p></div></div>
        </div>
      </section>

      {/* === LOGIN POPUP === */}
      {showLogin && (
        <div className="popup-overlay">
          <div className="login-glass">
            <button className="close-btn" onClick={closeLogin}>×</button>
            <h2 className="login-title">Login</h2>
            <div className="input-group">
              <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} required />
              <label>Username</label>
            </div>
            <div className="input-group">
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
              <label>Password</label>
            </div>
            {error && <p className="error-text">{error}</p>}
            <button className="login-submit" onClick={handleLogin}>Login</button>
          </div>
        </div>
      )}

      {/* === BOOKING POPUP === */}
      {showBooking && (
        <Booking onClose={() => setShowBooking(false)} />
      )}

      {/* === DATA COLLECTION POPUP === */}
      {showDataCollection && (
        <DataCollection onClose={() => setShowDataCollection(false)} />
      )}

      {/* FOOTER SECTION */}
      <footer className="site-footer">
        <div className="footer-content">
          <div className="footer-col">
            <h3>About MVM Hall</h3>
            <p style={{ lineHeight: '1.6', color: '#a0a0a0' }}>
              Experience luxury and elegance at <strong>Mogaveera Bhavan</strong>. 
            </p>
          </div>
          <div className="footer-col">
            <h3>Contact Address</h3>
            <p style={{ lineHeight: '1.6', color: '#a0a0a0' }}>
              <strong>📍 Address:</strong><br />
              Mogaveera Bhavan, Mumbai 400058
            </p>
          </div>
          <div className="footer-col">
            <h3>Get in Touch</h3>
            <p style={{ fontSize: '1.2rem', marginBottom: '1rem', color: '#fff' }}>
              <strong>📞 +91 98765 43210</strong>
            </p>
            <div className="social-links" style={{ marginTop: '1.5rem' }}>
              <a href="#" className="social-link"><span>📘</span> Facebook</a>
              <a href="#" className="social-link"><span>📷</span> Instagram</a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© 2025 Mogaveera Bhavan (MVM). All rights reserved.</p>
          <div className="footer-bottom-links">
            <a href="#">Privacy Policy</a>
            <a href="#">Terms & Conditions</a>
          </div>
        </div>
      </footer>

    </div>
  );
}