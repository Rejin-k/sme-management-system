import React, { useState, useEffect, useContext } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import axiosInstance from '../api/axios';
import AuthContext from '../context/AuthContext';

const ProfileScreen = () => {
    const { logoutUser, user } = useContext(AuthContext);
    const [profile, setProfile] = useState({ first_name: '', last_name: '', email: '', role: '', currency_symbol: '$' });
    const [passwords, setPasswords] = useState({ new: '', confirm: '' });

    const [loading, setLoading] = useState(false);
    const [msg, setMsg] = useState({ text: '', type: '' });

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await axiosInstance.get('/profile/');
                setProfile(res.data);
            } catch (err) {
                console.error(err);
            }
        };
        fetchProfile();
    }, []);

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMsg({});
        try {
            await axiosInstance.put('/profile/', {
                first_name: profile.first_name,
                last_name: profile.last_name,
                email: profile.email,
                currency_symbol: profile.currency_symbol
            });
            setMsg({ text: 'Profile updated! Re-login to apply Currency changes.', type: 'success' });
        } catch (err) {
            setMsg({ text: 'Update failed.', type: 'danger' });
        }
        setLoading(false);
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();
        if (passwords.new !== passwords.confirm) {
            setMsg({ text: 'Passwords do not match.', type: 'danger' }); return;
        }
        setLoading(true);
        try {
            await axiosInstance.post('/change-password/', { new_password: passwords.new });
            setMsg({ text: 'Password changed! Logging out...', type: 'success' });
            setTimeout(() => logoutUser(), 2000);
        } catch (err) {
            setMsg({ text: 'Password update failed.', type: 'danger' });
        }
        setLoading(false);
    };

    const isAdmin = user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN';

    return (
        <div className="page-content">
            <h2 className="fw-bold mb-4">Profile & Settings</h2>
            {msg.text && <Alert variant={msg.type} dismissible onClose={() => setMsg({})}>{msg.text}</Alert>}

            <Row>
                <Col md={6} className="mb-4">
                    <Card className="shadow-sm border-0 h-100 p-4" style={{ borderRadius: '12px' }}>
                        <h5 className="fw-bold mb-3">General Information</h5>
                        <Form onSubmit={handleUpdateProfile}>
                            <Row>
                                <Col md={6}>
                                    <Form.Group className="mb-3">
                                        <Form.Label>First Name</Form.Label>
                                        <Form.Control type="text" value={profile.first_name || ''} onChange={(e) => setProfile({ ...profile, first_name: e.target.value })} />
                                    </Form.Group>
                                </Col>
                                <Col md={6}>
                                    <Form.Group className="mb-3">
                                        <Form.Label>Last Name</Form.Label>
                                        <Form.Control type="text" value={profile.last_name || ''} onChange={(e) => setProfile({ ...profile, last_name: e.target.value })} />
                                    </Form.Group>
                                </Col>
                            </Row>

                            <Form.Group className="mb-3">
                                <Form.Label>Email Address</Form.Label>
                                <Form.Control type="email" value={profile.email || ''} onChange={(e) => setProfile({ ...profile, email: e.target.value })} />
                            </Form.Group>

                            {isAdmin && (
                                <Form.Group className="mb-3">
                                    <Form.Label className="fw-bold text-primary">System Currency Symbol</Form.Label>
                                    <Form.Control
                                        type="text"
                                        value={profile.currency_symbol || '$'}
                                        onChange={(e) => setProfile({ ...profile, currency_symbol: e.target.value })}
                                        placeholder="e.g. $, ₹, €, £"
                                        style={{ maxWidth: '100px', fontWeight: 'bold' }}
                                    />
                                    <Form.Text className="text-muted">This will change the currency symbol for ALL users.</Form.Text>
                                </Form.Group>
                            )}

                            <Button variant="primary" type="submit" disabled={loading}>
                                {loading ? <Spinner size="sm" /> : 'Save Changes'}
                            </Button>
                        </Form>
                    </Card>
                </Col>
                <Col md={6} className="mb-4">
                    <Card className="shadow-sm border-0 h-100 p-4" style={{ borderRadius: '12px' }}>
                        <h5 className="fw-bold mb-3 text-danger">Security</h5>
                        <Form onSubmit={handleChangePassword}>
                            <Form.Group className="mb-3">
                                <Form.Label>New Password</Form.Label>
                                <Form.Control type="password" value={passwords.new} onChange={(e) => setPasswords({ ...passwords, new: e.target.value })} />
                            </Form.Group>
                            <Form.Group className="mb-4">
                                <Form.Label>Confirm Password</Form.Label>
                                <Form.Control type="password" value={passwords.confirm} onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })} />
                            </Form.Group>
                            <Button variant="danger" type="submit" disabled={loading}>Change Password</Button>
                        </Form>
                    </Card>
                </Col>
            </Row>
        </div>
    );
};

export default ProfileScreen;