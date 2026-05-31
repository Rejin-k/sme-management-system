import React, { useState, useEffect, useContext } from 'react';
import { useParams } from 'react-router-dom';
import features from '../features';
import { Button, Table } from 'react-bootstrap';
import GenericFormModal from '../components/GenericFormModal';
import axiosInstance from '../api/axios';
import AuthContext from '../context/AuthContext';

function ProductScreen() {
    const { name } = useParams();
    const { user } = useContext(AuthContext);

    const feature = features.find((p) => p.name === name) || {};
    const featureName = feature.name || name || 'Module';
    const apiSlug = feature.api_slug || featureName.toLowerCase();

    // Permissions
    const isAdmin = user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN';
    const perms = (user?.permissions === 'ALL') ? 'ALL' : (user?.permissions?.[apiSlug] || {});

    const canCreate = isAdmin || perms === 'ALL' || perms.can_create;
    const canEdit = isAdmin || perms === 'ALL' || perms.can_edit;
    const canDelete = isAdmin || perms === 'ALL' || perms.can_delete;

    const [records, setRecords] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [editItem, setEditItem] = useState(null);

    const fetchRecords = async () => {
        if (!apiSlug) return;
        try {
            const response = await axiosInstance.get(`/${apiSlug}/`);
            setRecords(response.data);
        } catch (error) {
            console.error("Error fetching data:", error);
            setRecords([]);
        }
    };

    useEffect(() => {
        setRecords([]);
        fetchRecords();
    }, [apiSlug]);

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure?")) {
            try {
                await axiosInstance.delete(`/${apiSlug}/${id}/`);
                fetchRecords();
            } catch (error) {
                alert("Error deleting item.");
            }
        }
    };

    const handleFormSubmit = async (formData) => {
        const cleanData = { ...formData };
        for (const key in cleanData) { if (cleanData[key] === '') cleanData[key] = null; }

        try {
            if (editItem) await axiosInstance.put(`/${apiSlug}/${editItem.id}/`, cleanData);
            else await axiosInstance.post(`/${apiSlug}/`, cleanData);
            fetchRecords();
            handleClose();
        } catch (error) {
            alert("Error saving data: " + JSON.stringify(error.response?.data || error.message));
        }
    };

    const handleAddNew = () => { setEditItem(null); setShowModal(true); };
    const handleEdit = (item) => { setEditItem(item); setShowModal(true); };
    const handleClose = () => { setShowModal(false); setEditItem(null); };

    const columns = feature.tableColumns || [{ header: 'Name', key: 'name' }];

    return (
        <div className="page-content">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h2 className="fw-bold text-dark mb-1">{featureName}</h2>
                    <p className="text-muted mb-0">Manage your {featureName.toLowerCase()} records.</p>
                </div>

                {canCreate && (
                    <Button variant="primary" onClick={handleAddNew} className="btn-primary">
                        + Add {featureName}
                    </Button>
                )}
            </div>

            {/* --- USE NEW CSS CARD CLASSES --- */}
            <div className="content-card">
                <div className="content-header d-flex justify-content-between align-items-center">
                    <h6 className="mb-0 fw-bold text-uppercase text-secondary" style={{ letterSpacing: '0.05em' }}>
                        All Records
                    </h6>
                    <span className="badge bg-light text-dark border">{records.length} items</span>
                </div>
                <div className="p-0">
                    <Table responsive hover className="mb-0 align-middle">
                        <thead className="bg-light">
                            <tr>
                                {columns.map((col, idx) => (
                                    <th key={idx} className="border-bottom ps-4">{col.header}</th>
                                ))}
                                <th className="border-bottom text-end pe-4">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {records.length > 0 ? (
                                records.map((item, rowIndex) => (
                                    <tr key={rowIndex}>
                                        {columns.map((col, colIndex) => (
                                            <td key={colIndex} className="ps-4 text-dark">
                                                {item[col.key] !== undefined && item[col.key] !== null ? item[col.key] :
                                                    <span className="text-muted">-</span>}
                                            </td>
                                        ))}
                                        <td className="text-end pe-4">
                                            {canEdit && (
                                                <Button
                                                    variant="link"
                                                    size="sm"
                                                    className="text-primary fw-bold p-0 text-decoration-none me-3"
                                                    onClick={() => handleEdit(item)}
                                                >
                                                    Edit
                                                </Button>
                                            )}
                                            {canDelete && (
                                                <Button
                                                    variant="link"
                                                    size="sm"
                                                    className="text-danger fw-bold p-0 text-decoration-none"
                                                    onClick={() => handleDelete(item.id)}
                                                >
                                                    Delete
                                                </Button>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={columns.length + 1} className="text-center py-5 text-muted">
                                        <div className="mb-2" style={{ fontSize: '1.5rem' }}>📭</div>
                                        No records found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </Table>
                </div>
            </div>

            <GenericFormModal
                show={showModal}
                handleClose={handleClose}
                title={editItem ? `Edit ${featureName}` : `Add New ${featureName}`}
                fields={feature.formFields || []}
                initialData={editItem}
                onSubmit={handleFormSubmit}
            />
        </div>
    );
}

export default ProductScreen;