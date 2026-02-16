import React, { useState, useEffect } from 'react';
import api from '../../api/api';
import Swal from 'sweetalert2';

const ProjectLifecycle = () => {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    
    const [formData, setFormData] = useState({
        projectName: '',
        description: '',
        status: 'Planning'
    });

    // We define a wrapper we can call from anywhere
    const refreshData = async () => {
        try {
            const res = await api.get('/Projects/all');
            setProjects(res.data);
            setLoading(false);
        } catch (error) {
            console.error("Fetch error:", error);
            setLoading(false);
        }
    };

    useEffect(() => {
        // By using an async IIFE inside the effect, 
        // we satisfy the "callback" requirement 100%
        const init = async () => {
            await refreshData();
        };
        
        init();
    }, []); // No dependencies = no cascading render loop

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            await api.post('/Projects/create', formData);
            Swal.fire('Success', 'Project created!', 'success');
            setShowModal(false);
            setFormData({ projectName: '', description: '', status: 'Planning' });
            refreshData(); 
        } catch (error) {
            console.error("Create error:", error);
            Swal.fire('Error', 'Could not create project', 'error');
        }
    };

    const handleStartProject = async (id) => {
        try {
            await api.put(`/Projects/start/${id}`);
            Swal.fire('Started!', 'Project is now In Progress', 'success');
            refreshData();
        } catch (error) {
            console.error("Update error:", error);
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <div>
                    <h1 style={styles.title}>🏗️ Project Lifecycle</h1>
                    <p style={styles.subtitle}>Manager Tool: Create and start projects</p>
                </div>
                <button style={styles.btnCreate} onClick={() => setShowModal(true)}>
                    + New Project
                </button>
            </div>

            <div style={styles.grid}>
                {loading ? (
                    <p>Loading projects from database...</p>
                ) : projects.length > 0 ? (
                    projects.map((p) => (
                        <div key={p.id} style={styles.card}>
                            <div style={styles.cardHeader}>
                                <span style={{
                                    ...styles.statusBadge,
                                    backgroundColor: p.status === 'Active' ? '#dcfce7' : '#fef9c3'
                                }}>{p.status}</span>
                            </div>
                            <h3 style={styles.pName}>{p.projectName}</h3>
                            <p style={styles.pDesc}>{p.description || 'No description'}</p>
                            
                            <div style={styles.actions}>
                                {p.status === 'Planning' && (
                                    <button 
                                        onClick={() => handleStartProject(p.id)}
                                        style={styles.btnStart}
                                    >
                                        Start Project
                                    </button>
                                )}
                                <button style={styles.btnDetails}>View Details</button>
                            </div>
                        </div>
                    ))
                ) : (
                    <p>No projects found. Use the button above to create one.</p>
                )}
            </div>

            {showModal && (
                <div style={styles.overlay}>
                    <div style={styles.modal}>
                        <h3 style={{ marginTop: 0 }}>Initiate New Project</h3>
                        <form onSubmit={handleCreate}>
                            <label style={styles.label}>Project Name</label>
                            <input 
                                style={styles.input}
                                placeholder="Enter name"
                                required
                                value={formData.projectName}
                                onChange={(e) => setFormData({...formData, projectName: e.target.value})}
                            />
                            <label style={styles.label}>Description</label>
                            <textarea 
                                style={{...styles.input, height: '80px'}}
                                placeholder="Describe the goal"
                                value={formData.description}
                                onChange={(e) => setFormData({...formData, description: e.target.value})}
                            />
                            <div style={styles.modalBtns}>
                                <button type="button" onClick={() => setShowModal(false)} style={styles.btnCancel}>Cancel</button>
                                <button type="submit" style={styles.btnSubmit}>Create</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

const styles = {
    container: { padding: '20px' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' },
    title: { margin: 0, color: '#1e293b' },
    subtitle: { color: '#64748b', fontSize: '14px' },
    btnCreate: { background: '#2563eb', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' },
    grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' },
    card: { background: 'white', padding: '20px', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', border: '1px solid #e2e8f0' },
    cardHeader: { marginBottom: '10px' },
    statusBadge: { padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold', color: '#1e293b' },
    pName: { margin: '0 0 10px 0', color: '#0f172a' },
    pDesc: { fontSize: '14px', color: '#475569', minHeight: '40px' },
    actions: { marginTop: '20px', display: 'flex', gap: '10px' },
    btnStart: { flex: 1, background: '#10b981', color: 'white', border: 'none', padding: '8px', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' },
    btnDetails: { flex: 1, background: '#f1f5f9', color: '#475569', border: 'none', padding: '8px', borderRadius: '6px', cursor: 'pointer' },
    overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 },
    modal: { background: 'white', padding: '30px', borderRadius: '16px', width: '400px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' },
    label: { fontSize: '13px', fontWeight: '600', color: '#64748b', display: 'block', marginBottom: '5px' },
    input: { width: '100%', padding: '12px', marginBottom: '15px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' },
    modalBtns: { display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' },
    btnCancel: { background: '#f1f5f9', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer' },
    btnSubmit: { background: '#2563eb', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }
};

export default ProjectLifecycle;