// src/App.jsx - (ROUTING UPDATED FOR LANDING PAGE V2)

import React, { useState } from 'react';
import { Routes, Route, Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Signup from './pages/Signup';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import Reports from './pages/Reports'; 
import Landing from './pages/Landing'; // <-- (NAYA) Landing page import karein

// CSS
import './App.css'; 

// Icons
import { 
  House, Person, BoxArrowRight, 
  List, PersonCircle, 
  BootstrapFill,
  BarChartLine 
} from 'react-bootstrap-icons';
import { Button, Navbar, Offcanvas, Container, Nav, OverlayTrigger, Tooltip } from 'react-bootstrap';

// --- Sidebar Component (Desktop View) ---
// (UPDATE: Links ko "/dashboard" se shuru karein)
const Sidebar = ({ isCollapsed, handleOpen, handleClose }) => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login'); // Logout par login page par bhej dein
    } catch (e) {
      console.error("Failed to log out", e);
    }
  };

  const getLinkClass = (path) => {
    // pathname ko check karein
    if (path === '/dashboard' && location.pathname === '/dashboard') {
      return 'sidebar-link active';
    }
    if (path !== '/dashboard' && location.pathname.startsWith(path)) {
      return 'sidebar-link active';
    }
    return 'sidebar-link';
  };

  // Tooltip helper function
  const renderNavlink = (to, icon, text) => {
    const linkContent = (
      <Link to={to} className={getLinkClass(to)}>
        {icon}
        <span>{text}</span>
      </Link>
    );
    if (isCollapsed) {
      return (
        <OverlayTrigger
          placement="right"
          delay={{ show: 250, hide: 400 }}
          overlay={<Tooltip id={`tooltip-${text}`}>{text}</Tooltip>}
        >
          {linkContent}
        </OverlayTrigger>
      );
    }
    return linkContent; 
  };

  return (
    <div 
      className={`sidebar ${isCollapsed ? 'collapsed' : ''}`}
      onMouseEnter={handleOpen}
      onMouseLeave={handleClose}
    >
      
      <div className="sidebar-header">
        {/* (UPDATE) Logo link ab "/dashboard" par jaayega */}
        <Link to="/dashboard" className="sidebar-logo-link">
          <BootstrapFill size={28} />
          <span>Expense Tracker</span>
        </Link>
      </div>
      
      <nav className="sidebar-nav">
        {/* (UPDATE) Links mein "/dashboard" add karein */}
        {renderNavlink("/dashboard", <House size={20} />, "Dashboard")}
        {renderNavlink("/dashboard/reports", <BarChartLine size={20} />, "Reports")}
        {renderNavlink("/dashboard/profile", <Person size={20} />, "Profile")}
      </nav>

      <div className="sidebar-footer">
        {isCollapsed ? (
          <OverlayTrigger
            placement="right"
            delay={{ show: 250, hide: 400 }}
            overlay={ <Tooltip id="tooltip-user"> {currentUser?.displayName || currentUser?.email} </Tooltip> }
          >
            <div className="user-profile"> <PersonCircle size={40} /> <div className="user-profile-info">...</div> </div>
          </OverlayTrigger>
        ) : (
          <div className="user-profile">
            <PersonCircle size={40} />
            <div className="user-profile-info">
              <div className="user-name" title={currentUser?.displayName || 'User'}> {currentUser?.displayName || 'User'} </div>
              <div className="user-email" title={currentUser?.email}> {currentUser?.email} </div>
            </div>
          </div>
        )}
      </div>
      
      <div className="sidebar-logout-section">
        {isCollapsed ? (
          <OverlayTrigger
            placement="right"
            delay={{ show: 250, hide: 400 }}
            overlay={<Tooltip id="tooltip-logout">Log Out</Tooltip>}
          >
            <button className="sidebar-logout-btn" onClick={handleLogout}>
              <BoxArrowRight size={20} /> <span>Log Out</span>
            </button>
          </OverlayTrigger>
        ) : (
          <button className="sidebar-logout-btn" onClick={handleLogout}>
            <BoxArrowRight size={20} /> <span>Log Out</span>
          </button>
        )}
      </div>
    </div>
  );
};

// --- Mobile Navbar Component ---
// (UPDATE: Links ko "/dashboard" se shuru karein)
const MobileNav = () => {
  const [showMenu, setShowMenu] = useState(false);
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleClose = () => setShowMenu(false);
  const handleShow = () => setShowMenu(true);

  const handleLogout = async () => {
    handleClose();
    try { await logout(); navigate('/login'); } catch (e) { console.error("Failed to log out", e); }
  };

  const getLinkClass = (path) => {
    if (path === '/dashboard' && location.pathname === '/dashboard') {
      return 'mobile-menu-link active';
    }
    if (path !== '/dashboard' && location.pathname.startsWith(path)) {
      return 'mobile-menu-link active';
    }
    return 'mobile-menu-link';
  };

  return (
    <>
      <nav className="mobile-navbar">
        <span className="mobile-brand">Expense Tracker</span>
        <button className="mobile-menu-btn" onClick={handleShow}>
          <List size={26} color="#111827" />
        </button>
      </nav>

      <Offcanvas show={showMenu} onHide={handleClose} placement="end" className="mobile-menu">
        <Offcanvas.Header closeButton>
          <Offcanvas.Title> <BootstrapFill size={24} className="me-2 text-primary" /> Expense Tracker </Offcanvas.Title>
        </Offcanvas.Header>
        
        <Offcanvas.Body className="d-flex flex-column">
          
          <div className="mobile-menu-header">
            <PersonCircle size={50} />
            <div className="user-profile-info">
              <div className="user-name" title={currentUser?.displayName || 'User'}> {currentUser?.displayName || 'User'} </div>
              <div className="user-email" title={currentUser?.email}> {currentUser?.email} </div>
            </div>
          </div>
          
          <nav className="mobile-menu-nav">
            {/* (UPDATE) Links mein "/dashboard" add karein */}
            <Link to="/dashboard" className={getLinkClass('/dashboard')} onClick={handleClose}>
              <House size={22} /> <span>Dashboard</span>
            </Link>
            <Link to="/dashboard/reports" className={getLinkClass('/dashboard/reports')} onClick={handleClose}>
              <BarChartLine size={22} /> <span>Reports</span>
            </Link>
            <Link to="/dashboard/profile" className={getLinkClass('/dashboard/profile')} onClick={handleClose}>
              <Person size={22} /> <span>Profile</span>
            </Link>
          </nav>
          
          <div className="mobile-menu-footer">
            <Button variant="danger" className="w-100" onClick={handleLogout}>
              <BoxArrowRight className="me-2" /> Log Out
            </Button>
          </div>

        </Offcanvas.Body>
      </Offcanvas>
    </>
  );
};


// --- Main App Layout ---
const AppLayout = ({ isSidebarCollapsed, handleSidebarOpen, handleSidebarClose }) => {
  return (
    <div className={`app-layout ${isSidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      <Sidebar 
        isCollapsed={isSidebarCollapsed} 
        handleOpen={handleSidebarOpen} 
        handleClose={handleSidebarClose} 
      /> 
      <main className="main-content">
        <MobileNav />
        <div className="main-content-wrapper">
          <Outlet /> 
        </div>

        <footer className="app-footer">
          <div className="footer-logo">
            <BootstrapFill size={20} />
            <span>Expense Tracker</span>
          </div>
          <div className="footer-credits">
            <span className="footer-copyright">&copy; {new Date().getFullYear()} All Rights Reserved.</span>
            <span className="footer-developer">Devloped with ❤️ by Arpit singh yadav</span>
          </div>
        </footer>

      </main>
    </div>
  );
};


// --- Main App Component (Routing) ---
function App() {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(true); 
  const [sidebarTimer, setSidebarTimer] = useState(null);
  
  const handleSidebarOpen = () => {
    if (sidebarTimer) {
      clearTimeout(sidebarTimer);
      setSidebarTimer(null);
    }
    setIsSidebarCollapsed(false); 
  };
  
  const handleSidebarClose = () => {
    const newTimer = setTimeout(() => {
      setIsSidebarCollapsed(true); 
    }, 300);
    setSidebarTimer(newTimer);
  };

  return (
    <Routes>
      {/* (NAYA) Public routes */}
      <Route path="/" element={<Landing />} /> {/* Naya landing page */}
      <Route path="/signup" element={<Signup />} />
      <Route path="/login" element={<Login />} />

      {/* (UPDATE) Protected App routes ab "/dashboard" ke andar hain */}
      <Route 
        path="/dashboard" 
        element={
          <ProtectedRoute>
            <AppLayout 
              isSidebarCollapsed={isSidebarCollapsed} 
              handleSidebarOpen={handleSidebarOpen}
              handleSidebarClose={handleSidebarClose}
            />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} /> {/* Yeh /dashboard ka main page banega */}
        <Route path="reports" element={<Reports />} />
        <Route path="profile" element={<Profile />} />
      </Route>
    </Routes>
  );
}

export default App;