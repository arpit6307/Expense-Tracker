// src/pages/Signup.jsx - (ADVANCED "AUTH MODULE" REDESIGN + FOOTER)

import React, { useState } from 'react';
import { Form, Button, Alert, InputGroup, Spinner } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { 
  BootstrapFill, 
  EnvelopeFill, 
  LockFill, 
  PersonFill,
  ArrowRight,
  ArrowLeft,
  EyeFill,
  EyeSlashFill
} from 'react-bootstrap-icons';

export default function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Naye States
  const [step, setStep] = useState('name'); // 'name', 'email', 'password'
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState('');

  const { signup, updateUserProfile } = useAuth();
  const navigate = useNavigate();

  // Step 1: Naam submit karna
  const handleNameSubmit = (e) => {
    e.preventDefault();
    setFormError('');
    if (name.length < 2) {
      return setFormError('Please enter your full name.');
    }
    setStep('email');
  };
  
  // Step 2: Email submit karna
  const handleEmailSubmit = (e) => {
    e.preventDefault();
    setFormError('');
    if (!email || !email.includes('@')) {
      return setFormError('Please enter a valid email address.');
    }
    setStep('password');
  };

  // Step 3: Final Signup submit karna
  async function handleSubmit(e) {
    e.preventDefault();
    setFormError(''); // Puraana error clear karein
    
    if (password !== passwordConfirm) {
      return setFormError('Passwords do not match');
    }
    if (password.length < 6) {
      return setFormError('Password must be at least 6 characters long.');
    }

    try {
      setError('');
      setLoading(true);
      
      // 1. User create karein
      const userCredential = await signup(email, password);
      
      // 2. (NAYA) User ka profile update karein (naam add karein)
      if (userCredential.user) {
        await updateUserProfile(name);
      }
      
      navigate('/dashboard'); // (UPDATE) /dashboard par redirect karein
      
    } catch (err) {
      console.error('Failed to create account:', err);
      setError('Failed to create an account. This email may already be in use.');
      setStep('email'); // Error par email step par waapas
    }
    setLoading(false);
  }

  // Step transitions ke liye helper
  const getStepClass = (currentStep) => {
    if (currentStep === step) return 'active';
    const steps = ['name', 'email', 'password'];
    return steps.indexOf(currentStep) < steps.indexOf(step) ? 'inactive-left' : 'inactive-right';
  };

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
            
            {/* ----- STEP 1: NAME SLIDE ----- */}
            <div className={`auth-step ${getStepClass('name')}`}>
              <Form onSubmit={handleNameSubmit}>
                <h2 className="auth-title-v3">Welcome! What's your name?</h2>
                <p className="auth-subtitle-v3">Let's get started.</p>
                
                {formError && step === 'name' && <p className="auth-form-error">{formError}</p>}
                
                <Form.Group id="name" className="mb-3">
                  <InputGroup className="auth-input-group-v3">
                    <InputGroup.Text><PersonFill /></InputGroup.Text>
                    <Form.Control 
                      type="text" 
                      value={name}
                      onChange={(e) => setName(e.target.value)} 
                      placeholder="e.g., Arpit Singh Yadav"
                    />
                  </InputGroup>
                </Form.Group>
                
                <Button className="w-100 auth-button-v3" type="submit">
                  Continue <ArrowRight />
                </Button>
              </Form>
            </div>
            
            {/* ----- STEP 2: EMAIL SLIDE ----- */}
            <div className={`auth-step ${getStepClass('email')}`}>
              <Form onSubmit={handleEmailSubmit}>
                <div 
                  className="auth-back-button" 
                  onClick={() => { setStep('name'); setFormError(''); }}
                >
                  <ArrowLeft size={16} /> <span>Back</span>
                </div>

                <h2 className="auth-title-v3">Hi, {name.split(' ')[0]}!</h2>
                <p className="auth-subtitle-v3">Please enter your email address.</p>

                {formError && step === 'email' && <p className="auth-form-error">{formError}</p>}
                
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

            {/* ----- STEP 3: PASSWORD SLIDE ----- */}
            <div className={`auth-step ${getStepClass('password')}`}>
              <Form onSubmit={handleSubmit}>
                <div 
                  className="auth-back-button" 
                  onClick={() => { setStep('email'); setFormError(''); setError(''); }}
                >
                  <ArrowLeft size={16} /> <span>{email}</span>
                </div>
                
                <h2 className="auth-title-v3">Create a secure password</h2>
                <p className="auth-subtitle-v3">Almost done!</p>

                {formError && step === 'password' && <p className="auth-form-error">{formError}</p>}

                <Form.Group id="password"  className="mb-3">
                  <InputGroup className="auth-input-group-v3 password-group">
                    <InputGroup.Text><LockFill /></InputGroup.Text>
                    <Form.Control 
                      type={showPassword ? "text" : "password"} 
                      required 
                      onChange={(e) => setPassword(e.target.value)} 
                      placeholder="Minimum 6 characters"
                      autoComplete="new-password"
                    />
                    <InputGroup.Text 
                      className="password-toggle"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeSlashFill /> : <EyeFill />}
                    </InputGroup.Text>
                  </InputGroup>
                </Form.Group>
                
                <Form.Group id="password-confirm"  className="mb-4">
                  <InputGroup className="auth-input-group-v3 password-group">
                    <InputGroup.Text><LockFill /></InputGroup.Text>
                    <Form.Control 
                      type={showPassword ? "text" : "password"} 
                      required 
                      onChange={(e) => setPasswordConfirm(e.target.value)} 
                      placeholder="Repeat your password"
                      autoComplete="new-password"
                    />
                  </InputGroup>
                </Form.Group>
                
                <Button disabled={loading} className="w-100 auth-button-v3" type="submit">
                  {loading ? <Spinner as="span" animation="border" size="sm" /> : 'Create Account'}
                </Button>
              </Form>
            </div>
            
          </div>

          <div className="auth-switch-link-v3">
            Already have an account? <Link to="/login">Log In</Link>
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