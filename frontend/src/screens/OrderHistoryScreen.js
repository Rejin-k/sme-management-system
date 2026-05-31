import React, { useState, useEffect, useContext } from 'react';
import { Container, Table, Badge, Card } from 'react-bootstrap';
import axiosInstance from '../api/axios';
import AuthContext from '../context/AuthContext';

const OrderHistoryScreen = () => {
    const { user } = useContext(AuthContext);
    const currency = user?.currency || '$';

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const res = await axiosInstance.get('/orders/');
                setOrders(res.data);
            } catch (err) {
                console.error("Error fetching orders:", err);
            }
            setLoading(false);
        };
        fetchOrders();
    }, []);

    if (loading) return <div className="p-5 text-center">Loading orders...</div>;

    return (
        <Container className="mt-4">
            <h2 className="fw-bold mb-4">Order History</h2>

            {orders.length === 0 ? (
                <div className="text-center p-5 text-muted bg-white rounded shadow-sm">
                    <h4>No orders found.</h4>
                </div>
            ) : (
                <div className="d-flex flex-column gap-4">
                    {orders.map(order => (
                        <Card key={order.id} className="shadow-sm border-0">
                            <Card.Header className="bg-white border-bottom py-3 d-flex justify-content-between align-items-center">
                                <div>
                                    <span className="fw-bold text-primary me-2">INVOICE #{order.id}</span>
                                    <span className="text-muted small">{new Date(order.created_at).toLocaleString()}</span>
                                </div>
                                <Badge bg="success">COMPLETED</Badge>
                            </Card.Header>
                            <Card.Body>
                                <Table size="sm" className="mb-0">
                                    <thead className="text-muted small text-uppercase">
                                        <tr><th>Item</th><th>Price</th><th>Qty</th><th className="text-end">Total</th></tr>
                                    </thead>
                                    <tbody>
                                        {order.items && order.items.map((item, idx) => (
                                            <tr key={idx}>
                                                <td className="fw-bold">{item.product}</td>
                                                <td>{currency}{item.unitPrice}</td>
                                                <td>{item.quantity}</td>
                                                <td className="text-end">{currency}{item.totalAmount}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                    <tfoot className="border-top">
                                        <tr>
                                            <td colSpan="3" className="text-end fw-bold pt-3">TOTAL PAID</td>
                                            <td className="text-end fw-bold pt-3 text-primary" style={{ fontSize: '1.1rem' }}>
                                                {currency}{order.total_amount}
                                            </td>
                                        </tr>
                                    </tfoot>
                                </Table>
                            </Card.Body>
                        </Card>
                    ))}
                </div>
            )}
        </Container>
    );
};

export default OrderHistoryScreen;