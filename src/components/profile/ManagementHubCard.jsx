// src/components/profile/ManagementHubCard.jsx
// (UPDATED for better mobile responsive design)

import React from 'react';
// Import Row and Col
import { ListGroup, Button, Spinner, Row, Col } from 'react-bootstrap';
import { PlusLg, PiggyBank, FileEarmarkPdfFill, Trash, ListTask } from 'react-bootstrap-icons';

// Helper to format currency
const formatCurrency = (amount) => `₹${amount.toLocaleString('en-IN')}`;

export default function ManagementHubCard({ 
  bills, 
  loadingBills, 
  onAddBillClick, 
  onAddGoalClick, 
  onExportDataClick, 
  onDeleteBill 
}) {

  return (
    <div className="app-card-advanced management-hub-card">
      <div className="card-header-advanced">
        <h3 className="card-title-advanced"><ListTask className="me-2" /> Management Hub</h3>
      </div>
      <div className="card-content-advanced">
        
        {/* ===--- (YAHAN BADLAV KIYA GAYA HAI) ---=== */}
        {/* Pehle yeh xs={6}, xs={6}, aur xs={12} tha.
          Ab yeh teeno buttons ke liye xs={4} hai, taaki yeh mobile
          par bhi ek 3-column grid mein clean dikhe.
        */}
        <Row className="g-3 mb-3">
          <Col xs={4}>
            <Button variant="link" className="op-center-button" onClick={onAddBillClick}>
              <div className="op-icon icon-bg-primary"><PlusLg /></div>
              <span>Add Bill</span>
            </Button>
          </Col>
          <Col xs={4}>
            <Button variant="link" className="op-center-button" onClick={onAddGoalClick}>
              <div className="op-icon icon-bg-success"><PiggyBank /></div>
              <span>Add Goal</span>
            </Button>
          </Col>
          <Col xs={4}>
            <Button variant="link" className="op-center-button" onClick={onExportDataClick}>
              <div className="op-icon icon-bg-info"><FileEarmarkPdfFill /></div>
              <span>Export PDF</span>
            </Button>
          </Col>
        </Row>
        {/* ===--- (END OF CHANGE) ---=== */}

        
        {/* Recurring Bills List */}
        <h5 className="mb-3 mt-4" style={{color: 'var(--text-dark)', fontWeight: 600}}>
          Recurring Bills
        </h5>

        <div className="bills-list-container">
          {loadingBills ? (
            <div className="text-center p-4"><Spinner size="sm" /></div>
          ) : bills.length === 0 ? (
             <div className="empty-state-advanced small">
                <ListTask size={30} />
                <p>No recurring bills added yet.</p>
            </div>
          ) : (
            <ListGroup variant="flush">
              {bills.map(bill => (
                <ListGroup.Item className="bill-list-item-operations" key={bill.id}>
                  <div className="bill-date-box">{bill.dueDate}</div>
                  <div className="bill-info-operations">
                    <span className="bill-title">{bill.title}</span>
                    <span className="bill-amount">{formatCurrency(bill.amount)} / mo</span>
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
}