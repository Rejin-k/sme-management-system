import React, { useState, useContext, useEffect } from 'react'; // Import useEffect
import { Form, Button, Card, Container, Alert, Spinner } from 'react-bootstrap';
import AuthContext from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom'; // Import useNavigate

const LoginScreen = () => {
    const { loginAPI, finishLogin, user } = useContext(AuthContext); // Get 'user' from context
    const navigate = useNavigate();

    // Steps: 'email' -> 'password' OR 'setup'
    const [step, setStep] = useState('email');

    // Form State
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    // UI State
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // --- AUTO-REDIRECT IF ALREADY LOGGED IN ---
    useEffect(() => {
        if (user) {
            navigate('/');
        }
    }, [user, navigate]);

    // --- STEP 1: CHECK EMAIL ---
    const handleCheckEmail = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        const cleanUsername = username.trim().toLowerCase();

        try {
            const res = await fetch('http://127.0.0.1:8000/api/check-user/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username: cleanUsername })
            });
            const data = await res.json();

            if (data.exists) {
                setUsername(cleanUsername);
                setStep(data.must_reset_password ? 'setup' : 'password');
            } else {
                setError("Account not found.");
            }
        } catch (err) {
            setError("Connection error. Please try again.");
        }
        setLoading(false);
    };

    // --- STEP 2A: NORMAL LOGIN ---
    const handleNormalLogin = async (e) => {
        e.preventDefault();
        setLoading(true);

        const cleanUsername = username.trim().toLowerCase();

        const result = await loginAPI(cleanUsername, password);
        if (result.status === 200) {
            finishLogin(result.data);
        } else {
            setError("Incorrect password.");
        }
        setLoading(false);
    };

    // --- STEP 2B: FIRST TIME SETUP ---
    const handleSetupPassword = async (e) => {
        e.preventDefault();
        setError('');

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }
        setLoading(true);

        try {
            const cleanUsername = username.trim().toLowerCase();
            const loginRes = await loginAPI(cleanUsername, cleanUsername);

            if (loginRes.status !== 200) {
                throw new Error("Temporary authentication failed. Credentials mismatch.");
            }

            const changeRes = await fetch('http://127.0.0.1:8000/api/change-password/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${loginRes.data.access}`
                },
                body: JSON.stringify({ new_password: password })
            });

            if (changeRes.status === 200) {
                finishLogin(loginRes.data);
            } else {
                setError("Failed to save password.");
            }
        } catch (err) {
            console.error(err);
            setError("Setup failed. Ensure your account is in the correct state.");
        }
        setLoading(false);
    };

    return (
        <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f8fafc' }}>
            <Container style={{ maxWidth: '420px' }}>
                <div className="text-center mb-5">
                    <h1 className="fw-bolder text-dark mb-2" style={{ fontSize: '2rem', letterSpacing: '-0.5px' }}>Green Space</h1>
                    <p className="text-muted">Sign in to your account</p>
                </div>

                <Card className="shadow-sm border-0 p-4" style={{ borderRadius: '16px', backgroundColor: '#ffffff' }}>
                    {error && <Alert variant="danger" className="py-2 small border-0 bg-danger-subtle text-danger fw-bold">{error}</Alert>}

                    {/* --- VIEW 1: ENTER EMAIL --- */}
                    {step === 'email' && (
                        <>
                            <Form onSubmit={handleCheckEmail}>
                                <Form.Group className="mb-4">
                                    <Form.Label className="fw-bold text-secondary small">Email or Username</Form.Label>
                                    <Form.Control
                                        type="text"
                                        placeholder="name@company.com"
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value)}
                                        required
                                        autoFocus
                                        className="form-control-custom"
                                        style={{ padding: '12px' }}
                                    />
                                </Form.Group>
                                <Button variant="primary" type="submit" className="w-100 py-2 fw-bold btn-primary" disabled={loading}>
                                    {loading ? <Spinner size="sm" animation="border" /> : "Next"}
                                </Button>
                            </Form>

                            <div className="text-center mt-4 pt-2">
                                <Link to="/register" className="text-decoration-none small text-muted">
                                    No account? <span className="text-primary fw-bold">Create one</span>
                                </Link>
                            </div>
                        </>
                    )}

                    {/* --- VIEW 2: PASSWORD --- */}
                    {step === 'password' && (
                        <Form onSubmit={handleNormalLogin}>
                            <div className="mb-4 p-3 bg-light rounded d-flex align-items-center justify-content-between">
                                <span className="fw-bold text-dark">{username}</span>
                                <Button variant="link" className="p-0 text-decoration-none small" onClick={() => setStep('email')}>Edit</Button>
                            </div>

                            <Form.Group className="mb-4">
                                <Form.Label className="fw-bold text-secondary small">Password</Form.Label>
                                <Form.Control
                                    type="password"
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    autoFocus
                                    className="form-control-custom"
                                    style={{ padding: '12px' }}
                                />
                            </Form.Group>
                            <Button variant="primary" type="submit" className="w-100 py-2 fw-bold btn-primary" disabled={loading}>
                                {loading ? "Signing in..." : "Sign In"}
                            </Button>
                        </Form>
                    )}

                    {/* --- VIEW 3: SETUP --- */}
                    {step === 'setup' && (
                        <Form onSubmit={handleSetupPassword}>
                            <Alert variant="info" className="small border-0 bg-info-subtle text-info-emphasis">
                                First time login? Please set a secure password.
                            </Alert>
                            <Form.Group className="mb-3">
                                <Form.Label className="fw-bold text-secondary small">New Password</Form.Label>
                                <Form.Control
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    className="form-control-custom"
                                />
                            </Form.Group>
                            <Form.Group className="mb-4">
                                <Form.Label className="fw-bold text-secondary small">Confirm Password</Form.Label>
                                <Form.Control
                                    type="password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    required
                                    className="form-control-custom"
                                />
                            </Form.Group>
                            <Button variant="success" type="submit" className="w-100 py-2 fw-bold" disabled={loading}>
                                {loading ? "Saving..." : "Set Password & Login"}
                            </Button>
                        </Form>
                    )}
                </Card>
            </Container>
        </div>
    );
};

export default LoginScreen;