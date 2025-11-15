import React, { useMemo } from 'react';
import Skeleton from 'react-loading-skeleton'; // <-- SKELETON IMPORT

// NAYA: 'loading' prop accept karein
export default function SummaryCards({ transactions, loading }) {

  const summaryData = useMemo(() => {
    let income = 0;
    let expense = 0;
    transactions.forEach(tx => {
      if (tx.type === 'income') {
        income += tx.amount;
      } else {
        expense += tx.amount;
      }
    });
    const balance = income - expense;
    return { income, expense, balance };
  }, [transactions]);

  const formatCurrency = (amount) => {
    const formatted = new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR', 
      minimumFractionDigits: 2,
    }).format(amount);
    return formatted.replace(/^-₹0\.00$/, '₹0.00');
  };

  // NAYA: Loading Skeleton UI
  if (loading) {
    return (
      <div className="summary-cards-container">
        <div className="summary-card"><Skeleton height={50} /></div>
        <div className="summary-card"><Skeleton height={50} /></div>
        <div className="summary-card"><Skeleton height={50} /></div>
      </div>
    );
  }

  return (
    <div className="summary-cards-container">
      {/* Total Income Card */}
      <div className="summary-card">
        <div className="summary-card-title">Total Income</div>
        <div className="summary-card-amount income">
          {formatCurrency(summaryData.income)}
        </div>
      </div>

      {/* Total Expense Card */}
      <div className="summary-card">
        <div className="summary-card-title">Total Expense</div>
        <div className="summary-card-amount expense">
          {formatCurrency(summaryData.expense)}
        </div>
      </div>

      {/* Current Balance Card */}
      <div className="summary-card">
        <div className="summary-card-title">Current Balance</div>
        <div className="summary-card-amount balance">
          {formatCurrency(summaryData.balance)}
        </div>
      </div>
    </div>
  );
}