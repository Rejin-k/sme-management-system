import React, { useContext } from 'react';
import { Navbar, Container, Nav, Dropdown } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

const CustomerHeader = () => {
    const { user, logoutUser } = useContext(AuthContext);

    return (
        <Navbar bg="white" className="border-bottom px-4" style={{ height: '70px' }}>
            <Container fluid>
                <Navbar.Brand as={Link} to="/" className="fw-bold text-primary" style={{ fontSize: '1.5rem' }}>
                    Green Space <span className="text-muted fw-light" style={{ fontSize: '1rem' }}>Shop</span>
                </Navbar.Brand>

                <Nav className="ms-auto align-items-center gap-4">
                    <Link to="/cart" className="text-decoration-none text-dark">
                        <span style={{ fontSize: '1.2rem' }}>🛒 Cart</span>
                    </Link>

                    <Dropdown align="end">
                        <Dropdown.Toggle as="div" style={{ cursor: 'pointer' }} className="d-flex align-items-center gap-2 remove-arrow">
                            <div className="bg-light rounded-circle d-flex align-items-center justify-content-center text-primary fw-bold"
                                style={{ width: '35px', height: '35px' }}>
                                {user?.first_name?.[0] || user?.username?.[0] || 'U'}
                            </div>
                        </Dropdown.Toggle>

                        <Dropdown.Menu className="shadow border-0 mt-2">
                            <Dropdown.Header>Hello, Customer</Dropdown.Header>
                            <Dropdown.Item as={Link} to="/orders">Order History</Dropdown.Item>
                            <Dropdown.Item as={Link} to="/profile">Profile</Dropdown.Item>
                            <Dropdown.Divider />
                            <Dropdown.Item onClick={logoutUser} className="text-danger">Logout</Dropdown.Item>
                        </Dropdown.Menu>
                    </Dropdown>
                </Nav>
            </Container>
        </Navbar>
    );
};

export default CustomerHeader;