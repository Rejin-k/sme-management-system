import React, { useContext } from 'react';
import { Nav } from 'react-bootstrap';
import { Link, useLocation } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import features from '../features';

const Sidebar = () => {
    const { user } = useContext(AuthContext);
    const location = useLocation();

    // Helper to check if user can view a module
    const canView = (moduleSlug) => {
        if (!user) return false;
        if (user.role === 'ADMIN' || user.role === 'SUPER_ADMIN') return true;
        if (user.permissions === 'ALL') return true;

        const perms = user.permissions || {};
        return perms[moduleSlug]?.can_view === true;
    };

    return (
        <div className="sidebar-container">
            <div className="sidebar-brand">
                {/* BRANDING UPDATE */}
                <span className="text-primary me-2">●</span> Green Space
            </div>

            <Nav className="sidebar-nav">
                <Link to="/" className={`nav-item text-decoration-none ${location.pathname === '/' ? 'active' : ''}`}>
                    <div className="nav-icon">🏠</div>
                    <span>Dashboard</span>
                </Link>

                <div className="nav-header">MODULES</div>

                {features.map((feature) => {
                    if (!canView(feature.api_slug)) return null;

                    const isActive = location.pathname.includes(`/feature/${feature.name}`);

                    return (
                        <Link
                            to={`/feature/${feature.name}`}
                            key={feature._id}
                            className={`nav-item text-decoration-none ${isActive ? 'active' : ''}`}
                        >
                            <div className="nav-icon">
                                {/* Icons can be replaced with SVGs for "Work Class" look */}
                                {feature.name === 'Inventory' && '📦'}
                                {feature.name === 'Sales' && '📈'}
                                {feature.name === 'Employee' && '👥'}
                                {feature.name === 'Purchase' && '🛒'}
                                {feature.name === 'Supplier' && '🚚'}
                                {feature.name === 'Customer' && '👤'}
                                {feature.name === 'Ledger' && '📊'}
                            </div>
                            <span>{feature.name}</span>
                        </Link>
                    );
                })}

                <div className="nav-header">SYSTEM</div>
                <Link to="/profile" className={`nav-item text-decoration-none ${location.pathname === '/profile' ? 'active' : ''}`}>
                    <div className="nav-icon">⚙️</div>
                    <span>Settings</span>
                </Link>
            </Nav>
        </div>
    );
};

export default Sidebar;