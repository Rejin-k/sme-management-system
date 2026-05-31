import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, Row, Col, Table } from 'react-bootstrap';

const GenericFormModal = ({ show, handleClose, title, fields = [], onSubmit, initialData = {} }) => {
    const [formData, setFormData] = useState({});

    // Reset or Fill form when modal opens
    useEffect(() => {
        if (show) {
            const cleanData = { ...initialData };

            // SECURITY: Clear password when editing (Empty means "keep old password")
            if (cleanData.id) {
                cleanData.password = '';
            }

            setFormData(cleanData || {});
        }
    }, [show, initialData]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handlePermissionChange = (module, action, isChecked) => {
        setFormData(prev => ({
            ...prev,
            permissions: {
                ...prev.permissions,
                [module]: {
                    ...(prev.permissions?.[module] || {}),
                    [action]: isChecked
                }
            }
        }));
    };

    const handleSubmit = () => {
        onSubmit(formData);
    };

    const renderInput = (field) => {
        // --- 1. RENDER PERMISSIONS MATRIX ---
        if (field.type === 'permissions_matrix') {
            const isAdmin = formData.role === 'ADMIN';

            return (
                <div key={field.name} className="mb-4 mt-3">
                    <Form.Label className="fw-bold">{field.label}</Form.Label>
                    {isAdmin && <div className="text-success small mb-2">Admins have full access to all modules automatically.</div>}

                    <div className="border rounded p-2 bg-light">
                        <Table size="sm" borderless className="mb-0">
                            <thead>
                                <tr className="text-muted">
                                    <th style={{ width: '30%' }}>Module</th>
                                    <th className="text-center">View</th>
                                    <th className="text-center">Create</th>
                                    <th className="text-center">Edit</th>
                                    <th className="text-center">Delete</th>
                                </tr>
                            </thead>
                            <tbody>
                                {field.modules.map(mod => (
                                    <tr key={mod}>
                                        <td className="text-capitalize fw-bold align-middle">{mod}</td>
                                        {['view', 'create', 'edit', 'delete'].map(action => (
                                            <td key={action} className="text-center">
                                                <Form.Check
                                                    type="checkbox"
                                                    disabled={isAdmin}
                                                    checked={isAdmin ? true : (formData.permissions?.[mod]?.[action] || false)}
                                                    onChange={(e) => handlePermissionChange(mod, action, e.target.checked)}
                                                />
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </Table>
                    </div>
                </div>
            );
        }

        // --- 2. STANDARD SELECT ---
        if (field.type === 'select') {
            return (
                <Form.Group className="mb-3" controlId={field.name} key={field.name}>
                    <Form.Label>{field.label}</Form.Label>
                    <Form.Select
                        name={field.name}
                        value={formData[field.name] || ''}
                        onChange={handleChange}
                    >
                        <option value="">Select...</option>
                        {field.options.map(opt => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                    </Form.Select>
                </Form.Group>
            );
        }

        // --- 3. STANDARD INPUT ---
        return (
            <Form.Group className="mb-3" controlId={field.name} key={field.name}>
                <Form.Label>{field.label}</Form.Label>
                <Form.Control
                    type={field.type || 'text'}
                    name={field.name}
                    value={formData[field.name] || ''}
                    placeholder={field.placeholder}
                    onChange={handleChange}
                    className="form-control-custom"
                />
            </Form.Group>
        );
    };

    return (
        <Modal show={show} onHide={handleClose} centered size="lg" contentClassName="custom-modal-content">
            <Modal.Header closeButton className="custom-modal-header">
                <Modal.Title className="custom-modal-title">{title}</Modal.Title>
            </Modal.Header>
            <Modal.Body className="p-4">
                <Form>
                    {fields.map((fieldItem, index) => {
                        if (Array.isArray(fieldItem)) {
                            return (
                                <Row key={index}>
                                    {fieldItem.map((subField) => (
                                        <Col key={subField.name}>{renderInput(subField)}</Col>
                                    ))}
                                </Row>
                            );
                        }
                        return renderInput(fieldItem);
                    })}
                </Form>
            </Modal.Body>
            <Modal.Footer className="border-0 px-4 pb-4">
                <Button variant="light" onClick={handleClose} className="me-2">Cancel</Button>
                {/* FIX: type="button" prevents double submission */}
                <Button variant="primary" type="button" onClick={handleSubmit} className="px-4">
                    {initialData && initialData.id ? 'Update Record' : 'Save Record'}
                </Button>
            </Modal.Footer>
        </Modal>
    );
};

export default GenericFormModal;