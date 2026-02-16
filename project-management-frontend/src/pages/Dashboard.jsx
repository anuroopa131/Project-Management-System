import React, { useState, useEffect } from 'react';
import api from '../api/api';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
    const [stats, setStats] = useState({ users: 0, projects: 0, tasks: 0 });
    const [userRole, setUserRole] = useState(""); // Store the role
    const navigate = useNavigate();

    useEffect(() => {
        // 1. Get role from token
        const token = localStorage.getItem('token');
        if (token) {
            try {
                const payload = JSON.parse(atob(token.split('.')[1]));
                // Note: Using the long schema name we found in Sam's token earlier
                const role = payload["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"];
                setUserRole(role);
            } catch (e) { console.error("Token error", e); }
        }

        // 2. Fetch General Stats (Seen by everyone)
        const fetchStats = async () => {
            try {
                const [uRes, pRes] = await Promise.all([
                    api.get('/Users/all'),
                    api.get('/Projects/all')
                ]);
                setStats({
                    users: uRes.data.length,
                    projects: pRes.data.length,
                    tasks: 0 
                });
            } catch (err) {
                console.error("Error fetching dashboard stats", err);
            }
        };
        fetchStats();
    }, []);

    return (
        <div style={styles.dashboardWrapper}>
            <header style={styles.header}>
                <h1 style={styles.title}>System Overview</h1>
                <p style={styles.subtitle}>Welcome back! You are logged in as <b>{userRole}</b>.</p>
            </header>

            {/* Stats Cards (Seen by EVERYONE) */}
            <div style={styles.statsGrid}>
                <div style={styles.statCard}>
                    <div style={{...styles.iconBox, backgroundColor: '#eef2ff', color: '#6366f1'}}>👥</div>
                    <div>
                        <p style={styles.statLabel}>Total Resources</p>
                        <h2 style={styles.statValue}>{stats.users}</h2>
                    </div>
                </div>

                <div style={styles.statCard}>
                    <div style={{...styles.iconBox, backgroundColor: '#f0fdf4', color: '#22c55e'}}>🏗️</div>
                    <div>
                        <p style={styles.statLabel}>Active Projects</p>
                        <h2 style={styles.statValue}>{stats.projects}</h2>
                    </div>
                </div>
            </div>

            {/* Action Section (ROLE BASED) */}
            <div style={styles.actionSection}>
                <h3 style={styles.sectionTitle}>Available Actions</h3>
                <div style={styles.actionGrid}>
                    
                    {/* Only Admin sees User Controls */}
                    {userRole === "Admin" && (
                        <button onClick={() => navigate('/admin/users')} style={styles.actionCard}>
                            <h4>User Controls</h4>
                            <p>Manage roles & status</p>
                        </button>
                    )}

                    {/* Admin and Manager see Project Board */}
                    {(userRole === "Admin" || userRole === "Manager") && (
                        <button onClick={() => navigate('/admin/projects')} style={styles.actionCard}>
                            <h4>Project Board</h4>
                            <p>Track project lifecycle</p>
                        </button>
                    )}

                    {/* Manager see Team Builder */}
                    {(userRole === "Manager" ) && (
                        <button onClick={() => navigate('/manager/build-team')} style={styles.actionCard}>
                            <h4>Team Builder</h4>
                            <p>Assign lead & engineers</p>
                        </button>
                    )}

                     {/* Team Lead see Assign Tasks */}
                    {(userRole === "Team-Lead" ) && (
                        <button onClick={() => navigate('/teamlead/projects')} style={styles.actionCard}>
                            <h4>Assign Tasks </h4>
                            <p>Tasks for Engineers</p>
                        </button>
                    )}

                    {/* Engineer sees Workspace */}
                    {userRole === "Engineer" && (
                        <button onClick={() => navigate('/my-tasks')} style={{...styles.actionCard, borderColor: '#22c55e'}}>
                            <h4 style={{color: '#16a34a'}}>Go to My Tasks</h4>
                            <p>View and update your assignments</p>
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

// ... keep your styles the same ...
const styles = {
    dashboardWrapper: { padding: '40px', minHeight: '100vh', backgroundColor: '#6687a8' },
    header: { marginBottom: '30px' },
    title: { fontSize: '2rem', color: '#0f172a', margin: 0 },
    subtitle: { color: '#ffffff', marginTop: '5px' },
    statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px', marginBottom: '40px' },
    statCard: { backgroundColor: '#ffffff', padding: '24px', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '20px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' },
    iconBox: { width: '56px', height: '56px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' },
    statLabel: { color: '#08101c', fontSize: '0.875rem', fontWeight: '600', margin: 0 },
    statValue: { fontSize: '1.875rem', color: '#0b1423', margin: '4px 0 0 0' },
    actionSection: { marginTop: '40px' },
    sectionTitle: { fontSize: '1.25rem', color: '#0c1b33', marginBottom: '20px' },
    actionGrid: { display: 'flex', gap: '20px', flexWrap: 'wrap' },
    actionCard: { flex: '1', minWidth: '200px', padding: '20px', backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', textAlign: 'left', cursor: 'pointer', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }
};

export default Dashboard;