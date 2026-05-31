import React, { useContext } from 'react'; // 1. Import useContext
import { Link } from 'react-router-dom';
import features from '../features';
import AuthContext from '../context/AuthContext'; // 2. Import AuthContext

const HomeScreen = () => {
    const { user } = useContext(AuthContext); // 3. Get User info

    const canView = (moduleSlug) => {
        if (!user) return false;

        // 1. ADMIN OVERRIDE: Check the role directly from the token
        if (user.role === 'ADMIN' || user.role === 'SUPER_ADMIN') return true;

        // 2. TOKEN OVERRIDE: Check if the permissions flag is set to 'ALL'
        if (user.permissions === 'ALL') return true;

        // 3. SPECIFIC CHECK: Ensure we are checking the correct slug
        const perms = user.permissions || {};
        return perms[moduleSlug]?.can_view === true;
    };

    return (
        <div className="dashboard-wrapper">
            <div className="dashboard-content">
                <div className="text-center mb-5">
                    <h1 className="dashboard-title">Welcome to Green Space</h1>
                    <p className="dashboard-subtitle">Select a module to get started</p>
                </div>

                {/* The Grid */}
                <div className="dashboard-grid">
                    {features
                        .filter(feature => canView(feature.api_slug)) // 4. Filter features based on permissions
                        .map((feature) => (
                            <Link
                                to={`/feature/${feature.name}`}
                                key={feature._id || feature.name}
                                style={{ textDecoration: 'none' }}
                            >
                                <div className="modern-card">
                                    <div className="icon-container">
                                        {feature.image ? (
                                            <img
                                                src={feature.image}
                                                alt={feature.name}
                                                className="dashboard-icon-img"
                                                style={{ maxHeight: '40px', width: 'auto' }}
                                            />
                                        ) : (
                                            <span style={{ fontSize: '2rem' }}>📂</span>
                                        )}
                                    </div>
                                    <h3 className="card-title">{feature.name}</h3>
                                </div>
                            </Link>
                        ))}
                </div>
            </div>
        </div>
    );
};

export default HomeScreen;