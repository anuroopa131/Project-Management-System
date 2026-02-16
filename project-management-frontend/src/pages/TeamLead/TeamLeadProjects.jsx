import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/api';
import { Briefcase, ArrowRight, AlertCircle, Loader2 } from 'lucide-react';
import Swal from 'sweetalert2';

const TeamLeadProjects = () => {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        fetchMyProjects();
    }, []);

    const fetchMyProjects = async () => {
        setLoading(true);
        try {
            // Calling the optimized backend endpoint we created
            const res = await api.get('/Projects/my-led-projects');
            setProjects(res.data);
        } catch (error) {
            console.error("Error fetching projects:", error);
            Swal.fire({
                icon: 'error',
                title: 'Access Denied',
                text: 'Could not load your assigned projects. Please check your permissions.',
            });
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div style={styles.centerContainer}>
                <Loader2 size={40} className="animate-spin" color="#2563eb" />
                <p style={{ marginTop: '10px', color: '#64748b' }}>Loading your workspace...</p>
            </div>
        );
    }

    return (
        <div style={styles.container}>
            <header style={styles.header}>
                <div style={styles.headerText}>
                    <h1 style={styles.title}>My Led Projects</h1>
                    <p style={styles.subtitle}>
                        Manage tasks and track engineer progress for projects under your leadership.
                    </p>
                </div>
            </header>

            <div style={styles.grid}>
                {projects.length > 0 ? (
                    projects.map((project) => (
                        <div key={project.id} style={styles.card}>
                            <div style={styles.cardHeader}>
                                <div style={styles.iconBox}>
                                    <Briefcase size={22} color="#2563eb" />
                                </div>
                                <span style={{
                                    ...styles.statusBadge,
                                    backgroundColor: project.status === 'Active' ? '#dcfce7' : '#f1f5f9',
                                    color: project.status === 'Active' ? '#166534' : '#475569'
                                }}>
                                    {project.status || 'Active'}
                                </span>
                            </div>

                            <h3 style={styles.projectTitle}>{project.projectName}</h3>
                            <p style={styles.projectDesc}>
                                {project.description || "No description provided for this project."}
                            </p>
                            
                            <div style={styles.cardFooter}>
                                <button 
                                    onClick={() => navigate(`/teamlead/tasks/${project.id}`)}
                                    style={styles.btnManage}
                                >
                                    Manage Team & Tasks 
                                    <ArrowRight size={18} style={{ marginLeft: '8px' }} />
                                </button>
                            </div>
                        </div>
                    ))
                ) : (
                    <div style={styles.emptyState}>
                        <AlertCircle size={48} color="#94a3b8" />
                        <h3 style={{ marginTop: '15px', color: '#1e293b' }}>No Projects Found</h3>
                        <p>You haven't been assigned as a Lead to any projects yet.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

const styles = {
    container: { 
        padding: '40px', 
        background: '#6687a8', 
        minHeight: '100vh' 
    },
    header: { 
        marginBottom: '40px',
        borderBottom: '1px solid #e2e8f0',
        paddingBottom: '20px'
    },
    title: { 
        fontSize: '32px', 
        fontWeight: '800', 
        color: '#0f172a', 
        margin: 0 
    },
    subtitle: { 
        color: '#ffffff', 
        fontSize: '16px', 
        marginTop: '8px' 
    },
    grid: { 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', 
        gap: '25px' 
    },
    card: {
        background: '#ffffff',
        borderRadius: '20px',
        padding: '28px',
        border: '1px solid #e2e8f0',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
        display: 'flex',
        flexDirection: 'column',
        transition: 'transform 0.2s ease',
    },
    cardHeader: { 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        marginBottom: '20px' 
    },
    iconBox: { 
        width: '48px', 
        height: '48px', 
        background: '#eff6ff', 
        borderRadius: '12px', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center' 
    },
    statusBadge: { 
        padding: '6px 14px', 
        borderRadius: '20px', 
        fontSize: '12px', 
        fontWeight: '700',
        textTransform: 'uppercase'
    },
    projectTitle: { 
        fontSize: '22px', 
        fontWeight: '700', 
        color: '#1e293b', 
        marginBottom: '12px' 
    },
    projectDesc: { 
        color: '#64748b', 
        fontSize: '14px', 
        lineHeight: '1.6', 
        marginBottom: '30px', 
        flex: 1 
    },
    btnManage: {
        width: '100%',
        padding: '14px',
        background: '#2563eb',
        color: 'white',
        border: 'none',
        borderRadius: '12px',
        fontWeight: '600',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'background 0.2s',
        fontSize: '15px'
    },
    centerContainer: { 
        display: 'flex', 
        flexDirection: 'column',
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        marginLeft: '280px'
    },
    emptyState: { 
        textAlign: 'center', 
        gridColumn: '1/-1', 
        padding: '80px', 
        background: '#fff', 
        borderRadius: '24px', 
        border: '2px dashed #e2e8f0',
        color: '#64748b' 
    }
};

export default TeamLeadProjects;