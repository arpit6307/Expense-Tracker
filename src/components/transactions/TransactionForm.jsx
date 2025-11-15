// src/components/transactions/TransactionForm.jsx - (NAYA ADVANCED REDESIGN - Time Added)

import React, { useState, useEffect } from 'react';
import { Modal, Form, Button, Alert, Row, Col, InputGroup } from 'react-bootstrap';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../firebase/config';
import { collection, addDoc, updateDoc, doc, Timestamp } from 'firebase/firestore';
import useSavingsGoals from '../../hooks/useSavingsGoals'; 
import { 
    ArrowDownLeft, ArrowUpRight, PiggyBank, CupStraw, FastForward, Film, 
    FuelPump, GraphUp, Basket, TaxiFront
} from 'react-bootstrap-icons';

// --- (NAYA) Advanced Feature: Smart Suggestions ---
const smartSuggestions = [
    { name: "Coffee", title: "Coffee", category: "Food", type: "expense", icon: <CupStraw /> },
    { name: "Lunch", title: "Lunch", category: "Food", type: "expense", icon: <FastForward /> },
    { name: "Groceries", title: "Groceries", category: "Food", type: "expense", icon: <Basket /> },
    { name: "Uber/Ola", title: "Cab Ride", category: "Transport", type: "expense", icon: <TaxiFront /> },
    { name: "Petrol", title: "Petrol", category: "Transport", type: "expense", icon: <FuelPump /> },
    { name: "Movie", title: "Movie", category: "Entertainment", type: "expense", icon: <Film /> },
    { name: "Salary", title: "Salary", category: "Salary", type: "income", icon: <GraphUp /> },
];

// --- (NAYA) Sub-Component: Transaction Type Toggle ---
const TransactionTypeToggle = ({ selectedType, onSelectType }) => {
    return (
        <div className="tx-type-toggle">
            <Button 
                variant="link" 
                className={`tx-type-btn type-expense ${selectedType === 'expense' ? 'active' : ''}`}
                onClick={() => onSelectType('expense')}
            >
                <ArrowDownLeft size={18} /> Expense
            </Button>
            <Button 
                variant="link" 
                className={`tx-type-btn type-income ${selectedType === 'income' ? 'active' : ''}`}
                onClick={() => onSelectType('income')}
            >
                <ArrowUpRight size={18} /> Income
            </Button>
            <Button 
                variant="link" 
                className={`tx-type-btn type-savings ${selectedType === 'savings' ? 'active' : ''}`}
                onClick={() => onSelectType('savings')}
            >
                <PiggyBank size={18} /> Savings
            </Button>
        </div>
    );
};

// --- (NAYA) Sub-Component: Smart Suggestions ---
const SmartSuggestions = ({ onSuggestionClick }) => (
    <div className="smart-suggestions-container">
        <span className="smart-suggestion-label">Suggestions:</span>
        <div className="suggestions-list">
            {smartSuggestions.map(s => (
                <Button 
                    key={s.name} 
                    variant="light" 
                    className="smart-suggestion-btn" 
                    onClick={() => onSuggestionClick(s)}
                >
                    {s.icon} {s.name}
                </Button>
            ))}
        </div>
    </div>
);


export default function TransactionForm({ show, handleClose, transactionToEdit, defaultType }) {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('expense'); // Default type
  const [category, setCategory] = useState('Food');
  
  // --- (NAYA) Date aur Time ko alag state mein rakhein ---
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState(new Date().toTimeString().split(' ')[0].substring(0, 5));
  // --------------------------------------------------
  
  const [goalId, setGoalId] = useState(''); 
  const { goals: savingsGoals } = useSavingsGoals(); 
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { currentUser } = useAuth();

  const isEditMode = !!transactionToEdit; 
  const categories = ['Food', 'Transport', 'Salary', 'Entertainment', 'Rent', 'Utilities', 'Savings', 'Other'];

  // Form ko reset ya populate karein
  useEffect(() => {
    if (show) {
      if (isEditMode) {
        // --- (NAYA) Edit Mode (Date/Time ko alag karein) ---
        const txDate = new Date(transactionToEdit.date); // Full ISO string se Date object banayein
        setTitle(transactionToEdit.title);
        setAmount(transactionToEdit.amount);
        setType(transactionToEdit.type);
        setCategory(transactionToEdit.category);
        setDate(txDate.toISOString().split('T')[0]); // "YYYY-MM-DD"
        setTime(txDate.toTimeString().split(' ')[0].substring(0, 5)); // "HH:MM"
        setGoalId(transactionToEdit.goalId || '');
      } else {
        // --- (NAYA) Add Mode (Date/Time ko alag karein) ---
        const now = new Date();
        setTitle('');
        setAmount('');
        setType(defaultType); 
        setCategory(defaultType === 'income' ? 'Salary' : 'Food'); 
        setDate(now.toISOString().split('T')[0]);
        setTime(now.toTimeString().split(' ')[0].substring(0, 5)); // Current time
        setGoalId(''); 
      }
      setError(''); 
    }
  }, [show, transactionToEdit, isEditMode, defaultType]); 

  // --- (NAYA) Advanced Feature: Handle Smart Suggestion Click ---
  const handleSuggestionClick = (suggestion) => {
    setTitle(suggestion.title);
    setCategory(suggestion.category);
    setType(suggestion.type);
  };
  
  // --- (NAYA) Advanced Feature: Quick Date Setters ---
  const setQuickDate = (daysAgo) => {
    const newDate = new Date();
    newDate.setDate(newDate.getDate() - daysAgo);
    setDate(newDate.toISOString().split('T')[0]);
    // Agar aaj hai, toh current time set karein
    if (daysAgo === 0) {
        setTime(new Date().toTimeString().split(' ')[0].substring(0, 5));
    }
  };

  // Submit Logic
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !amount || !date || !time) {
      return setError('Please fill in all fields.');
    }
    if (type === 'savings' && !goalId) {
      return setError('Please select a savings goal.');
    }

    setLoading(true);
    setError('');
    
    // --- (NAYA) Date aur Time ko combine karke ISO String banayein ---
    const fullDate = new Date(`${date}T${time}`).toISOString();
    // ---------------------------------------------------------
    
    const transactionData = {
      title: title,
      amount: parseFloat(amount),
      type: type,
      category: (type === 'savings') ? 'Savings' : (type === 'income' ? (category === 'Food' ? 'Salary' : category) : category),
      date: fullDate, // (NAYA) Full ISO string save karein
      userId: currentUser.uid 
    };
    
    if (type === 'savings') {
      transactionData.goalId = goalId;
    }

    try {
      if (isEditMode) {
        const docRef = doc(db, 'transactions', transactionToEdit.id);
        await updateDoc(docRef, transactionData);
      } else {
        await addDoc(collection(db, 'transactions'), {
          ...transactionData,
          createdAt: Timestamp.now(), 
        });
      }
      handleClose(); 
    } catch (err) {
      console.error("Error submitting document: ", err);
      setError('Failed to save transaction.');
    }
    setLoading(false);
  };

  // Handle type change (Savings)
  const handleTypeChange = (newType) => {
    setType(newType);
    if (newType !== 'savings') {
      setGoalId('');
    }
    if (newType === 'savings') {
      setCategory('Savings');
    }
    if (newType === 'income') {
        setCategory('Salary');
    }
    if (newType === 'expense') {
        setCategory('Food');
    }
  };
  
  // (NAYA) Dynamic submit button variant
  const submitVariant = type === 'expense' ? 'danger' : (type === 'income' ? 'success' : 'info');
  const submitText = isEditMode ? 'Save Changes' : 
    (type === 'expense' ? 'Add Expense' : (type === 'income' ? 'Add Income' : 'Add Savings'));


  return (
    // (NAYA) Dynamic modal class
    <Modal show={show} onHide={handleClose} centered className={`tx-modal tx-modal-${type}`}>
      <Modal.Header closeButton>
        <Modal.Title>{isEditMode ? 'Edit Transaction' : 'Add New Transaction'}</Modal.Title>
      </Modal.Header>
      
      <Modal.Body>
        {error && <Alert variant="danger">{error}</Alert>}
        
        {/* (NAYA) Advanced Type Selector */}
        {!isEditMode && (
             <TransactionTypeToggle selectedType={type} onSelectType={handleTypeChange} />
        )}
        
        <Form onSubmit={handleSubmit} className="mt-3">
          
          {/* (NAYA) Prominent Amount Input */}
          <Form.Group className="mb-3 amount-input-wrapper" id="amount">
            <Form.Label>Amount</Form.Label>
            <InputGroup>
                <InputGroup.Text className={`amount-prefix-${type}`}>₹</InputGroup.Text>
                <Form.Control 
                    type="number" 
                    className="amount-input"
                    value={amount} 
                    onChange={(e) => setAmount(e.target.value)} 
                    placeholder="0.00"
                    required 
                    min="0.01" 
                    step="0.01" 
                />
            </InputGroup>
          </Form.Group>

          <Form.Group className="mb-3" id="title">
            <Form.Label>Title</Form.Label>
            <Form.Control type="text" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </Form.Group>
          
          {/* (NAYA) Smart Suggestions (Sirf Add Mode mein) */}
          {!isEditMode && type === 'expense' && (
              <Form.Group className="mb-3">
                 <SmartSuggestions onSuggestionClick={handleSuggestionClick} />
              </Form.Group>
          )}
          
          <Row>
            {/* (NAYA) Conditional Category / Goal */}
            <Col xs={12}>
                {type === 'savings' ? (
                    <Form.Group className="mb-3" id="goal">
                    <Form.Label>Savings Goal</Form.Label>
                    <Form.Select value={goalId} onChange={(e) => setGoalId(e.target.value)} required>
                        <option value="">-- Select a Goal --</option>
                        {savingsGoals.map(g => <option key={g.id} value={g.id}>{g.title}</option>)}
                    </Form.Select>
                    </Form.Group>
                ) : (
                    <Form.Group className="mb-3" id="category">
                    <Form.Label>Category</Form.Label>
                    <Form.Select value={category} onChange={(e) => setCategory(e.target.value)} disabled={type === 'savings'}>
                        {categories.filter(c => c !== 'Savings').map(c => <option key={c} value={c}>{c}</option>)}
                    </Form.Select>
                    </Form.Group>
                )}
            </Col>
          </Row>

          {/* --- (NAYA) Date aur Time Inputs --- */}
          <Row>
            <Col xs={7}>
                <Form.Group className="mb-3" id="date">
                    <Form.Label>Date</Form.Label>
                    <Form.Control type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
                </Form.Group>
            </Col>
            <Col xs={5}>
                <Form.Group className="mb-3" id="time">
                    <Form.Label>Time</Form.Label>
                    <Form.Control type="time" value={time} onChange={(e) => setTime(e.target.value)} required />
                </Form.Group>
            </Col>
          </Row>
          {/* --- (END) --- */}
          
          {/* (NAYA) Quick Date Buttons */}
          <Form.Group className="d-flex gap-2">
             <Button variant="light" className="date-quick-btn" onClick={() => setQuickDate(0)}>Today</Button>
             <Button variant="light" className="date-quick-btn" onClick={() => setQuickDate(1)}>Yesterday</Button>
          </Form.Group>

          <Button disabled={loading} className="w-100 mt-4" variant={submitVariant} type="submit">
            {loading ? 'Saving...' : submitText}
          </Button>
        </Form>
      </Modal.Body>
    </Modal>
  );
}