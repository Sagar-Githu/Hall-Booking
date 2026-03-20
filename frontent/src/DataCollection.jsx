import React, { useState, useEffect } from "react";
import "./DataCollection.css";
import dayjs from "dayjs";

export default function DataCollection({ onClose }) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filter States
  const [selectedYear, setSelectedYear] = useState("All");
  const [selectedMonth, setSelectedMonth] = useState("All");

  // === 1. FETCH DATA FROM MONGODB ===
  useEffect(() => {
    fetch("http://localhost:5000/api/bookings")
      .then((res) => res.json())
      .then((data) => {
        // Data ko Date ke hisaab se sort karo (Newest first)
        const sortedData = data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setBookings(sortedData);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  // === 2. FILTER & GROUP DATA LOGIC ===
  const getFilteredData = () => {
    let filtered = bookings;

    // Year Filter
    if (selectedYear !== "All") {
      filtered = filtered.filter(item => dayjs(item.bookingDate).format("YYYY") === selectedYear);
    }

    // Month Filter
    if (selectedMonth !== "All") {
      filtered = filtered.filter(item => dayjs(item.bookingDate).format("MMMM") === selectedMonth);
    }

    return filtered;
  };

  // Grouping Logic: { "November 2025": [data1, data2], "December 2025": [...] }
  const groupedData = getFilteredData().reduce((acc, item) => {
    const monthYear = dayjs(item.bookingDate).format("MMMM YYYY");
    if (!acc[monthYear]) acc[monthYear] = [];
    acc[monthYear].push(item);
    return acc;
  }, {});

  // Generate Year Options for Dropdown
  const years = [...new Set(bookings.map(item => dayjs(item.bookingDate).format("YYYY")))];
  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  return (
    <div className="data-overlay">
      <div className="data-container">
        
        {/* Header */}
        <div className="data-header">
          <h2>📊 Data Collection</h2>
          <button className="close-btn-data" onClick={onClose}>×</button>
        </div>

        {/* Filters */}
        <div className="filter-bar">
          <select value={selectedYear} onChange={(e) => setSelectedYear(e.target.value)}>
            <option value="All">All Years</option>
            {years.map(y => <option key={y} value={y}>{y}</option>)}
          </select>

          <select value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)}>
            <option value="All">All Months</option>
            {months.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>

        {/* Data Content */}
        <div className="data-content">
          {loading ? (
            <p className="loading-text">Loading Data...</p>
          ) : Object.keys(groupedData).length === 0 ? (
            <div className="no-data">
              <h3>📂 No data available for this selection.</h3>
            </div>
          ) : (
            Object.keys(groupedData).map((monthYear) => (
              <div key={monthYear} className="month-section">
                <h3 className="month-title">{monthYear}</h3>
                
                <div className="table-responsive">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Name</th>
                        <th>Phone</th>
                        <th>Hall</th>
                        <th>Func.</th>
                        <th>Total</th>
                        <th>Adv.</th>
                        <th>Due</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {groupedData[monthYear].map((row) => (
                        <tr key={row._id}>
                          <td style={{color:'#b14fff', fontWeight:'bold'}}>{row.bookingDate.split(',')[0]}</td>
                          <td>{row.fullName}</td>
                          <td>{row.phone}</td>
                          <td>{row.hallType}</td>
                          <td style={{textTransform:'capitalize'}}>{row.functionType}</td>
                          <td>₹{row.totalAmount}</td>
                          <td style={{color:'#4caf50'}}>₹{row.advanceAmount}</td>
                          <td style={{color:'#ff4d4d'}}>₹{row.remainingAmount}</td>
                          <td>
                            <span className={`status-badge ${row.paymentStatus === 'Full Paid' ? 'full' : 'partial'}`}>
                              {row.paymentStatus}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))
          )}
        </div>

      </div>
    </div>
  );
}