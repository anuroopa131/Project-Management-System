import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import Swal from 'sweetalert2';

const Sidebar = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const role = localStorage.getItem('role');

    const isActive = (path) => location.pathname === path;

    const handleLogout = () => {
        Swal.fire({
            title: 'Logout Account?',
            text: "You will need to login again to access your dashboard.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            confirmButtonText: 'Yes, Logout'
        }).then((result) => {
            if (result.isConfirmed) {
                localStorage.clear();
                navigate('/login');
                window.location.reload();
            }
        });
    };

    const getLinkStyle = (path) => ({
        ...styles.link,
        backgroundColor: isActive(path) ? 'rgba(59, 130, 246, 0.1)' : 'transparent',
        color: isActive(path) ? '#3b82f6' : '#94a3b8',
        fontWeight: isActive(path) ? '600' : '400',
    });

    return (
        <div style={styles.sidebar}>
            <div>
                <div style={styles.brand}>
                    <div style={styles.logoIcon}>PM</div>
                    <h2 style={styles.logoText}>ProManager</h2>
                </div>
                
                <div style={styles.roleBadgeContainer}>
                    <span style={styles.roleBadge}>{role || 'Unauthorized'}</span>
                </div>
                
                <hr style={styles.divider} />
                
                <nav style={styles.nav}>
                    <Link to="/dashboard" style={getLinkStyle('/dashboard')}>📊 Dashboard</Link>
                    
                    {/* ADMIN SECTION */}
                    {role === 'Admin' && (
                        <>
                            <div style={styles.sectionTitle}>System Admin</div>
                            <Link to="/admin/users" style={getLinkStyle('/admin/users')}>👥 User Control</Link>
                            <Link to="/admin/projects" style={getLinkStyle('/admin/projects')}>👁️ Oversight</Link>
                        </>
                    )}

                    {/* MANAGER SECTION */}
                    {role === 'Manager' && (
                        <>
                            <div style={styles.sectionTitle}>Management</div>
                            <Link to="/manager/projects" style={getLinkStyle('/manager/projects')}>📁 Project Hub</Link>
                            <Link to="/manager/build-team" style={getLinkStyle('/manager/build-team')}>👥 Build Teams</Link>
                        </>
                    )}

                  
{/* TEAM LEAD SECTION */}
{role === 'Team-Lead' && (
    <>
        <div style={styles.sectionTitle}>Leadership</div>
        <Link to="/teamlead/projects" style={getLinkStyle('/teamlead/projects')}>🏗️ My Projects</Link>
        {/* Updated path here */}
        <Link to="/teamlead/team-feed" style={getLinkStyle('/teamlead/team-feed')}>📢 Team Activity</Link> 
    </>
)}

                    {/* ENGINEER / WORK SECTION */}
                    {(role === 'Engineer') && (
                        <>
                            <div style={styles.sectionTitle}>My Work</div>
                            <Link to="/my-tasks" style={getLinkStyle('/my-tasks')}>📋 My Tasks</Link>
                        </>
                    )}
                </nav>
            </div>

            <button onClick={handleLogout} style={styles.logoutBtn}>🚪 Logout</button>
        </div>
    );
};

// ... (Keep your existing styles object exactly as it is)
const styles = {
    sidebar: { width: '280px', height: '100vh', background: '#0f172a', color: '#f8fafc', padding: '30px 20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', position: 'fixed', left: 0, top: 0, boxSizing: 'border-box' },
    brand: { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' },
    logoIcon: { width: '38px', height: '38px', background: '#3b82f6', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '18px' },
    logoText: { fontSize: '22px', margin: 0, letterSpacing: '-0.5px', fontWeight: '700' },
    roleBadgeContainer: { marginBottom: '25px' },
    roleBadge: { fontSize: '10px', background: 'rgba(59, 130, 246, 0.15)', color: '#60a5fa', padding: '4px 10px', borderRadius: '6px', textTransform: 'uppercase', fontWeight: 'bold' },
    divider: { borderColor: '#1e293b', marginBottom: '20px', opacity: 0.5, borderStyle: 'solid' },
    sectionTitle: { fontSize: '11px', color: '#475569', textTransform: 'uppercase', margin: '25px 0 10px 5px', letterSpacing: '1.5px', fontWeight: '600' },
    nav: { display: 'flex', flexDirection: 'column', gap: '6px' },
    link: { textDecoration: 'none', padding: '12px 16px', borderRadius: '10px', transition: 'all 0.3s ease', fontSize: '15px', display: 'block' },
    logoutBtn: { background: 'rgba(239, 68, 68, 0.1)', color: '#f87171', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '12px', borderRadius: '12px', fontWeight: '600', cursor: 'pointer', transition: '0.2s' }
}

export default Sidebar;