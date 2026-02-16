import React, { useState, useEffect } from 'react';
import api from '../../api/api';
import Swal from 'sweetalert2';
import { Users, Briefcase, CheckCircle, AlertCircle } from 'lucide-react';

const BuildTeam = () => {
    const [engineers, setEngineers] = useState([]);
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            // Using the specific engineers endpoint for better RBAC/Performance
            const [engRes, projRes] = await Promise.all([
                api.get('/Users/engineers'), 
                api.get('/Projects/all')
            ]);
            
            setEngineers(engRes.data);
            setProjects(projRes.data);
        } catch (err) {
            console.error("Fetch error:", err);
            Swal.fire('Error', 'Could not load team or project data', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleAssign = async (userId, projectId) => {
        if (!projectId) return;

        try {
            // Sending projectId as a raw JSON integer to match [FromBody] int projectId
            await api.patch(`/Users/assign-to-project/${userId}`, 
                parseInt(projectId), 
                { headers: { 'Content-Type': 'application/json' } }
            );

            Swal.fire({
                title: 'Assigned!',
                text: 'Engineer successfully added to the project.',
                icon: 'success',
                timer: 1500,
                showConfirmButton: false
            });
            
            fetchData(); // Refresh to show new Project Name on the card
        } catch (err) {
            console.error("Assignment error:", err.response?.data);
            Swal.fire('Error', err.response?.data || 'Assignment failed', 'error');
        }
    };

    if (loading) return <div style={styles.loader}>Loading Team Builder...</div>;

    return (
        <div style={styles.container}>
            <header style={styles.header}>
                <h1 style={styles.title}><Users size={32} color="#2563eb" /> Team Builder</h1>
                <p style={styles.subtitle}>Assign available Engineers to active Projects.</p>
            </header>

            <div style={styles.grid}>
                {engineers.map(eng => (
                    <div key={eng.id} style={styles.card}>
                        <div style={styles.info}>
                            <h3 style={styles.name}>{eng.fullName}</h3>
                            <p style={styles.email}>{eng.email}</p>
                            
                            <div style={{
                                ...styles.statusBadge, 
                                backgroundColor: eng.projectName !== 'Unassigned' ? '#ecfdf5' : '#eff6ff',
                                color: eng.projectName !== 'Unassigned' ? '#059669' : '#2563eb'
                            }}>
                                {eng.projectName !== 'Unassigned' ? (
                                    <span style={styles.badgeContent}><Briefcase size={12}/> {eng.projectName}</span>
                                ) : (
                                    <span style={styles.badgeContent}>🟢 Available</span>
                                )}
                            </div>
                        </div>

                        <div style={styles.action}>
                            <label style={styles.label}>Move/Assign to Project:</label>
                            <select 
                                style={styles.select}
                                onChange={(e) => handleAssign(eng.id, e.target.value)}
                                value={eng.projectId || ""}
                            >
                                <option value="" disabled>Select Project...</option>
                                {projects.map(p => (
                                    <option key={p.id} value={p.id}>
                                        {p.projectName || p.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                ))}
            </div>
            
            {engineers.length === 0 && (
                <div style={styles.emptyState}>
                    <AlertCircle size={48} color="#94a3b8" />
                    <p>No engineers found to assign.</p>
                </div>
            )}
        </div>
    );
};

const styles = {
    container: { padding: '40px', background: '#6687a8', minHeight: '100vh' },
    header: { marginBottom: '35px' },
    title: { display: 'flex', alignItems: 'center', gap: '12px', fontSize: '28px', color: '#1e293b', marginBottom: '8px' },
    subtitle: { color: '#ffffff', fontSize: '16px' },
    grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '25px' },
    card: { 
        background: 'white', 
        padding: '24px', 
        borderRadius: '16px', 
        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)', 
        border: '1px solid #e2e8f0',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between'
    },
    name: { margin: '0 0 4px 0', fontSize: '18px', fontWeight: '700', color: '#1e293b' },
    email: { margin: '0 0 16px 0', fontSize: '14px', color: '#64748b' },
    statusBadge: { 
        fontSize: '12px', 
        fontWeight: '600', 
        padding: '6px 12px', 
        borderRadius: '8px', 
        display: 'inline-block',
        marginBottom: '20px'
    },
    badgeContent: { display: 'flex', alignItems: 'center', gap: '6px' },
    label: { fontSize: '12px', fontWeight: '600', color: '#94a3b8', marginBottom: '8px', display: 'block' },
    select: { 
        width: '100%', 
        padding: '10px', 
        borderRadius: '8px', 
        border: '1px solid #cbd5e1', 
        background: '#fff',
        fontSize: '14px',
        outline: 'none',
        cursor: 'pointer'
    },
    loader: { marginLeft: '280px', padding: '100px', textAlign: 'center', fontSize: '18px', color: '#64748b' },
    emptyState: { textAlign: 'center', marginTop: '100px', color: '#64748b' }
};

export default BuildTeam;