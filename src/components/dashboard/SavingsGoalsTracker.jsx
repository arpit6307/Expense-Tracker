import React, { useMemo } from 'react';
// --- YAHAN ERROR THEEK KIYA GAYA HAI ---
import { ProgressBar, Alert, Spinner, Button } from 'react-bootstrap'; // 'Button' ko import list mein add kiya gaya hai
import useSavingsGoals from '../../hooks/useSavingsGoals';
import useFirestore from '../../hooks/useFirestore';
import { PiggyBank } from 'react-bootstrap-icons';
import { Link } from 'react-router-dom';

export default function SavingsGoalsTracker() {
  const { goals, loading: loadingGoals } = useSavingsGoals();
  const { docs: transactions, loading: loadingTransactions } = useFirestore('transactions');

  // Har goal ke liye current saved amount calculate karein
  const goalsWithProgress = useMemo(() => {
    if (loadingGoals || loadingTransactions) return [];
    
    const savingsByGoal = {};
    transactions
      .filter(tx => tx.type === 'savings' && tx.goalId)
      .forEach(tx => {
        savingsByGoal[tx.goalId] = (savingsByGoal[tx.goalId] || 0) + tx.amount;
      });

    return goals.map(goal => {
      const currentAmount = savingsByGoal[goal.id] || 0;
      const targetAmount = goal.targetAmount;
      const percentage = Math.min(100, Math.round((currentAmount / targetAmount) * 100));
      return {
        ...goal,
        currentAmount,
        percentage,
      };
    });
  }, [goals, transactions, loadingGoals, loadingTransactions]);

  const formatCurrency = (amount) => `₹${amount.toLocaleString('en-IN')}`;

  const renderContent = () => {
    if (loadingGoals || loadingTransactions) {
      return (
        <div className="text-center">
          <Spinner animation="border" size="sm" />
          <p className="mt-2 small text-muted">Loading Goals...</p>
        </div>
      );
    }
    
    if (goals.length === 0) {
      return (
        <div className="empty-state">
          <PiggyBank size={40} className="text-muted" />
          <p className="mt-2 text-muted">You haven't set any savings goals yet.</p>
          {/* Yeh button ab kaam karega */}
          <Button as={Link} to="/profile" variant="primary" size="sm">Add a Goal</Button>
        </div>
      );
    }

    return (
      <div className="budget-list">
        {goalsWithProgress.map(goal => (
          <div className="budget-item" key={goal.id}>
            <div className="budget-info">
              <span className="budget-category">{goal.title}</span>
              <span className="budget-amount">
                {formatCurrency(goal.currentAmount)} / {formatCurrency(goal.targetAmount)}
              </span>
            </div>
            <ProgressBar 
              now={goal.percentage} 
              label={`${goal.percentage}%`}
              variant="success" 
              className="budget-progress-bar"
            />
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="app-card">
      <div className="card-header">
        <h3 className="card-title">Savings Goals</h3>
      </div>
      <div className="card-content">
        {renderContent()}
      </div>
    </div>
  );
}