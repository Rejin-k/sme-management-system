import React, { useState } from 'react';
import { Form, Button, Card, Container, Alert } from 'react-bootstrap';
import { useNavigate, Link } from 'react-router-dom';

const CustomerRegisterScreen = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        address: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            // Call the public register endpoint
            const response = await fetch('http://127.0.0.1:8000/api/register/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (response.status === 200) {
                // Success!
                alert("Registration Successful!\n\nUse your Email Address as your temporary password to log in for the first time.");
                navigate('/login');
            } else {
                setError(data.error || "Registration failed");
            }
        } catch (err) {
            setError("Connection error.");
        }
        setLoading(false);
    };

    return (
        <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f8fafc' }}>
            <Container style={{ maxWidth: '450px' }}>
                <div className="text-center mb-4">
                    <h2 className="fw-bold text-primary">Join Green Space</h2>
                    <p className="text-muted">Create your customer account</p>
                </div>

                <Card className="shadow-sm border-0 p-4" style={{ borderRadius: '12px' }}>
                    {error && <Alert variant="danger">{error}</Alert>}

                    <Alert variant="info" className="small">
                        <strong>Note:</strong> You will set your secure password during your first login.
                    </Alert>

                    <Form onSubmit={handleSubmit}>
                        <Form.Group className="mb-3">
                            <Form.Label>Full Name</Form.Label>
                            <Form.Control type="text" name="name" onChange={handleChange} required placeholder="John Doe" />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Email Address</Form.Label>
                            <Form.Control type="email" name="email" onChange={handleChange} required placeholder="john@example.com" />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Phone (Optional)</Form.Label>
                            <Form.Control type="text" name="phone" onChange={handleChange} placeholder="+1 234..." />
                        </Form.Group>

                        <Form.Group className="mb-4">
                            <Form.Label>Address (Optional)</Form.Label>
                            <Form.Control as="textarea" rows={2} name="address" onChange={handleChange} placeholder="Shipping Address..." />
                        </Form.Group>

                        <Button variant="primary" type="submit" className="w-100 py-2 fw-bold" disabled={loading}>
                            {loading ? 'Registering...' : 'Register'}
                        </Button>
                    </Form>

                    <div className="text-center mt-4">
                        <span className="text-muted">Already have an account? </span>
                        <Link to="/login" className="fw-bold text-decoration-none">Sign In</Link>
                    </div>
                </Card>
            </Container>
        </div>
    );
};

export default CustomerRegisterScreen;