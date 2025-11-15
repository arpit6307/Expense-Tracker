// src/pages/Login.jsx - (ADVANCED "AUTH MODULE" REDESIGN + FOOTER)

import React, { useState } from 'react';
import { Form, Button, Alert, InputGroup, Spinner } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { 
  BootstrapFill, 
  EnvelopeFill, 
  LockFill, 
  ArrowRight, 
  ArrowLeft,
  EyeFill,
  EyeSlashFill
} from 'react-bootstrap-icons';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Naye States
  const [step, setStep] = useState('email'); // 'email' ya 'password'
  const [emailName, setEmailName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  // Step 1: Email submit karna
  const handleEmailSubmit = (e) => {
    e.preventDefault();
    setFormError('');
    
    // Basic email validation
    if (!email || !email.includes('@')) {
      return setFormError('Please enter a valid email address.');
    }
    
    // Email se naam nikaalein (jaise arpit.singh@... se "Arpit")
    let name = email.split('@')[0];
    name = name.split('.')[0]; // agar arpit.singh hai toh 'arpit'
    name = name.charAt(0).toUpperCase() + name.slice(1); // 'Arpit'
    
    setEmailName(name);
    setStep('password'); // Agle step par jaayein
  };
  
  // Step 2: Final Login submit karna
  async function handleSubmit(e) {
    e.preventDefault();
    setFormError(''); // Puraana error clear karein
    
    if (!password) {
      return setFormError('Please enter your password.');
    }

    try {
      setError('');
      setLoading(true);
      await login(email, password);
      navigate('/dashboard'); // (UPDATE) /dashboard par redirect karein
    } catch (err) {
      console.error('Failed to log in:', err);
      // Firebase se mila error dikhayein
      setError('Failed to log in. Please check your email and password.');
      setStep('email'); // Error par email step par waapas
    }
    setLoading(false);
  }

  return (
    <div className="auth-container-v3">
      {/* Background Aurora Effect */}
      <div className="auth-aurora">
        <div className="auth-aurora-item"></div>
        <div className="auth-aurora-item"></div>
        <div className="auth-aurora-item"></div>
        <div className="auth-aurora-item"></div>
      </div>

      {/* (NAYA) Main content wrapper (yeh module ko center karega) */}
      <div className="auth-main-content">
        <div className="auth-module">
          <div className="auth-header">
            <BootstrapFill size={28} />
            <h1 className="auth-brand-title">Expense Tracker</h1>
          </div>
          
          {error && <Alert variant="danger" className="w-100">{error}</Alert>}

          <div className="auth-form-container">
            
            {/* ----- STEP 1: EMAIL SLIDE ----- */}
            <div className={`auth-step ${step === 'email' ? 'active' : 'inactive-left'}`}>
              <Form onSubmit={handleEmailSubmit}>
                <h2 className="auth-title-v3">Sign in to your account</h2>
                <p className="auth-subtitle-v3">Enter your email to continue.</p>
                
                {formError && <p className="auth-form-error">{formError}</p>}
                
                <Form.Group id="email" className="mb-3">
                  <InputGroup className="auth-input-group-v3">
                    <InputGroup.Text><EnvelopeFill /></InputGroup.Text>
                    <Form.Control 
                      type="email" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)} 
                      placeholder="name@company.com"
                      autoComplete="email"
                    />
                  </InputGroup>
                </Form.Group>
                
                <Button className="w-100 auth-button-v3" type="submit">
                  Continue <ArrowRight />
                </Button>
              </Form>
            </div>
            
            {/* ----- STEP 2: PASSWORD SLIDE ----- */}
            <div className={`auth-step ${step === 'password' ? 'active' : 'inactive-right'}`}>
              <Form onSubmit={handleSubmit}>
                <div 
                  className="auth-back-button" 
                  onClick={() => { setStep('email'); setFormError(''); setError(''); }}
                >
                  <ArrowLeft size={16} /> <span>{email}</span>
                </div>
                
                <h2 className="auth-title-v3">Welcome back, {emailName}!</h2>
                <p className="auth-subtitle-v3">Enter your password to log in.</p>

                {formError && <p className="auth-form-error">{formError}</p>}

                <Form.Group id="password"  className="mb-4">
                  <InputGroup className="auth-input-group-v3 password-group">
                    <InputGroup.Text><LockFill /></InputGroup.Text>
                    <Form.Control 
                      type={showPassword ? "text" : "password"} 
                      required 
                      onChange={(e) => setPassword(e.target.value)} 
                      placeholder="Your Password"
                      autoComplete="current-password"
                    />
                    <InputGroup.Text 
                      className="password-toggle"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeSlashFill /> : <EyeFill />}
                    </InputGroup.Text>
                  </InputGroup>
                </Form.Group>
                
                <Button disabled={loading} className="w-100 auth-button-v3" type="submit">
                  {loading ? <Spinner as="span" animation="border" size="sm" /> : 'Log In'}
                </Button>
              </Form>
            </div>
            
          </div>

          <div className="auth-switch-link-v3">
            Need an account? <Link to="/signup">Create one now</Link>
          </div>
        </div>
      </div>
      
      {/* (NAYA) Footer */}
      <footer className="auth-footer-v3">
        <p>&copy; {new Date().getFullYear()} Expense Tracker. All Rights Reserved.</p>
        <p>Devloped with ❤️ by Arpit singh yadav</p>
      </footer>

    </div>
  );
}