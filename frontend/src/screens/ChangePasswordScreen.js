import React, { useState, useContext } from 'react';
import { Form, Button, Card, Container, Alert } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../api/axios';

const ChangePasswordScreen = () => {
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (password !== confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        try {
            await axiosInstance.post('/change-password/', {
                new_password: password
            });
            alert("Password updated! You can now use the system.");
            navigate('/');
        } catch (err) {
            console.error(err);
            setError("Failed to update password. Try again.");
        }
    };

    return (
        <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f8fafc' }}>
            <Container style={{ maxWidth: '400px' }}>
                <Card className="shadow-sm border-0 p-4" style={{ borderRadius: '12px' }}>
                    <div className="text-center mb-4">
                        <h4 className="fw-bold">Set New Password</h4>
                        <p className="text-muted small">Your account requires a password reset.</p>
                    </div>

                    {error && <Alert variant="danger">{error}</Alert>}

                    <Form onSubmit={handleSubmit}>
                        <Form.Group className="mb-3">
                            <Form.Label>New Password</Form.Label>
                            <Form.Control
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </Form.Group>

                        <Form.Group className="mb-4">
                            <Form.Label>Confirm Password</Form.Label>
                            <Form.Control
                                type="password"
                                required
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                            />
                        </Form.Group>

                        <Button variant="primary" type="submit" className="w-100">
                            Update Password
                        </Button>
                    </Form>
                </Card>
            </Container>
        </div>
    );
};

export default ChangePasswordScreen;