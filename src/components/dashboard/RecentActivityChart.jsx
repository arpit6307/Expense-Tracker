// src/components/dashboard/RecentActivityChart.jsx - (FIXED)

import React, { useMemo } from 'react';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';
import Skeleton from 'react-loading-skeleton'; 
import { BarChartLine } from 'react-bootstrap-icons'; 

ChartJS.register( CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend );

const getLast7Days = () => {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const labels = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    labels.push(days[d.getDay()]);
  }
  return labels;
};

// --- (FIX) 'parseDate' function ko hata diya gaya hai ---

export default function RecentActivityChart({ transactions, loading }) {

  const chartData = useMemo(() => {
    const labels = getLast7Days();
    const incomeData = new Array(7).fill(0);
    const expenseData = new Array(7).fill(0);
    const today = new Date();
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(today.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0); 
    
    transactions.forEach(tx => {
      // --- (FIX) Ab seedhe Date object banayein ---
      const txDate = new Date(tx.date); 
      // ----------------------------------------
      
      if (txDate >= sevenDaysAgo && txDate <= today) {
        const diffTime = Math.abs(today.setHours(0,0,0,0) - txDate.setHours(0,0,0,0));
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        const index = 6 - diffDays; 
        if (index >= 0 && index < 7) {
          if (tx.type === 'income') {
            incomeData[index] += tx.amount;
          } else {
            expenseData[index] += tx.amount;
          }
        }
      }
    });
    return {
      labels,
      datasets: [
        { label: 'Income', data: incomeData, borderColor: 'rgb(22, 163, 74)', backgroundColor: 'rgba(22, 163, 74, 0.5)', tension: 0.3, },
        { label: 'Expense', data: expenseData, borderColor: 'rgb(220, 38, 38)', backgroundColor: 'rgba(220, 38, 38, 0.5)', tension: 0.3, },
      ],
    };
  }, [transactions]);

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: 'bottom' } },
    scales: { y: { beginAtZero: true } }
  };

  return (
    <div className="app-card">
      <div className="card-header">
        <h3 className="card-title">Recent Activity (Last 7 Days)</h3>
      </div>
      <div className="card-content">
        <div className="recent-activity-chart-container">
          {loading ? (
            <Skeleton height="100%" />
          ) : transactions.length === 0 ? (
            <div className="empty-state">
              <BarChartLine size={40} className="text-muted" />
              <p className="mt-2 text-muted">No data for chart yet.</p>
            </div>
          ) : (
            <Line options={options} data={chartData} />
          )}
        </div>
      </div>
    </div>
  );
}