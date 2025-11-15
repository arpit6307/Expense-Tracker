// src/pages/Landing.jsx - (FIXED: Mobile Navbar Menu)

import React from 'react';
import { Link } from 'react-router-dom';
import { Container, Button, Row, Col, Image, Nav, Navbar } from 'react-bootstrap';
import { 
  BootstrapFill, 
  Wallet2, 
  BarChartFill, 
  Bullseye,
  ChatQuoteFill,
  ArrowRight,
  PieChartFill,
  ShieldLockFill,
  ListTask // (NAYA) Menu icon ke liye import
} from 'react-bootstrap-icons';

// --- (UPDATE) Navbar Component ---
const LandingNavbar = () => (
  <Navbar expand="lg" className="landing-nav-v3" fixed="top" variant="dark">
    <Container className="container-v3">
      <Navbar.Brand as={Link} to="/" className="landing-nav-logo">
        <BootstrapFill size={28} />
        <span>Expense Tracker</span>
      </Navbar.Brand>
      
      {/* (NAYA) Mobile Menu Toggle */}
      <Navbar.Toggle aria-controls="landing-navbar-nav">
        <ListTask size={28} />
      </Navbar.Toggle>
      
      {/* (NAYA) Collapsible Menu */}
      <Navbar.Collapse id="landing-navbar-nav">
        <Nav className="ms-auto landing-nav-links">
          {/* Links ko <Nav.Link> mein rakha */}
          <Nav.Link as={Link} to="/login" className="nav-btn-login">Log In</Nav.Link>
          <Nav.Link as={Link} to="/signup" className="nav-btn-signup">
            Get Started <ArrowRight size={18} />
          </Nav.Link>
        </Nav>
      </Navbar.Collapse>
    </Container>
  </Navbar>
);


// --- Hero Section ---
const HeroSection = () => (
  <Container as="section" className="landing-hero-v3">
    <Row className="align-items-center gy-5">
      {/* Left Text Content */}
      <Col lg={6} className="hero-text-col">
        <div className="hero-badge">
          <ShieldLockFill /> <span>Trusted & Secure Financial Tracking</span>
        </div>
        <h1 className="hero-title">
          Find Your Financial
          <span className="hero-title-gradient"> Clarity.</span>
        </h1>
        <p className="hero-subtitle">
          Stop guessing where your money goes. The "Expense Tracker" provides a clear, 
          simple, and powerful way to manage your finances, set goals, 
          and build your wealth.
        </p>
        <div className="hero-cta-group">
          <Button as={Link} to="/signup" variant="primary" size="lg" className="hero-cta-btn-primary">
            Get Started - It's Free
          </Button>
          <Button as={Link} to="/login" variant="light" size="lg" className="hero-cta-btn-secondary">
            Log In
          </Button>
        </div>
      </Col>
      
      {/* Right Image/Mockup */}
      <Col lg={6} className="hero-image-col">
        <Image 
          src="https://minor-crimson-fgzwn4rc1p.edgeone.app/Screenshot%202025-11-12%20172648.png" 
          alt="Expense Tracker Dashboard Mockup" 
          fluid 
          className="hero-image" 
        />
      </Col>
    </Row>
  </Container>
);

// --- Features Section ---
const FeaturesSection = () => (
  <Container as="section" id="features" className="landing-section-v3">
    <h2 className="section-title">Why You'll Love Expense Tracker</h2>
    <p className="section-subtitle">
      All the power you need, with none of the clutter you hate.
    </p>
    <Row className="gy-4">
      <Col lg={4}>
        <div className="glass-card">
          <div className="glass-card-icon" style={{'--icon-bg': 'var(--primary-light)', '--icon-color': 'var(--primary)'}}>
            <Wallet2 size={24} />
          </div>
          <h3>Effortless Tracking</h3>
          <p>Log income, expenses, and savings in seconds with our smart suggestion tool.</p>
        </div>
      </Col>
      <Col lg={4}>
        <div className="glass-card">
          <div className="glass-card-icon" style={{'--icon-bg': '#d1fae5', '--icon-color': 'var(--success)'}}>
            <PieChartFill size={24} />
          </div>
          <h3>Insightful Reports</h3>
          <p>Our "Financial DNA" heatmap and category charts show you exactly where your money goes.</p>
        </div>
      </Col>
      <Col lg={4}>
        <div className="glass-card">
          <div className="glass-card-icon" style={{'--icon-bg': '#cffafe', '--icon-color': 'var(--info)'}}>
            <Bullseye size={24} />
          </div>
          <h3>Achieve Your Goals</h3>
          <p>Set targets for a vacation, a new car, or an emergency fund and visually track your progress.</p>
        </div>
      </Col>
    </Row>
  </Container>
);

// --- Testimonials Section ---
const TestimonialsSection = () => (
  <Container as="section" id="testimonials" className="landing-section-v3">
    <h2 className="section-title">Don't Just Take Our Word For It</h2>
     <Row className="gy-4 justify-content-center">
      <Col lg={5}>
        <div className="glass-card testimonial">
          <ChatQuoteFill size={32} className="testimonial-quote-icon" />
          <p className="testimonial-text">
            "This is the first budgeting app I've actually stuck with. 
            The 'Clarity' dashboard is a game-changer. I finally know 
            where my money is going!"
          </p>
          <div className="testimonial-author">- Arpit S.</div>
        </div>
      </Col>
      <Col lg={5}>
        <div className="glass-card testimonial">
          <ChatQuoteFill size={32} className="testimonial-quote-icon" />
          <p className="testimonial-text">
            "I use this to manage my freelance income and personal expenses.
            The PDF export feature is professional enough to send to my accountant.
            10/10."
          </p>
          <div className="testimonial-author">- Jane D.</div>
        </div>
      </Col>
    </Row>
  </Container>
);

// --- Final CTA Section ---
const CTASection = () => (
  <Container as="section" className="landing-cta-v3">
    <h2 className="section-title">Ready to Take Back Control?</h2>
    <p className="section-subtitle">
      Sign up for free. It only takes 30 seconds to change your financial future.
    </p>
    <Button as={Link} to="/signup" variant="primary" size="lg" className="hero-cta-btn-primary">
      Start Tracking Today <ArrowRight />
    </Button>
  </Container>
);

// --- Footer ---
const LandingFooter = () => (
  <footer className="auth-footer-v3 landing-footer-v3">
    <p>&copy; {new Date().getFullYear()} Expense Tracker. All Rights Reserved.</p>
    <p>Devloped with ❤️ by Arpit singh yadav</p>
  </footer>
);


// --- Main Landing Page Component ---
export default function Landing() {
  return (
    <div className="landing-page-v3-container">
      {/* Background Aurora Effect */}
      <div className="auth-aurora">
        <div className="auth-aurora-item"></div>
        <div className="auth-aurora-item"></div>
        <div className="auth-aurora-item"></div>
        <div className="auth-aurora-item"></div>
      </div>

      <LandingNavbar />
      
      {/* Page Content */}
      <main className="landing-main-content">
        <HeroSection />
        <FeaturesSection />
        <TestimonialsSection />
        <CTASection />
      </main>

      <LandingFooter />
    </div>
  );
}