// src/components/profile/SecurityHubCard.jsx
// (UPDATED with new "Account Security" advanced design)

import React from 'react';
import { Button, Spinner, Row, Col, Badge } from 'react-bootstrap';
import { 
  ShieldShaded, 
  KeyFill, 
  LockFill, 
  ClockHistory, 
  EnvelopeAtFill 
} from 'react-bootstrap-icons';

export default function SecurityHubCard({ onResetPassword, loadingPass, currentUser }) {
  
  return (
    <div className="app-card-advanced security-hub-card">
      <div className="card-header-advanced">
        <h3 className="card-title-advanced"><ShieldShaded className="me-2" /> Account Security</h3>
      </div>
      <div className="card-content-advanced">
        
        {/* --- (NEW) ADVANCED SECURITY PODS --- */}
        <Row className="g-3 security-grid">

          {/* Pod 1: Email Address */}
          <Col xs={12}>
            <div className="security-action-card">
              <div className="security-icon icon-bg-primary">
                <EnvelopeAtFill />
              </div>
              <div className="security-content">
                <span className="security-title">Email Address</span>
                <span className="security-desc">{currentUser?.email}</span>
              </div>
              {/* No action button needed, just for info */}
            </div>
          </Col>

          {/* Pod 2: Change Password */}
          <Col xs={12}>
            <div className="security-action-card">
              <div className="security-icon icon-bg-warning">
                <KeyFill />
              </div>
              <div className="security-content">
                <span className="security-title">Change Password</span>
                <span className="security-desc">Send a password reset link to your email.</span>
              </div>
              <Button 
                variant="outline-secondary" 
                size="sm" 
                className="ms-auto"
                onClick={onResetPassword} 
                disabled={loadingPass}
              >
                {loadingPass ? <Spinner size="sm" /> : 'Send Link'}
              </Button>
            </div>
          </Col>

          {/* Pod 3: 2-Factor Auth */}
          <Col xs={12} md={6}>
            <div className="security-action-card is-disabled">
              <div className="security-icon">
                <LockFill />
              </div>
              <div className="security-content">
                <span className="security-title">Two-Factor Auth</span>
                <span className="security-desc">Add an extra layer of security.</span>
              </div>
              <Badge bg="secondary" className="ms-auto">Coming Soon</Badge>
            </div>
          </Col>
          
          {/* Pod 4: Login History */}
          <Col xs={12} md={6}>
            <div className="security-action-card is-disabled">
              <div className="security-icon">
                <ClockHistory />
              </div>
              <div className="security-content">
                <span className="security-title">Login History</span>
                <span className="security-desc">View recent login locations.</span>
              </div>
              <Badge bg="secondary" className="ms-auto">Coming Soon</Badge>
            </div>
          </Col>

        </Row>
        {/* --- (END OF NEW DESIGN) --- */}

      </div>
    </div>
  );
}