// src/pages/Profile.jsx - (FIXED: "requires-recent-login" aur "Tooltip" error)

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Form, Button, Alert, Container, Row, Col, 
  Spinner, ListGroup, Modal, ProgressBar, Badge,
  InputGroup, 
  Tooltip, // <-- Yeh 'react-bootstrap' se aa raha hai
  OverlayTrigger 
} from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase/config'; 
import { collection, addDoc, query, where, onSnapshot, doc, deleteDoc, Timestamp } from 'firebase/firestore';
import { 
  PersonCircle, Trash, PiggyBank, PencilFill, 
  ListTask,
  KeyFill, BarChartLine, PlusLg,
  GraphUp, Wallet2, StarFill,
  Bullseye, CalendarEvent,
  GraphDown, 
  ShieldShaded, 
  LockFill, 
  CalendarPlus,
  DatabaseDown,
  ArrowRight,
  CheckCircleFill,
  ExclamationTriangleFill,
  Display, 
  Phone,
  EnvelopeCheckFill
} from 'react-bootstrap-icons'; 

// --- (FIX 1) "Tooltip" conflict fix ---
import { Chart as ChartJS, ArcElement, Tooltip as ChartTooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';

import useFirestore from '../hooks/useFirestore';
import useSavingsGoals from '../hooks/useSavingsGoals'; 
import ExportReportModal from '../components/ExportReportModal'; 
import useLoginActivity from '../hooks/useLoginActivity'; 

// "Tooltip" conflict fix
ChartJS.register(ArcElement, ChartTooltip, Legend);

// --- Existing Hooks (Unchanged logic) ---
const useRecurringBills = () => {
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
// ----------------------------------------


// --- 1. Executive Profile Card (Left Panel) ---
const ExecutiveProfileCard = ({ currentUser, name, onEditClick, vitals }) => {
    const { netWorth, status, statusVariant, monthlyIncome, monthlyExpense, goalProgress, nextBill } = vitals;
    
    return (
        <div className="app-card-advanced profile-executive-card">
            <div className="profile-card-background-glow"></div>
            <div className="profile-card-content">
                <div className="avatar-container-advanced">
                    <div className="avatar-ring-animated"></div>
                    <PersonCircle className="profile-avatar-advanced" />
                </div>
                
                <h2 className="profile-name-advanced">{name || "Arpit Singh Yadav"}</h2>
                <p className="profile-email-advanced">{currentUser?.email}</p>
                
                <Button variant="link" className="profile-edit-btn-advanced" onClick={onEditClick}>
                    <PencilFill size={14} /> Edit Profile
                </Button>
                
                <div className="profile-divider-advanced"></div>
                
                <div className="profile-net-worth-section">
                    <div className="profile-net-worth-label">
                        <Wallet2 className="me-2" /> Current Net Worth
                    </div>
                    <div className="profile-net-worth-amount">
                        {`₹${netWorth.toLocaleString('en-IN') || '0'}`}
                    </div>
                    <div className={`profile-status-badge status-${statusVariant}`}>
                        <StarFill className="me-2" /> {status}
                    </div>
                </div>

                <div className="profile-monthly-vitals">
                    <div className="monthly-vitals-item">
                        <span className="monthly-vitals-label">This Month's Income</span>
                        <span className="monthly-vitals-amount income">
                            <GraphUp size={14} /> {`₹${monthlyIncome.toLocaleString('en-IN')}`}
                        </span>
                    </div>
                    <div className="monthly-vitals-item">
                        <span className="monthly-vitals-label">This Month's Expense</span>
                        <span className="monthly-vitals-amount expense">
                            <GraphDown size={14} /> {`₹${monthlyExpense.toLocaleString('en-IN')}`}
                        </span>
                    </div>
                </div>

                <div className="profile-total-goal-progress">
                    <div className="goal-info">
                        <span className="goal-title">Total Goal Progress</span>
                        <span className="goal-amount">
                            {goalProgress.percentage.toFixed(0)}%
                        </span>
                    </div>
                    <ProgressBar className="total-goal-progress-bar">
                        <ProgressBar now={goalProgress.percentage} style={{ backgroundColor: 'var(--premium-glow)' }} />
                    </ProgressBar>
                    <div className="goal-amount-text">
                        {`₹${goalProgress.totalSaved.toLocaleString('en-IN')}`} / {`₹${goalProgress.totalTarget.toLocaleString('en-IN')}`}
                    </div>
                </div>
                
                {nextBill && (
                    <div className="profile-next-bill">
                        <div className="next-bill-icon">
                            <CalendarEvent />
                        </div>
                        <div className="next-bill-info">
                            <span>Next Bill Due (in {nextBill.daysRemaining} days)</span>
                            <strong>{nextBill.title} - {`₹${nextBill.amount.toLocaleString('en-IN')}`}</strong>
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
};

// --- 2. Financial Goals Card (Top-Right Panel) ---
const FinancialGoalsCard = ({ goals, loadingGoals, transactions, onAddGoalClick, onDeleteGoalClick }) => {
    const { totalSaved, totalTarget, goalProgress } = useMemo(() => {
        if (!goals || !transactions) return { totalSaved: 0, totalTarget: 0, goalProgress: [] };

        const savingsByGoal = {};
        transactions
            .filter(tx => tx.type === 'savings' && tx.goalId)
            .forEach(tx => {
                savingsByGoal[tx.goalId] = (savingsByGoal[tx.goalId] || 0) + tx.amount;
            });
        
        let saved = 0;
        let target = 0;

        const progress = goals.map(goal => {
            const currentAmount = savingsByGoal[goal.id] || 0;
            const targetAmount = goal.targetAmount;
            saved += currentAmount;
            target += targetAmount;
            const percentage = Math.min(100, Math.round((currentAmount / targetAmount) * 100));
            return {
                ...goal,
                currentAmount,
                percentage,
            };
        });

        return { totalSaved: saved, totalTarget: target, goalProgress: progress };

    }, [goals, transactions]);

    const doughnutOptions = {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '75%',
        plugins: { 
            legend: { display: false },
            tooltip: { enabled: false }
        }
    };

    return (
        <div className="app-card-advanced financial-goals-card">
            <div className="card-header-advanced">
                <h3 className="card-title-advanced"><GraphUp className="me-2" /> Financial Goals</h3>
                <span className="card-summary-text">
                    Saved: <strong>{`₹${totalSaved.toLocaleString('en-IN')}`}</strong> / 
                    Target: {`₹${totalTarget.toLocaleString('en-IN')}`}
                </span>
            </div>
            <div className="card-content-advanced">
                {loadingGoals ? (
                    <div className="text-center p-4"><Spinner size="sm" /></div>
                ) : goalProgress.length === 0 ? (
                    <div className="empty-state-advanced">
                        <PiggyBank size={30} />
                        <p>No savings goals added yet.</p>
                        <Button variant="primary" size="sm" onClick={onAddGoalClick}>
                            <PlusLg className="me-2" /> Add First Goal
                        </Button>
                    </div>
                ) : (
                    <div className="goals-grid-clarity">
                        {goalProgress.map(goal => {
                            const chartData = {
                                datasets: [{
                                    data: [goal.currentAmount, goal.targetAmount - goal.currentAmount > 0 ? goal.targetAmount - goal.currentAmount : 0],
                                    backgroundColor: ['#4f46e5', '#e5e7eb'],
                                    borderWidth: 0,
                                    borderRadius: 5,
                                }],
                            };
                            
                            return (
                                <div className="goal-pod-clarity" key={goal.id}>
                                    <div className="goal-chart-container">
                                        <Doughnut data={chartData} options={doughnutOptions} />
                                        <div className="goal-percentage-text">{goal.percentage}%</div>
                                    </div>
                                    <div className="goal-pod-info">
                                        <span className="goal-pod-title">
                                            <Bullseye size={14} className="me-2" />
                                            {goal.title}
                                        </span>
                                        <span className="goal-pod-amount">
                                            {`₹${goal.currentAmount.toLocaleString('en-IN')}`}
                                            <span className="text-secondary"> / {`₹${goal.targetAmount.toLocaleString('en-IN')}`}</span>
                                        </span>
                                    </div>
                                    <Button 
                                        variant="link" 
                                        className="goal-pod-delete-btn" 
                                        onClick={() => onDeleteGoalClick(goal.id)}
                                    >
                                        <Trash />
                                    </Button>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};


// --- 3. Management Hub Card ---
const ManagementHubCard = ({ onAddBillClick, onAddGoalClick, onExportDataClick, onDeleteBill, bills }) => {
    return (
        <div className="app-card-advanced management-hub-card">
            <div className="card-header-advanced">
                <h3 className="card-title-advanced"><ListTask className="me-2" /> Management Hub</h3>
            </div>
            <div className="card-content-advanced">
                
                <div className="management-actions-grid">
                    <button className="action-pod" onClick={onAddBillClick}>
                        <div className="action-pod-icon icon-bg-primary">
                            <CalendarPlus size={20} />
                        </div>
                        <div className="action-pod-info">
                            <strong>Add Recurring Bill</strong>
                            <span>Track your monthly payments</span>
                        </div>
                        <ArrowRight className="action-pod-arrow" />
                    </button>
                    
                    <button className="action-pod" onClick={onAddGoalClick}>
                        <div className="action-pod-icon icon-bg-success">
                            <PiggyBank size={20} />
                        </div>
                        <div className="action-pod-info">
                            <strong>Create Savings Goal</strong>
                            <span>Set a new target to save for</span>
                        </div>
                        <ArrowRight className="action-pod-arrow" />
                    </button>
                    
                    <button className="action-pod" onClick={onExportDataClick}>
                        <div className="action-pod-icon icon-bg-info">
                            <DatabaseDown size={20} />
                        </div>
                        <div className="action-pod-info">
                            <strong>Export PDF Report</strong>
                            <span>Download your transaction history</span>
                        </div>
                        <ArrowRight className="action-pod-arrow" />
                    </button>
                </div>
                
                <h5 className="mb-3 mt-4">Recurring Bills</h5>
                <div className="bills-list-container">
                    {bills.length === 0 ? (
                         <div className="empty-state-advanced small">
                            <ListTask size={30} />
                            <p>No recurring bills added yet.</p>
                        </div>
                    ) : (
                        <ListGroup variant="flush">
                            {bills.map(bill => (
                                <ListGroup.Item className="bill-list-item-operations" key={bill.id}>
                                    <div className="bill-icon-wrapper">
                                        <div className="bill-date-box">{bill.dueDate}</div>
                                    </div>
                                    <div className="bill-info-operations">
                                        <span className="bill-title">{bill.title}</span>
                                        <span className="bill-amount">{`₹${bill.amount.toLocaleString('en-IN')}`} / mo</span>
                                    </div>
                                    <Button 
                                        variant="link" 
                                        className="bill-delete-btn"
                                        onClick={() => onDeleteBill(bill.id)}
                                    >
                                        <Trash />
                                    </Button>
                                </ListGroup.Item>
                            ))}
                        </ListGroup>
                    )}
                </div>
            </div>
        </div>
    );
};

// --- 4. Security Hub Card (UPDATED) ---
const SecurityHubCard = ({ 
    currentUser, 
    onShowPassConfirm, 
    loadingPass, 
    onEnable2FA, 
    onSendVerifyEmail, 
    loadingVerify, 
    activities, 
    loadingActivities 
}) => {

    const securityScore = currentUser?.emailVerified ? 75 : 25;
    const securityStatus = currentUser?.emailVerified ? 'Good' : 'Needs Action';
    const securityStatusVariant = currentUser?.emailVerified ? 'good' : 'warning';
    
    const securityScoreData = {
        datasets: [{
            data: [securityScore, 100 - securityScore],
            backgroundColor: [currentUser?.emailVerified ? '#16a34a' : '#f59e0b', '#e5e7eb'],
            borderWidth: 0,
            borderRadius: 5,
        }],
    };
    const securityScoreOptions = {
        responsive: true,
        maintainAspectRatio: true,
        cutout: '80%',
        plugins: { legend: { display: false }, tooltip: { enabled: false } },
        animation: { animateRotate: true }
    };
    
    const formatTimeAgo = (timestamp) => {
        if (!timestamp) return '...';
        const date = timestamp.toDate();
        const seconds = Math.floor((new Date() - date) / 1000);
        let interval = seconds / 31536000;
        if (interval > 1) return Math.floor(interval) + "y ago";
        interval = seconds / 2592000;
        if (interval > 1) return Math.floor(interval) + "mo ago";
        interval = seconds / 86400;
        if (interval > 1) return Math.floor(interval) + "d ago";
        interval = seconds / 3600;
        if (interval > 1) return Math.floor(interval) + "h ago";
        interval = seconds / 60;
        if (interval > 1) return Math.floor(interval) + "m ago";
        return Math.floor(seconds) + "s ago";
    };

    const getDeviceIcon = (os) => {
        if (!os) return <Display />; 
        const lowerOs = os.toLowerCase();
        if (lowerOs.includes('windows') || lowerOs.includes('mac')) {
            return <Display />;
        }
        if (lowerOs.includes('ios') || lowerOs.includes('android')) {
            return <Phone />;
        }
        return <Display />; 
    };

    return (
        <div className="app-card-advanced security-hub-v3">
            <div className="card-header-advanced">
                <h3 className="card-title-advanced"><ShieldShaded className="me-2" /> Security Hub</h3>
            </div>
            <div className="card-content-advanced">
                <Row className="gy-4">
                    {/* --- Left Column: Score & Actions --- */}
                    <Col lg={7}>
                        {/* Security Score */}
                        <div className="security-score-section">
                            <div className="security-score-chart-container">
                                <Doughnut data={securityScoreData} options={securityScoreOptions} />
                                <div className="security-score-text">
                                    <h4 style={{ color: currentUser?.emailVerified ? 'var(--success)' : 'var(--warning)' }}>
                                        {securityScore}%
                                    </h4>
                                    <span>Secure</span>
                                </div>
                            </div>
                            <div className={`security-status-badge status-${securityStatusVariant}`}>
                                {currentUser?.emailVerified ? <CheckCircleFill /> : <ExclamationTriangleFill />}
                                Security Status: {securityStatus}
                            </div>
                        </div>
                        
                        {/* Security Actions */}
                        <div className="security-actions-section">
                        
                            {/* Conditional Card: Email Verify ya 2FA */}
                            {!currentUser?.emailVerified ? (
                                // Agar Email Verify Nahi Hai
                                <div className="security-action-card priority-high">
                                    <div className="security-action-icon"><EnvelopeCheckFill /></div>
                                    <div className="security-action-info">
                                        <strong>Verify Your Email Address</strong>
                                        <span>This is required to enable 2-Factor Authentication.</span>
                                    </div>
                                    <Button 
                                        variant="primary" 
                                        size="sm" 
                                        onClick={onSendVerifyEmail}
                                        disabled={loadingVerify}
                                    >
                                        {loadingVerify ? <Spinner size="sm" /> : 'Send Link'}
                                    </Button>
                                </div>
                            ) : (
                                // Agar Email Verify Hai
                                <div className="security-action-card priority-high">
                                    <div className="security-action-icon"><LockFill /></div>
                                    <div className="security-action-info">
                                        <strong>Enable 2-Factor Authentication</strong>
                                        <span>Add an extra layer of security (Recommended)</span>
                                    </div>
                                    <Button variant="primary" size="sm" onClick={onEnable2FA}>
                                        Enable
                                    </Button>
                                </div>
                            )}

                            {/* Password Card (Hamesha dikhega) */}
                            <div className="security-action-card priority-medium">
                                <div className="security-action-icon"><KeyFill /></div>
                                <div className="security-action-info">
                                    <strong>Change Password</strong>
                                    <span>Send a password reset link to your email.</span>
                                </div>
                                <Button 
                                    variant="outline-secondary" 
                                    size="sm" 
                                    onClick={onShowPassConfirm} 
                                    disabled={loadingPass}
                                >
                                    {loadingPass ? <Spinner size="sm" /> : 'Send Link'}
                                </Button>
                            </div>
                        </div>
                    </Col>
                    
                    {/* --- Right Column: Activity Log (LIVE DATA) --- */}
                    <Col lg={5}>
                        <div className="activity-log-section">
                            <h5 className="activity-log-title">Recent Login Activity</h5>
                            <ListGroup variant="flush" className="activity-log-list">
                                {loadingActivities ? (
                                    <div className="text-center p-3">
                                        <Spinner size="sm" />
                                    </div>
                                ) : activities.length === 0 ? (
                                    <ListGroup.Item className="activity-log-item">
                                        <div className="activity-log-info">
                                            <strong>No recent login activity found.</strong>
                                        </div>
                                    </ListGroup.Item>
                                ) : (
                                    activities.map(item => (
                                        <ListGroup.Item className="activity-log-item" key={item.id}>
                                            <div className="activity-log-icon">
                                                {getDeviceIcon(item.os)}
                                            </div>
                                            <div className="activity-log-info">
                                                <strong>{item.browser || 'Unknown Browser'} on {item.os || 'Unknown OS'}</strong>
                                                <span>{item.city}, {item.country}</span>
                                            </div>
                                            <span className="activity-log-time">{formatTimeAgo(item.timestamp)}</span>
                                        </ListGroup.Item>
                                    ))
                                )}
                            </ListGroup>
                        </div>
                    </Col>
                </Row>
            </div>
        </div>
    );
};


// --- Modals (Edit Profile, Add Goal, Add Bill) ---
const EditProfileModal = ({ show, handleClose, name, setName, handleSubmit, loading }) => (
    <Modal show={show} onHide={handleClose} centered>
        <Modal.Header closeButton>
            <Modal.Title>Edit Profile</Modal.Title>
        </Modal.Header>
        <Modal.Body>
            <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3" id="name">
                    <Form.Label>Display Name</Form.Label>
                    <Form.Control 
                        type="text" 
                        value={name} 
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g., Arpit Singh Yadav"
                        required
                    />
                </Form.Group>
                <Button disabled={loading} className="w-100" type="submit">
                    {loading ? 'Saving...' : 'Save Changes'}
                </Button>
            </Form>
        </Modal.Body>
    </Modal>
);

const AddGoalModal = ({ show, handleClose, goalTitle, setGoalTitle, goalAmount, setGoalAmount, handleSubmit, loading }) => (
     <Modal show={show} onHide={handleClose} centered>
        <Modal.Header closeButton>
            <Modal.Title>Add New Savings Goal</Modal.Title>
        </Modal.Header>
        <Modal.Body>
            <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                    <Form.Label>Goal Title</Form.Label>
                    <Form.Control type="text" placeholder="e.g., Vacation Fund" value={goalTitle} onChange={(e) => setGoalTitle(e.target.value)} required />
                </Form.Group>
                <Form.Group className="mb-3">
                    <Form.Label>Target Amount (₹)</Form.Label>
                    <Form.Control type="number" placeholder="50000" value={goalAmount} onChange={(e) => setGoalAmount(e.target.value)} required min="100"/>
                </Form.Group>
                <Button disabled={loading} type="submit" className="w-100">
                    {loading ? 'Adding...' : 'Add Goal'}
                </Button>
            </Form>
        </Modal.Body>
    </Modal>
);

const AddBillModal = ({ show, handleClose, billTitle, setBillTitle, billAmount, setBillAmount, billDate, setBillDate, handleSubmit, loading }) => (
    <Modal show={show} onHide={handleClose} centered>
        <Modal.Header closeButton>
            <Modal.Title>Add New Recurring Bill</Modal.Title>
        </Modal.Header>
        <Modal.Body>
             <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                    <Form.Label>Bill Title</Form.Label>
                    <Form.Control type="text" placeholder="e.g., Rent" value={billTitle} onChange={(e) => setBillTitle(e.target.value)} required />
                </Form.Group>
                <Row>
                    <Col xs={7}>
                         <Form.Group className="mb-3">
                            <Form.Label>Amount (₹)</Form.Label>
                            <Form.Control type="number" placeholder="499" value={billAmount} onChange={(e) => setBillAmount(e.target.value)} required min="1"/>
                        </Form.Group>
                    </Col>
                    <Col xs={5}>
                        <Form.Group className="mb-3">
                            <Form.Label>Due Date (1-31)</Form.Label>
                            <Form.Control type="number" min="1" max="31" placeholder="5" value={billDate} onChange={(e) => setBillDate(e.target.value)} required />
                        </Form.Group>
                    </Col>
                </Row>
                <Button disabled={loading} type="submit" className="w-100">
                    {loading ? 'Adding...' : 'Add Bill'}
                </Button>
            </Form>
        </Modal.Body>
    </Modal>
);

const DeleteConfirmModal = ({ show, handleClose, handleConfirm, title, body }) => (
    <Modal show={show} onHide={handleClose} centered>
        <Modal.Header closeButton>
            <Modal.Title>{title}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
            {body}
        </Modal.Body>
        <Modal.Footer>
            <Button variant="secondary" onClick={handleClose}>
                Cancel
            </Button>
            <Button variant="danger" onClick={handleConfirm}>
                Delete
            </Button>
        </Modal.Footer>
    </Modal>
);


// --- Main Profile Component ---
export default function Profile() {
  const { 
    currentUser, updateUserProfile, forgotPassword,
    setupRecaptcha, send2FAVerificationCode, verify2FACode,
    sendVerificationEmail 
  } = useAuth();

  const { docs: transactions, loading: loadingTransactions } = useFirestore('transactions');
  const { bills: recurringBills, loading: loadingBills } = useRecurringBills();
  const { goals: savingsGoals, loading: loadingGoals } = useSavingsGoals();
  const { activities, loadingActivities } = useLoginActivity();
  
  // Modal States
  const [showEditModal, setShowEditModal] = useState(false);
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [showBillModal, setShowBillModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false); 
  const [showGoalConfirm, setShowGoalConfirm] = useState(false);
  const [showBillConfirm, setShowBillConfirm] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);

  // Form States
  const [name, setName] = useState(currentUser?.displayName || '');
  const [goalTitle, setGoalTitle] = useState('');
  const [goalAmount, setGoalAmount] = useState('');
  const [billTitle, setBillTitle] = useState('');
  const [billAmount, setBillAmount] = useState('');
  const [billDate, setBillDate] = useState('1'); 
  
  // Loading & Error States
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loadingName, setLoadingName] = useState(false);
  const [loadingPass, setLoadingPass] = useState(false);
  const [loadingAddGoal, setLoadingAddGoal] = useState(false);
  const [loadingAddBill, setLoadingAddBill] = useState(false);

  // 2FA states
  const [show2FAModal, setShow2FAModal] = useState(false);
  const [uiStep, setUiStep] = useState(1);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [verificationId, setVerificationId] = useState(null);
  const [recaptchaVerifier, setRecaptchaVerifier] = useState(null);
  const [loading2FA, setLoading2FA] = useState(false);

  // Password Reset Modal state
  const [showPassConfirmModal, setShowPassConfirmModal] = useState(false);
  
  // Email verification loading state
  const [loadingVerify, setLoadingVerify] = useState(false);


  // Advanced Data Calculations
  const profileCardVitals = useMemo(() => {
    
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    let totalIncome = 0, totalExpense = 0;
    let monthlyIncome = 0, monthlyExpense = 0;
    
    transactions.forEach(tx => {
        const txDate = new Date(tx.date);
        const txMonth = txDate.getMonth();
        const txYear = txDate.getFullYear();

        if (tx.type === 'income') {
            totalIncome += tx.amount;
            if (txMonth === currentMonth && txYear === currentYear) {
                monthlyIncome += tx.amount;
            }
        }
        if (tx.type === 'expense') {
            totalExpense += tx.amount;
            if (txMonth === currentMonth && txYear === currentYear) {
                monthlyExpense += tx.amount;
            }
        }
    });
    
    const netWorth = totalIncome - totalExpense;
    let status = 'Net Positive';
    let statusVariant = 'success';
    if (netWorth < 0) {
        status = 'Net Negative';
        statusVariant = 'danger';
    } else if (totalExpense > 0 && (totalIncome - totalExpense) / totalIncome > 0.5) {
        status = 'High Saver';
        statusVariant = 'premium';
    } else if (totalExpense > 0 && (totalIncome - totalExpense) / totalIncome > 0.2) {
        status = 'Good Saver';
        statusVariant = 'success';
    }
    
    let totalSaved = 0, totalTarget = 0;
    const savingsByGoal = {};
    transactions
        .filter(tx => tx.type === 'savings' && tx.goalId)
        .forEach(tx => {
            savingsByGoal[tx.goalId] = (savingsByGoal[tx.goalId] || 0) + tx.amount;
        });

    savingsGoals.forEach(goal => {
        totalTarget += goal.targetAmount;
        totalSaved += (savingsByGoal[goal.id] || 0);
    });
    const totalPercentage = totalTarget > 0 ? (totalSaved / totalTarget) * 100 : 0;
    
    const todayDate = now.getDate();
    const nextBill = recurringBills
        .filter(bill => bill.dueDate >= todayDate) 
        .sort((a, b) => a.dueDate - b.dueDate)[0]; 
    
    let nextBillData = null;
    if (nextBill) {
        nextBillData = {
            ...nextBill,
            daysRemaining: nextBill.dueDate - todayDate
        };
    } else if (recurringBills.length > 0) {
        const firstBillOfNextMonth = recurringBills[0];
        const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
        nextBillData = {
            ...firstBillOfNextMonth,
            daysRemaining: (daysInMonth - todayDate) + firstBillOfNextMonth.dueDate
        };
    }

    return {
        netWorth, status, statusVariant, monthlyIncome, monthlyExpense,
        goalProgress: {
            totalSaved,
            totalTarget,
            percentage: totalPercentage
        },
        nextBill: nextBillData
    };
  }, [transactions, savingsGoals, recurringBills]);


  // --- Helper Functions (Actions) ---
  const handleNameSubmit = async (e) => { 
      e.preventDefault(); 
      if (name === currentUser.displayName || (name === '' && !currentUser.displayName)) { 
          setShowEditModal(false); 
          return; 
      } 
      try { 
          setError(''); setMessage(''); setLoadingName(true); 
          await updateUserProfile(name); 
          setMessage('Profile updated successfully!'); 
          setShowEditModal(false); 
      } catch (err) { 
          console.error('Failed to update name:', err); 
          setError('Failed to update profile. Please try again.'); 
      } 
      setLoadingName(false); 
  };
  
  async function handlePasswordReset() { 
      try { 
          setError(''); setMessage(''); setLoadingPass(true); 
          await forgotPassword(currentUser.email); 
          setMessage(`Password reset email sent to ${currentUser.email}.`); 
      } catch (err) { 
          console.error('Failed to reset password:', err); 
          setError('Failed to send password reset email.'); 
      } 
      setLoadingPass(false); 
      setShowPassConfirmModal(false); 
  }
    
  const handleAddBill = async (e) => { 
      e.preventDefault(); 
      if (!billTitle || !billAmount || !billDate) { return setError('Please fill all bill details.'); } 
      setLoadingAddBill(true); setError(''); setMessage(''); 
      try { 
          await addDoc(collection(db, 'recurring_bills'), { 
              title: billTitle, 
              amount: parseFloat(billAmount), 
              dueDate: parseInt(billDate), 
              userId: currentUser.uid, 
              createdAt: Timestamp.now(), 
          }); 
          setMessage('Recurring bill added successfully!'); 
          setBillTitle(''); setBillAmount(''); setBillDate('1');
          setShowBillModal(false);
      } catch (err) { 
          console.error(err); setError('Failed to add bill.'); 
      } 
      setLoadingAddBill(false); 
  };

  const promptDeleteBill = (id) => {
    setItemToDelete(id);
    setShowBillConfirm(true);
  };
  const confirmDeleteBill = async () => {
    if (!itemToDelete) return;
    const docRef = doc(db, 'recurring_bills', itemToDelete); 
    try { await deleteDoc(docRef); setMessage('Bill deleted.'); } 
    catch (err) { console.error(err); setError('Failed to delete bill.'); } 
    setItemToDelete(null);
    setShowBillConfirm(false);
  };
  
  const handleAddGoal = async (e) => { 
      e.preventDefault(); 
      if (!goalTitle || !goalAmount) { return setError('Please fill all goal details.'); } 
      setLoadingAddGoal(true); setError(''); setMessage(''); 
      try { 
          await addDoc(collection(db, 'savings_goals'), { 
              title: goalTitle, 
              targetAmount: parseFloat(goalAmount), 
              userId: currentUser.uid, 
              createdAt: Timestamp.now(), 
          }); 
          setMessage('Savings goal added successfully!'); 
          setGoalTitle(''); setGoalAmount(''); 
          setShowGoalModal(false);
      } catch (err) { 
          console.error(err); setError('Failed to add goal.'); 
      } 
      setLoadingAddGoal(false); 
  };

  const promptDeleteGoal = (id) => {
    setItemToDelete(id);
    setShowGoalConfirm(true);
  };
  const confirmDeleteGoal = async () => {
    if (!itemToDelete) return;
    const docRef = doc(db, 'savings_goals', itemToDelete); 
    try { await deleteDoc(docRef); setMessage('Goal deleted.'); } 
    catch (err) { console.error(err); setError('Failed to delete goal.'); } 
    setItemToDelete(null);
    setShowGoalConfirm(false);
  };
  
  // --- 2FA Functions ---
  const handleEnable2FA = async () => {
    if (!currentUser.emailVerified) {
        setError("Please verify your email address before enabling 2FA.");
        return;
    }
    setError('');
    setMessage('');
    try {
      if (!recaptchaVerifier) {
        const verifier = await setupRecaptcha('recaptcha-container-id');
        setRecaptchaVerifier(verifier);
      }
      setUiStep(1);
      setPhoneNumber('');
      setOtp('');
      setVerificationId(null);
      setShow2FAModal(true);
    } catch (err) {
      console.error("reCAPTCHA setup failed:", err);
      setError("Failed to initialize 2FA. Please refresh and try again.");
    }
  };

  // --- (FIX 2) "auth/requires-recent-login" error ko pakdein ---
  const handleSendOtp = async (e) => {
    e.preventDefault();
    setLoading2FA(true);
    setError('');
    setMessage('');
    try {
      const fullPhoneNumber = "+91" + phoneNumber; 
      const verId = await send2FAVerificationCode(recaptchaVerifier, fullPhoneNumber);
      setVerificationId(verId);
      setUiStep(2); 
      setMessage('OTP sent to ' + fullPhoneNumber);
    } catch (err) {
      console.error("Error sending OTP:", err.code);
      if (err.code === 'auth/requires-recent-login') {
        setError('Your login session is too old. Please log out and log back in to enable 2FA.');
      } else {
        setError('Failed to send OTP. Please check the number and try again.');
      }
    }
    setLoading2FA(false);
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setLoading2FA(true);
    setError('');
    setMessage('');
    if (!verificationId || !otp) {
      setError("Invalid request. Please start over.");
      setLoading2FA(false);
      return;
    }
    try {
      await verify2FACode(verificationId, otp);
      setMessage('Success! 2-Factor Authentication is now enabled.');
      setShow2FAModal(false);
    } catch (err) {
      console.error(err);
      setError('Failed to verify OTP. The code may be incorrect or expired.');
    }
    setLoading2FA(false);
  };

  // --- Email verification function ---
  const handleSendVerificationEmail = async () => {
    setLoadingVerify(true);
    setError('');
    setMessage('');
    try {
        await sendVerificationEmail();
        setMessage("Verification email sent! Please check your inbox (and spam folder).");
    } catch (err) {
        console.error("Error sending verification email: ", err);
        setError("Failed to send verification email. Please try again later.");
    }
    setLoadingVerify(false);
  };


  return (
    <Container fluid className="profile-page-container">
      
      {/* Invisible reCAPTCHA container */}
      <div id="recaptcha-container-id" style={{ position: 'absolute', top: '-100px', left: 0 }}></div>

      <h1 className="page-title mb-4">Command Center</h1>
      
      {error && <Alert variant="danger" onClose={() => setError('')} dismissible>{error}</Alert>}
      {message && <Alert variant="success" onClose={() => setMessage('')} dismissible>{message}</Alert>}
      
      <Row className="gy-4">
        
        {/* --- Panel 1: Profile (Left) --- */}
        <Col lg={4}>
            <ExecutiveProfileCard 
                currentUser={currentUser}
                name={name}
                onEditClick={() => setShowEditModal(true)}
                vitals={profileCardVitals} 
            />
        </Col>

        {/* --- Panel 2 & 3: Goals & Operations (Right) --- */}
        <Col lg={8}>
            <Row className="gy-4">
              {/* Panel 2: Financial Goals */}
              <Col xs={12}>
                  <FinancialGoalsCard 
                      goals={savingsGoals}
                      loadingGoals={loadingGoals}
                      transactions={transactions}
                      onAddGoalClick={() => setShowGoalModal(true)}
                      onDeleteGoalClick={promptDeleteGoal} 
                  />
              </Col>
              
              {/* Panel 3: Management Hub */}
              <Col xs={12}>
                  <ManagementHubCard 
                      bills={recurringBills}
                      onAddBillClick={() => setShowBillModal(true)}
                      onAddGoalClick={() => setShowGoalModal(true)} 
                      onDeleteBill={promptDeleteBill} 
                      onExportDataClick={() => setShowExportModal(true)}
                  />
              </Col>
              
              {/* Panel 4: Security Hub */}
              <Col xs={12}>
                  <SecurityHubCard
                      currentUser={currentUser} 
                      onShowPassConfirm={() => setShowPassConfirmModal(true)}
                      loadingPass={loadingPass}
                      onEnable2FA={handleEnable2FA}
                      onSendVerifyEmail={handleSendVerificationEmail} 
                      loadingVerify={loadingVerify} 
                      activities={activities}
                      loadingActivities={loadingActivities}
                  />
              </Col>
            </Row>
        </Col>
      </Row>

      {/* --- Modals --- */}
      <EditProfileModal 
        show={showEditModal}
        handleClose={() => setShowEditModal(false)}
        name={name}
        setName={setName}
        handleSubmit={handleNameSubmit}
        loading={loadingName}
      />
      
      <AddGoalModal
        show={showGoalModal}
        handleClose={() => setShowGoalModal(false)}
        goalTitle={goalTitle}
        setGoalTitle={setGoalTitle}
        goalAmount={goalAmount}
        setGoalAmount={setGoalAmount}
        handleSubmit={handleAddGoal}
        loading={loadingAddGoal}
      />

      <AddBillModal
        show={showBillModal}
        handleClose={() => setShowBillModal(false)}
        billTitle={billTitle}
        setBillTitle={setBillTitle}
        billAmount={billAmount}
        setBillAmount={setBillAmount}
        billDate={billDate}
        setBillDate={setBillDate}
        handleSubmit={handleAddBill}
        loading={loadingAddBill}
      />
      
      <ExportReportModal
        show={showExportModal}
        handleClose={() => setShowExportModal(false)}
        transactions={transactions}
        user={currentUser}
      />
      
      <DeleteConfirmModal 
        show={showGoalConfirm}
        handleClose={() => setShowGoalConfirm(false)}
        handleConfirm={confirmDeleteGoal}
        title="Delete Savings Goal"
        body="Are you sure you want to delete this savings goal? This action cannot be undone."
      />
      
      <DeleteConfirmModal 
        show={showBillConfirm}
        handleClose={() => setShowBillConfirm(false)}
        handleConfirm={confirmDeleteBill}
        title="Delete Recurring Bill"
        body="Are you sure you want to delete this recurring bill? This action cannot be undone."
      />

      {/* 2FA Modal */}
      <Modal show={show2FAModal} onHide={() => setShow2FAModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Enable 2-Factor Authentication</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {error && <Alert variant="danger" onClose={() => setError('')} dismissible>{error}</Alert>}
          {message && <Alert variant="info" onClose={() => setMessage('')} dismissible>{message}</Alert>}
          {uiStep === 1 && (
            <Form onSubmit={handleSendOtp}>
              <p className="text-muted">Enter your phone number to receive a verification code.</p>
              <Form.Group>
                <InputGroup className="mb-3">
                  <InputGroup.Text id="basic-addon1">+91</InputGroup.Text>
                  <Form.Control
                    type="tel"
                    placeholder="9876543210"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    required
                  />
                </InputGroup>
              </Form.Group>
              <Button type="submit" className="w-100" disabled={loading2FA}>
                {loading2FA ? <Spinner size="sm" /> : 'Send Code'}
              </Button>
            </Form>
          )}
          {uiStep === 2 && (
            <Form onSubmit={handleVerifyOtp}>
              <Form.Group className="mb-3">
                <Form.Label>Verification Code</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Enter 6-digit OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  required
                />
              </Form.Group>
              <Button type="submit" className="w-100" disabled={loading2FA}>
                {loading2FA ? <Spinner size="sm" /> : 'Verify & Enable'}
              </Button>
              <Button 
                variant="link" 
                className="w-100 mt-2" 
                onClick={() => setUiStep(1)}
                disabled={loading2FA}
              >
                Back to phone number
              </Button>
            </Form>
          )}
        </Modal.Body>
      </Modal>

      {/* Password Reset Confirmation Modal */}
      <Modal show={showPassConfirmModal} onHide={() => setShowPassConfirmModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Password Reset</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Are you sure you want to send a password reset link to 
          <strong className="d-block mt-2">{currentUser?.email}</strong>?
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowPassConfirmModal(false)} disabled={loadingPass}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handlePasswordReset} disabled={loadingPass}>
            {loadingPass ? <Spinner as="span" animation="border" size="sm" /> : 'Yes, Send Link'}
          </Button>
        </Modal.Footer>
      </Modal>

    </Container>
  );
}