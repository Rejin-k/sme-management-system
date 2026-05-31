import React, { useState, useEffect, useContext } from 'react';
import { Container, Row, Col, Card, Button, Form, Badge, Spinner } from 'react-bootstrap';
import axiosInstance from '../api/axios';
import AuthContext from '../context/AuthContext';

const ShopScreen = () => {
    const { user } = useContext(AuthContext);
    const currency = user?.currency || '$';

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const res = await axiosInstance.get('/shop/');
            setProducts(res.data);
        } catch (err) {
            console.error(err);
        }
        setLoading(false);
    };

    const addToCart = async (productId) => {
        try {
            await axiosInstance.post('/cart/', { product_id: productId, quantity: 1 });
            alert("Item added to cart!");
        } catch (err) {
            alert("Error adding item: " + (err.response?.data?.error || err.message));
        }
    };

    const filteredProducts = products.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));

    if (loading) return <div className="text-center mt-5"><Spinner animation="border" /></div>;

    return (
        <Container>
            <div className="text-center mb-5 mt-3">
                <h1 className="fw-bold text-dark">Welcome to our Store</h1>
                <p className="text-muted">Browse our inventory and order online.</p>
                <Form.Control
                    type="text" placeholder="Search products..." className="mx-auto mt-3 shadow-sm"
                    style={{ maxWidth: '400px', borderRadius: '50px', padding: '12px 24px' }}
                    value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            <Row>
                {filteredProducts.map(product => (
                    <Col key={product.id} md={4} lg={3} className="mb-4">
                        <Card className="h-100 shadow-sm border-0 product-card">
                            <div className="bg-light d-flex align-items-center justify-content-center" style={{ height: '180px' }}>
                                {product.image ? (
                                    <img src={product.image} alt={product.name} style={{ maxHeight: '100%', maxWidth: '100%' }} />
                                ) : (<span style={{ fontSize: '3rem' }}>📦</span>)}
                            </div>
                            <Card.Body className="d-flex flex-column">
                                <Card.Title className="fw-bold">{product.name}</Card.Title>
                                <div className="mb-3">
                                    <Badge bg="info" className="me-2">{product.category || 'General'}</Badge>
                                    <span className="text-muted small">{product.stockQty} in stock</span>
                                </div>
                                <h5 className="text-primary fw-bold mb-3">{currency}{product.sellingPrice}</h5>

                                <Button variant="primary" className="mt-auto w-100 rounded-pill" onClick={() => addToCart(product.id)} disabled={product.stockQty < 1}>
                                    {product.stockQty < 1 ? 'Out of Stock' : 'Add to Cart'}
                                </Button>
                            </Card.Body>
                        </Card>
                    </Col>
                ))}
            </Row>
        </Container>
    );
};

export default ShopScreen;