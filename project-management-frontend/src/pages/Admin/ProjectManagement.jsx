import React, { useState, useEffect } from 'react';
import api from '../../api/api';

const ProjectManagement = () => {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);

    // 1. Define the function FIRST
    const fetchProjects = async () => {
        try {
            const res = await api.get('/Projects/all');
            setProjects(res.data);
            setLoading(false);
        } catch (err) {
            console.error("Error fetching projects:", err);
            setLoading(false);
        }
    };

    useEffect(() => {
    let isMounted = true; // Prevents updating state if user leaves page quickly

    const loadData = async () => {
        await fetchProjects();
    };

    loadData();

    return () => { isMounted = false; }; // Cleanup
}, []);

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <div>
                    <h1 style={styles.title}>🔍 Project Oversight (Read-Only)</h1>
                    <p style={styles.subtitle}>Admin view: Monitoring all ongoing organizational projects</p>
                </div>
                {/* REMOVED: Create Project Button (Manager Only Feature) */}
                <div style={styles.statusCount}>
                    Total Projects: <strong>{projects.length}</strong>
                </div>
            </div>

            <div style={styles.tableCard}>
                <table style={styles.table}>
                    <thead>
                        <tr style={styles.theadRow}>
                            <th style={styles.th}>ID</th>
                            <th style={styles.th}>Project Name</th>
                            <th style={styles.th}>Description</th>
                            <th style={styles.th}>Start Date</th>
                            <th style={styles.th}>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan="5" style={styles.loading}>Accessing Database...</td></tr>
                        ) : projects.length > 0 ? (
                            projects.map((p) => (
                                <tr key={p.id} style={styles.tr}>
                                    <td style={styles.td}>{p.id}</td>
                                    <td style={{ ...styles.td, fontWeight: '600', color: '#1e293b' }}>
                                        {p.projectName}
                                    </td>
                                    <td style={styles.td}>{p.description}</td>
                                    <td style={styles.td}>
                                        {p.startDate === "0001-01-01T00:00:00" ? "Not Started" : new Date(p.startDate).toLocaleDateString()}
                                    </td>
                                    <td style={styles.td}>
                                        <span style={{
                                            ...styles.badge,
                                            backgroundColor: p.status === 'Active' ? '#dcfce7' : '#f1f5f9',
                                            color: p.status === 'Active' ? '#166534' : '#475569'
                                        }}>
                                            {p.status}
                                        </span>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr><td colSpan="5" style={styles.noData}>No projects found. Database is currently empty.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const styles = {
    container: { padding: '20px' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', borderBottom: '2px solid #e2e8f0', paddingBottom: '15px' },
    title: { fontSize: '24px', color: '#0f172a', margin: 0 },
    subtitle: { color: '#64748b', fontSize: '14px' },
    statusCount: { backgroundColor: '#f1f5f9', padding: '8px 15px', borderRadius: '8px', color: '#475569' },
    tableCard: { backgroundColor: 'white', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden' },
    table: { width: '100%', borderCollapse: 'collapse', textAlign: 'left' },
    theadRow: { backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0' },
    th: { padding: '15px', color: '#64748b', fontWeight: '600', fontSize: '13px', textTransform: 'uppercase' },
    tr: { borderBottom: '1px solid #f1f5f9', transition: '0.2s' },
    td: { padding: '15px', fontSize: '14px', color: '#475569' },
    badge: { padding: '4px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' },
    loading: { textAlign: 'center', padding: '40px', color: '#64748b' },
    noData: { textAlign: 'center', padding: '40px', color: '#94a3b8' },
};

export default ProjectManagement;