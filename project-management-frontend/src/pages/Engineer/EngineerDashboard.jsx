import React, { useState, useEffect } from 'react';
import axios from 'axios'; 
import { Clock, Layout, RefreshCcw, AlertTriangle } from 'lucide-react';
import Swal from 'sweetalert2';

const EngineerDashboard = () => {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchMyTasks = async () => {
        const token = localStorage.getItem('token');
        // Double check this port matches your Swagger!
        const backendUrl = 'http://localhost:5084/api/Tasks/my-tasks';
        
        setLoading(true);
        setError(null);
        try {
            const res = await axios.get(backendUrl, {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            console.log("RAW DATA FROM API:", res.data);
            
            // Ensure data is an array before setting state
            if (Array.isArray(res.data)) {
                setTasks(res.data);
            } else {
                setTasks([]);
                setError("API returned success, but data was not a list.");
            }
        } catch (err) {
            console.error("CONNECTION ERROR:", err);
            setError(err.message || "Could not connect to server");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMyTasks();
    }, []);

    if (loading) return <div style={styles.loader}>Fetching Tasks...</div>;

    return (
        <div style={styles.container}>
            <header style={styles.header}>
                <h1 style={styles.title}>Engineer Workspace</h1>
                <p style={styles.subtitle}>Tasks for Sam (ID: 1002)</p>
                {error && <div style={{color: 'red', marginTop: '10px'}}><AlertTriangle size={16}/> {error}</div>}
            </header>

            <div style={styles.grid}>
                {tasks.length > 0 ? tasks.map(task => (
                    <div key={task.id} style={styles.card}>
                        {/* We use || to handle cases where the property names might be different */}
                        <div style={styles.projectTag}>Project ID: {task.projectId || "N/A"}</div>
                        <h3 style={styles.taskTitle}>{task.title || "No Title"}</h3>
                        <p style={styles.taskDesc}>{task.description || "No Description"}</p>
                        
                        <div style={styles.footer}>
                            <div style={{...styles.status, color: '#3b82f6'}}>
                                <Clock size={14} /> {task.status || "To Do"}
                            </div>
                        </div>
                    </div>
                )) : (
                    <div style={styles.empty}>
                        <Layout size={48} color="#cbd5e1" />
                        <p>No tasks showing up.</p>
                        <button onClick={fetchMyTasks} style={styles.updateBtn}>Try Refreshing</button>
                    </div>
                )}
            </div>
        </div>
    );
};

const styles = {
    container: { padding: '40px', maxWidth: '1000px', margin: '0 auto' },
    header: { marginBottom: '40px' },
    title: { fontSize: '28px', fontWeight: '800', color: '#1e293b' },
    subtitle: { color: '#64748b' },
    grid: { display: 'grid', gridTemplateColumns: '1fr', gap: '20px' },
    card: { background: 'white', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0' },
    projectTag: { fontSize: '11px', fontWeight: '700', color: '#2563eb', marginBottom: '8px' },
    taskTitle: { fontSize: '18px', fontWeight: '700', marginBottom: '8px' },
    taskDesc: { color: '#475569', fontSize: '14px', marginBottom: '20px' },
    footer: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f1f5f9', paddingTop: '15px' },
    status: { display: 'flex', alignItems: 'center', gap: '5px', fontSize: '13px', fontWeight: '600' },
    updateBtn: { background: '#f1f5f9', border: 'none', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer' },
    empty: { textAlign: 'center', padding: '50px', color: '#94a3b8' },
    loader: { textAlign: 'center', padding: '100px' }
};

export default EngineerDashboard;