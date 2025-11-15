// src/components/transactions/TransactionList.jsx - (FIXED)

import React, { useState } from 'react';
import { Button, Spinner, Alert, Modal, OverlayTrigger, Tooltip } from 'react-bootstrap';
import { db } from '../../firebase/config';
import { doc, deleteDoc } from 'firebase/firestore';
import { Pencil, Trash, CalendarEvent } from 'react-bootstrap-icons'; 
import Skeleton from 'react-loading-skeleton'; 

// --- NAYA: Skeleton Component (List Item jaisa dikhega) ---
const TransactionSkeleton = () => (
  <li className="tx-item skeleton-item">
    <div className="tx-info">
      <span className="tx-title"><Skeleton width={150} /></span>
      <span className="tx-details"><Skeleton width={100} /></span>
    </div>
    <div className="tx-actions">
      <span className="tx-amount"><Skeleton width={80} /></span>
      <Skeleton circle width={35} height={35} />
      <Skeleton circle width={35} height={35} />
    </div>
  </li>
);
// --------------------------------------------------------

export default function TransactionList({ transactions, loading, handleShowEditForm }) {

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

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(amount);
  };

  const renderContent = () => {
    if (loading) {
      return (
        <ul className="transaction-list">
          <TransactionSkeleton />
          <TransactionSkeleton />
          <TransactionSkeleton />
          <TransactionSkeleton />
        </ul>
      );
    }

    if (transactions.length === 0) {
      return (
        <div className="empty-state">
          <CalendarEvent size={40} className="text-muted" />
          <p className="mt-2 text-muted">No transactions found.</p>
          <p className="small text-muted">Click "Add Income" or "Add Expense" to get started.</p>
        </div>
      );
    }

    return (
      <ul className="transaction-list">
        {transactions.map((tx) => (
          <li key={tx.id} className="tx-item">
            <div className="tx-info">
              <span className="tx-title">{tx.title}</span>
              <span className="tx-details">
                {/* --- (NAYA) Time bhi dikhayein --- */}
                {new Date(tx.date).toLocaleString('en-GB', { 
                    day: 'numeric', 
                    month: 'short', 
                    hour: '2-digit', 
                    minute: '2-digit',
                    hour12: true
                })} - {tx.category}
              </span>
            </div>
            
            <div className="tx-actions">
              <span 
                className={`tx-amount ${tx.type === 'expense' ? 'expense' : (tx.type === 'income' ? 'income' : 'savings')}`}
              >
                {tx.type === 'expense' ? '-' : '+'}{formatCurrency(tx.amount)}
              </span>
              
              <OverlayTrigger
                placement="top"
                overlay={<Tooltip id={`tooltip-edit-${tx.id}`}>Edit Transaction</Tooltip>}
              >
                <Button 
                  variant="outline-primary" 
                  size="sm"
                  className="tx-btn-adv"
                  onClick={() => handleShowEditForm(tx)}
                >
                  <Pencil />
                </Button>
              </OverlayTrigger>
              
              <OverlayTrigger
                placement="top"
                overlay={<Tooltip id={`tooltip-delete-${tx.id}`}>Delete Transaction</Tooltip>}
              >
                <Button 
                  variant="outline-danger" 
                  size="sm"
                  className="tx-btn-adv"
                  onClick={() => handleShowConfirm(tx.id)}
                >
                  <Trash />
                </Button>
              </OverlayTrigger>
            </div>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <>
      <div className="app-card">
        <div className="card-header">
          <h3 className="card-title">Recent Transactions</h3>
        </div>
        <div className="card-content p-0">
          {renderContent()}
        </div>
      </div>

      {/* Delete Confirmation Modal (Isme koi change nahi) */}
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