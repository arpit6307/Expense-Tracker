import React, { useMemo } from 'react';
import { ProgressBar, Alert, Spinner } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { ListTask } from 'react-bootstrap-icons';

// Budgets (Isme koi change nahi)
const predefinedBudgets = {
  'Food': 5000, 'Transport': 2000, 'Entertainment': 1500, 'Rent': 15000, 'Utilities': 3000, 'Other': 1000,
};
const getVariant = (percent) => {
  if (percent > 90) return 'danger';
  if (percent > 70) return 'warning';
  return 'primary';
};

// NAYA: 'loading' prop accept karein
export default function BudgetTracker({ transactions, loading }) {

  const categoryExpenses = useMemo(() => {
    // ... (baki ka logic same hai)
    const expenses = {};
    Object.keys(predefinedBudgets).forEach(cat => {
      expenses[cat] = 0;
    });
    transactions.forEach(tx => {
      if (tx.type === 'expense' && expenses.hasOwnProperty(tx.category)) {
        expenses[tx.category] += tx.amount;
      }
    });
    return expenses;
  }, [transactions]);

  const budgetItems = Object.keys(predefinedBudgets).map(category => {
    const totalSpent = categoryExpenses[category] || 0;
    const budgetAmount = predefinedBudgets[category];
    const percentage = Math.round((totalSpent / budgetAmount) * 100);
    const variant = getVariant(percentage);

    return (
      <div className="budget-item" key={category}>
        <div className="budget-info">
          <span className="budget-category">{category}</span>
          <span className="budget-amount">
            ₹{totalSpent.toLocaleString('en-IN')} / ₹{budgetAmount.toLocaleString('en-IN')}
          </span>
        </div>
        <ProgressBar 
          now={percentage} 
          variant={variant} 
          className="budget-progress-bar"
        />
      </div>
    );
  });

  // NAYA: Loading aur Empty State check
  const renderContent = () => {
    if (loading) {
      return (
        <div className="text-center">
          <Spinner animation="border" size="sm" />
          <p className="mt-2 small text-muted">Loading Budgets...</p>
        </div>
      );
    }
    
    const totalExpenses = transactions.filter(tx => tx.type === 'expense').length;
    if (totalExpenses === 0) {
      return (
        <div className="empty-state">
          <ListTask size={40} className="text-muted" />
          <p className="mt-2 text-muted">No expenses added to track budget.</p>
        </div>
      );
    }

    return (
      <div className="budget-list">
        {budgetItems}
      </div>
    );
  };

  return (
    <div className="app-card">
      <div className="card-header">
        <h3 className="card-title">Smart Budget Tracker</h3>
      </div>
      <div className="card-content">
        {renderContent()}
      </div>
    </div>
  );
}