import React, { useMemo } from 'react';
import { Pie } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

export default function ExpensePieChart({ transactions }) {

  const chartData = useMemo(() => {
    const categories = {}; 
    transactions
      .filter(tx => tx.type === 'expense')
      .forEach(tx => {
        if (!categories[tx.category]) {
          categories[tx.category] = 0;
        }
        categories[tx.category] += tx.amount;
      });
    const labels = Object.keys(categories);
    const data = Object.values(categories);
    return {
      labels,
      datasets: [
        {
          label: 'Expenses',
          data,
          backgroundColor: [
            '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0',
            '#9966FF', '#FF9F40', '#E7E9ED', '#80E1D4'
          ],
          borderColor: '#ffffff',
          borderWidth: 2,
        },
      ],
    };
  }, [transactions]);

  return (
    <div className="app-card">
      <div className="card-header">
        <h3 className="card-title">Expenses by Category</h3>
      </div>
      <div className="card-content">
        {/* --- HEIGHT BADLI GAYI HAI --- */}
        <div style={{ height: '300px', position: 'relative' }}> 
          {chartData.labels.length > 0 ? (
             <Pie 
               data={chartData} 
               options={{ 
                 responsive: true, 
                 maintainAspectRatio: false,
                 plugins: {
                   legend: {
                     position: 'bottom',
                   }
                 }
               }} 
             />
          ) : (
            <div className="d-flex align-items-center justify-content-center h-100 text-center text-muted p-4">
              No expense data to display.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}