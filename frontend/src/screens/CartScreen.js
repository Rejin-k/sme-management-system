import React, { useState, useEffect, useContext } from 'react';
import { Container, Table, Button, Card, Row, Col } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../api/axios';
import AuthContext from '../context/AuthContext';

const CartScreen = () => {
    const { user } = useContext(AuthContext);
    const currency = user?.currency || '$';

    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        fetchCart();
    }, []);

    const fetchCart = async () => {
        try {
            const res = await axiosInstance.get('/cart/');
            setCart(res.data);
        } catch (err) {
            console.error(err);
        }
        setLoading(false);
    };

    const handleCheckout = async () => {
        if (!window.confirm("Confirm order?")) return;
        try {
            const res = await axiosInstance.post('/checkout/', {});
            alert(`Success! Total: ${currency}${res.data.total}`);
            setCart(null);
            navigate('/');
        } catch (err) {
            alert("Checkout failed.");
        }
    };

    const handleClearCart = async () => {
        if (!window.confirm("Empty your cart?")) return;
        try { await axiosInstance.delete('/cart/'); fetchCart(); } catch (err) { console.error(err); }
    };

    if (loading) return <div className="p-5 text-center">Loading cart...</div>;

    if (!cart || !cart.items || cart.items.length === 0) {
        return (
            <Container className="text-center mt-5">
                <h3>Your Cart is Empty</h3>
                <Button variant="link" onClick={() => navigate('/')}>Go Shopping</Button>
            </Container>
        );
    }

    const total = cart.items.reduce((acc, item) => acc + (item.price * item.quantity), 0);

    return (
        <Container className="mt-4">
            <h2 className="fw-bold mb-4">Shopping Cart</h2>
            <Row>
                <Col md={8}>
                    <Card className="shadow-sm border-0 mb-4">
                        <Table responsive className="mb-0 align-middle">
                            <thead className="bg-light">
                                <tr><th className="ps-4">Product</th><th>Price</th><th>Qty</th><th>Total</th></tr>
                            </thead>
                            <tbody>
                                {cart.items.map(item => (
                                    <tr key={item.id}>
                                        <td className="ps-4 fw-bold">{item.product_name}</td>
                                        <td>{currency}{item.price}</td>
                                        <td>{item.quantity}</td>
                                        <td>{currency}{(item.price * item.quantity).toFixed(2)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </Table>
                    </Card>
                    <Button variant="outline-danger" size="sm" onClick={handleClearCart}>Clear Cart</Button>
                </Col>
                <Col md={4}>
                    <Card className="shadow-sm border-0 p-4">
                        <h5 className="fw-bold mb-4">Summary</h5>
                        <div className="d-flex justify-content-between mb-4 fs-5 fw-bold">
                            <span>Total</span><span>{currency}{total.toFixed(2)}</span>
                        </div>
                        <Button variant="primary" className="w-100 py-2" onClick={handleCheckout}>Place Order</Button>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default CartScreen;