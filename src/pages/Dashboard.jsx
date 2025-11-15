// src/pages/Dashboard.jsx - (FIXED: Chart.js "Filler" plugin added)

import React, { useState, useMemo, useEffect } from 'react';
import { Button, Row, Col, Modal, Spinner, ListGroup, Alert, ProgressBar } from 'react-bootstrap';
import { 
    PlusLg, Pencil, Trash, CalendarEvent, ArrowUpRight, ArrowDownLeft,
    PiggyBank, CalendarCheck, BarChartLine, PieChartFill, Wallet2,
    Check2Circle, Bullseye, ClipboardCheck, CashCoin, GraphUp, GraphDown
} from 'react-bootstrap-icons';
import Skeleton from 'react-loading-skeleton';
import { Line, Doughnut } from 'react-chartjs-2';

// --- (YAHI HAI FIX - 1) 'Filler' ko import karein ---
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  PointElement, 
  LineElement, 
  Title, 
  Tooltip, 
  Legend, 
  ArcElement,
  Filler // <-- YEH ADD KAREIN
} from 'chart.js';

// Components
import TransactionForm from '../components/transactions/TransactionForm';

// Hooks
import useFirestore from '../hooks/useFirestore';
import useSavingsGoals from '../hooks/useSavingsGoals';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase/config';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { doc, deleteDoc } from 'firebase/firestore';

// --- (YAHI HAI FIX - 2) 'Filler' ko register karein ---
ChartJS.register( 
  CategoryScale, 
  LinearScale, 
  PointElement, 
  LineElement, 
  Title, 
  Tooltip, 
  Legend, 
  ArcElement,
  Filler // <-- YEH ADD KAREIN
);

// Helper: Format Currency
const formatCurrency = (amount) => `₹${amount.toLocaleString('en-IN')}`;

// --- Recurring Bills Hook (Dashboard ke andar) ---
const useRecurringBills = () => {
  // ... (Baaki ka code same rahega)
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const { currentUser } = useAuth();
  useEffect(() => {
    if (!currentUser) return;
    setLoading(true);
    const q = query(collection(db, 'recurring_bills'), where("userId", "==", currentUser.uid));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const documents = [];
      querySnapshot.forEach((doc) => {
        documents.push({ ...doc.data(), id: doc.id });
      });
      setBills(documents.sort((a, b) => a.dueDate - b.dueDate));
      setLoading(false);
    }, (error) => {
      console.error("Error fetching bills: ", error); setLoading(false);
    });
    return () => unsubscribe(); 
  }, [currentUser]); 
  return { bills, loadingBills: loading };
};


// --- Sub-Component: 1. Header (Welcome + Actions) ---
const DashboardHeader = ({ onShowForm }) => {
  // ... (Baaki ka code same rahega)
    const { currentUser } = useAuth();
    const [greeting, setGreeting] = useState("Welcome");

    useEffect(() => {
        const hour = new Date().getHours();
        if (hour < 12) setGreeting("Good Morning");
        else if (hour < 18) setGreeting("Good Afternoon");
        else setGreeting("Good Evening");
    }, []);

    return (
        <div className="dashboard-header-clarity">
            <div className="header-text">
                <h1 className="page-title">{greeting}, {currentUser?.displayName?.split(' ')[0] || 'User'}!</h1>
                <p className="page-subtitle">Here is your financial overview for today.</p>
            </div>
            <div className="header-actions">
                <Button variant="success" className="quick-action-btn-clarity" onClick={() => onShowForm('income')}>
                    <PlusLg /> <span>Income</span>
                </Button>
                <Button variant="danger" className="quick-action-btn-clarity" onClick={() => onShowForm('expense')}>
                    <PlusLg /> <span>Expense</span>
                </Button>
                <Button variant="info" className="quick-action-btn-clarity" onClick={() => onShowForm('savings')}>
                    <PlusLg /> <span>Savings</span>
                </Button>
            </div>
        </div>
    );
};

// --- Sub-Component: 2. Main Content (Chart + Recent) ---
const MainContent = ({ transactions, loading, onEdit, onDelete }) => {
    const chartData = useMemo(() => {
        const labels = [...Array(7)].map((_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - i);
            return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
        }).reverse();

        const incomeData = new Array(7).fill(0);
        const expenseData = new Array(7).fill(0);
        const today = new Date();
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(today.getDate() - 6);
        sevenDaysAgo.setHours(0, 0, 0, 0); 

        transactions.forEach(tx => {
            const txDate = new Date(tx.date);
            if (txDate >= sevenDaysAgo && txDate <= today) {
                const diffTime = Math.abs(today.setHours(0,0,0,0) - txDate.setHours(0,0,0,0));
                const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
                const index = 6 - diffDays; 
                if (index >= 0 && index < 7) {
                    if (tx.type === 'income') incomeData[index] += tx.amount;
                    else if (tx.type === 'expense') expenseData[index] += tx.amount;
                }
            }
        });

        return {
            labels,
            datasets: [
                { label: 'Income', data: incomeData, borderColor: 'rgb(22, 163, 74)', tension: 0.3, backgroundColor: 'rgba(22, 163, 74, 0.1)', fill: true, },
                { label: 'Expense', data: expenseData, borderColor: 'rgb(220, 38, 38)', tension: 0.3, backgroundColor: 'rgba(220, 38, 38, 0.1)', fill: true, },
            ],
        };
    }, [transactions]);

    const options = { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } }, scales: { y: { beginAtZero: true } } };

    return (
        <div className="dashboard-main-column">
            <div className="card-clarity">
                <h3 className="card-title-clarity">Financial Health (Last 7 Days)</h3>
                <div className="dashboard-chart-container-clarity">
                    {loading ? <Skeleton height="100%" /> :
                     transactions.length === 0 ? (
                        <div className="empty-state-clarity"><BarChartLine size={30} /><p>No data for chart.</p></div>
                     ) : (
                        <Line options={options} data={chartData} />
                     )}
                </div>
            </div>
            
            <div className="card-clarity recent-activity-card-clarity">
                <div className="card-header-clarity">
                    <h3 className="card-title-clarity">All Transactions</h3>
                    <Button variant="link" size="sm" className="view-all-btn" href="/dashboard/reports">View Reports</Button>
                </div>
                <div className="card-content-clarity p-0">
                    {loading ? (
                        <div className="p-3"><Skeleton count={5} height={30} /></div>
                    ) : transactions.length === 0 ? (
                        <div className="empty-state-clarity p-3"><ClipboardCheck size={30} /><p>No transactions yet.</p></div>
                    ) : (
                        <ListGroup variant="flush" className="recent-tx-list-clarity">
                            {transactions.map(tx => (
                                <ListGroup.Item key={tx.id} className="recent-tx-item-clarity">
                                    <div className={`tx-icon-clarity ${tx.type}`}>
                                        {tx.type === 'income' ? <ArrowUpRight /> : tx.type === 'expense' ? <ArrowDownLeft /> : <PiggyBank />}
                                    </div>
                                    <div className="tx-info-clarity">
                                        <span>{tx.title}</span>
                                        <small>{new Date(tx.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} - {tx.category}</small>
                                    </div>
                                    <strong className={`tx-amount-clarity ${tx.type}`}>
                                        {tx.type === 'expense' ? '-' : '+'}{formatCurrency(tx.amount)}
                                    </strong>
                                    <div className="tx-actions-hover-clarity">
                                        <Button variant="link" size="sm" onClick={() => onEdit(tx)}><Pencil /></Button>
                                        <Button variant="link" size="sm" className="text-danger" onClick={() => onDelete(tx.id)}><Trash /></Button>
                                    </div>
                                </ListGroup.Item>
                            ))}
                        </ListGroup>
                    )}
                </div>
            </div>
        </div>
    );
};

// --- Sub-Component: 3. Sidebar (Vitals, Bills, Goals) ---
const DashboardSidebar = ({ transactions, loadingTransactions, goals, loadingGoals, bills, loadingBills }) => {
    // ... (Baaki ka code same rahega)
    const { income, expense, net } = useMemo(() => {
        let inc = 0, exp = 0;
        transactions.forEach(tx => {
            if (tx.type === 'income') inc += tx.amount;
            else if (tx.type === 'expense') exp += tx.amount;
        });
        return { income: inc, expense: exp, net: inc - exp };
    }, [transactions]);

    const upcomingBills = useMemo(() => {
        const today = new Date().getDate();
        const next7Days = (today + 7);
        return bills.filter(bill => {
            const dueDate = parseInt(bill.dueDate);
            if (next7Days > 31) { 
                const daysInMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate();
                return dueDate >= today || dueDate <= (next7Days % daysInMonth);
            }
            return dueDate >= today && dueDate <= next7Days;
        });
    }, [bills]);

    const goalsWithProgress = useMemo(() => {
        if (loadingGoals) return [];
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
            return { ...goal, currentAmount, percentage };
        });
    }, [goals, transactions, loadingGoals]);

    return (
        <div className="dashboard-sidebar-clarity">
            {/* Vitals Card */}
            <div className="card-clarity">
                <h3 className="card-title-clarity">Financial Vitals</h3>
                {loadingTransactions ? <Skeleton count={3} height={40} /> : (
                    <div className="vitals-grid-clarity">
                        <div className="vital-item-clarity">
                            <span>Net Worth</span>
                            <strong className={net >= 0 ? 'income' : 'expense'}>{formatCurrency(net)}</strong>
                        </div>
                        <div className="vital-item-clarity">
                            <span>Total Income</span>
                            <strong className="income">{formatCurrency(income)}</strong>
                        </div>
                        <div className="vital-item-clarity">
                            <span>Total Expense</span>
                            <strong className="expense">{formatCurrency(expense)}</strong>
                        </div>
                    </div>
                )}
            </div>

            {/* Upcoming Bills Card */}
            <div className="card-clarity">
                <h3 className="card-title-clarity">Upcoming Bills</h3>
                 {loadingBills ? <Skeleton count={2} height={30} /> :
                 bills.length === 0 ? (
                    <div className="empty-state-clarity small"><p>No recurring bills set.</p></div>
                 ) : upcomingBills.length === 0 ? (
                    <div className="empty-state-clarity small"><p>No bills due soon!</p></div>
                 ) : (
                    <ListGroup variant="flush" className="sidebar-list-clarity">
                        {upcomingBills.map(bill => (
                            <ListGroup.Item key={bill.id} className="sidebar-list-item-clarity">
                                <div className="bill-date-box-clarity">{bill.dueDate}</div>
                                <div className="sidebar-item-info">
                                    <span>{bill.title}</span>
                                    <strong>{formatCurrency(bill.amount)}</strong>
                                </div>
                            </ListGroup.Item>
                        ))}
                    </ListGroup>
                 )}
            </div>

            {/* Savings Goals Card */}
            <div className="card-clarity">
                <h3 className="card-title-clarity">Savings Goals</h3>
                {loadingGoals ? <Skeleton count={3} height={35} /> :
                 goals.length === 0 ? (
                    <div className="empty-state-clarity small"><p>No savings goals set.</p></div>
                 ) : (
                    <div className="sidebar-list-clarity">
                        {goalsWithProgress.map(goal => (
                            <div className="goal-item-clarity" key={goal.id}>
                                <div className="goal-info">
                                    <span className="goal-title">{goal.title}</span>
                                    <span className="goal-amount">
                                        {formatCurrency(goal.currentAmount)} / {formatCurrency(goal.targetAmount)}
                                    </span>
                                </div>
                                <ProgressBar now={goal.percentage} className="goal-progress-bar-clarity" />
                            </div>
                        ))}
                    </div>
                 )}
            </div>
        </div>
    );
};


// --- Main Dashboard Component ---
export default function Dashboard() {
  // ... (Baaki ka code same rahega)
  const [showFormModal, setShowFormModal] = useState(false);
  const [transactionToEdit, setTransactionToEdit] = useState(null);
  const [defaultType, setDefaultType] = useState('expense');
  
  const { docs: transactions, loading: loadingTransactions } = useFirestore('transactions');
  const { goals, loadingGoals } = useSavingsGoals();
  const { bills, loadingBills } = useRecurringBills();
  
  const handleCloseForm = () => {
    setShowFormModal(false);
    setTransactionToEdit(null); 
  };
  const handleShowAddForm = (type) => {
    setTransactionToEdit(null); 
    setDefaultType(type); 
    setShowFormModal(true); 
  };
  const handleShowEditForm = (transaction) => {
    setTransactionToEdit(transaction); 
    setShowFormModal(true); 
  };
  
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [transactionToDelete, setTransactionToDelete] = useState(null);
  
  const handleShowConfirm = (id) => {
    setTransactionToDelete(id);
    setShowConfirmModal(true);
  };
  const handleCloseConfirm = () => {
    setTransactionToDelete(null);
    setShowConfirmModal(false);
  };
  const confirmDelete = async () => {
    if (!transactionToDelete) return;
    const docRef = doc(db, 'transactions', transactionToDelete);
    try {
      await deleteDoc(docRef);
      handleCloseConfirm(); 
    } catch (err) {
      console.error("Error deleting document: ", err);
      handleCloseConfirm();
    }
  };

  return (
    <> 
      {/* 1. Page Header */}
      <DashboardHeader onShowForm={handleShowAddForm} />
      
      {/* 2. Main 2-Column Layout */}
      <div className="dashboard-layout-clarity">
        
        {/* Main Content (Left) */}
        <MainContent 
            transactions={transactions} 
            loading={loadingTransactions} 
            onEdit={handleShowEditForm}
            onDelete={handleShowConfirm}
        />

        {/* Sidebar (Right) */}
        <div className="dashboard-sidebar-column">
            <DashboardSidebar 
                transactions={transactions}
                loadingTransactions={loadingTransactions}
                goals={goals}
                loadingGoals={loadingGoals}
                bills={bills}
                loadingBills={loadingBills}
            />
        </div>

      </div>
      
      {/* 3. Modals */}
      <TransactionForm 
        show={showFormModal} 
        handleClose={handleCloseForm}
        transactionToEdit={transactionToEdit}
        defaultType={defaultType} 
      />
      
      <Modal show={showConfirmModal} onHide={handleCloseConfirm} centered>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Deletion</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Are you sure you want to delete this transaction? This action cannot be undone.
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCloseConfirm}>
            Cancel
          </Button>
          <Button variant="danger" onClick={confirmDelete}>
            Delete
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}