import React, { useContext } from 'react';
import { Navbar, Nav, Container, Dropdown } from 'react-bootstrap';
import { Link, useLocation } from 'react-router-dom'; // 1. Import useLocation
import AuthContext from '../context/AuthContext';

const Header = () => {
  const { user, logoutUser } = useContext(AuthContext);
  const location = useLocation(); // 2. Get current URL path

  // 3. Logic: Determine Breadcrumb Text based on path
  let pageTitle = 'Dashboard';
  const path = location.pathname;

  if (path === '/') {
    pageTitle = 'Dashboard';
  } else if (path === '/profile') {
    pageTitle = 'Profile & Settings';
  } else if (path.startsWith('/feature/')) {
    // Extract "Inventory" from "/feature/Inventory"
    const featureName = path.split('/')[2];
    // Decode URI component handles spaces (e.g. "Sales%20Record" -> "Sales Record")
    pageTitle = decodeURIComponent(featureName);
  } else if (path === '/change-password') {
    pageTitle = 'Change Password';
  }

  // User Display Logic
  const displayName = user?.first_name ? user.first_name : (user?.username || 'User');
  const displayInitial = displayName.charAt(0).toUpperCase();

  return (
    <Navbar className="app-header">
      <Container fluid>
        {/* Left Side: Dynamic Breadcrumb */}
        <div className="d-flex align-items-center">
          {/* "Green Space" is a link back to Home */}
          <Link to="/" className="text-decoration-none" style={{ color: '#94a3b8', fontWeight: '500' }}>
            Green Space
          </Link>

          {/* Separator */}
          <span className="mx-2" style={{ color: '#cbd5e1' }}>/</span>

          {/* Dynamic Page Title */}
          <span className="breadcrumb-text text-white">
            {pageTitle}
          </span>
        </div>

        {/* Right Side: Profile */}
        <Nav className="ms-auto align-items-center">
          <Dropdown align="end">
            <Dropdown.Toggle as="div" className="user-profile-pill remove-arrow">
              <div className="user-avatar">
                {displayInitial}
              </div>
              <span className="user-name">{displayName}</span>
              <span style={{ fontSize: '10px', marginLeft: '8px', opacity: 0.7 }}>▼</span>
            </Dropdown.Toggle>

            <Dropdown.Menu className="shadow border-0 mt-2" style={{ borderRadius: '12px' }}>
              <Dropdown.Header>Signed in as <br /> <strong>{user?.email}</strong></Dropdown.Header>
              <Dropdown.Divider />

              <Dropdown.Item as={Link} to="/profile">
                Settings & Profile
              </Dropdown.Item>

              <Dropdown.Item onClick={logoutUser} className="text-danger">
                Logout
              </Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown>
        </Nav>
      </Container>
    </Navbar>
  );
};

export default Header;