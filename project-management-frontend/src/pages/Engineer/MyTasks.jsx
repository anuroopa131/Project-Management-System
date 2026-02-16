import React, { useState, useEffect } from 'react';
import api from '../../api/api';
import Swal from 'sweetalert2';
import { ClipboardList, Send, Clock, Calendar, AlertCircle } from 'lucide-react';

const MyTasks = () => {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchMyTasks();
    }, []);

    const fetchMyTasks = async () => {
        try {
            const res = await api.get('/Tasks/my-tasks');
            setTasks(res.data);
        } catch (err) {
            console.error("Error fetching tasks", err);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateProgress = async (taskId, currentStatus) => {
        const { value: formValues } = await Swal.fire({
            title: 'Update Progress',
            html:
                `<label style="font-size:14px; color:#64748b">Current Status</label>` +
                `<select id="swal-status" class="swal2-input">
                    <option value="To Do" ${currentStatus === 'To Do' ? 'selected' : ''}>To Do</option>
                    <option value="In Progress" ${currentStatus === 'In Progress' ? 'selected' : ''}>In Progress</option>
                    <option value="Review" ${currentStatus === 'Review' ? 'selected' : ''}>Ready for Review</option>
                </select>` +
                `<label style="font-size:14px; color:#64748b">Progress Report</label>` +
                '<textarea id="swal-report" class="swal2-textarea" placeholder="Describe your work or blockers..."></textarea>',
            focusConfirm: false,
            showCancelButton: true,
            confirmButtonText: 'Submit to Team Lead',
            preConfirm: () => {
                return {
                    status: document.getElementById('swal-status').value,
                    progressReport: document.getElementById('swal-report').value
                }
            }
        });

        if (formValues) {
            try {
                await api.patch(`/Tasks/update-progress/${taskId}`, formValues);
                Swal.fire('Submitted!', 'Your status has been updated. If marked "Review", your TL will be notified.', 'success');
                fetchMyTasks();
            } catch (err) {
                Swal.fire('Error', 'Update failed', 'error');
            }
        }
    };

    if (loading) return <div style={styles.loader}>Loading your tasks...</div>;

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h1 style={{color: 'white', display: 'flex', alignItems: 'center', gap: '10px'}}>
                    <ClipboardList /> My Assigned Tasks
                </h1>
                <p style={{color: '#cbd5e1'}}>Move tasks to "Review" once finished for Team Lead approval.</p>
            </div>

            <div style={styles.grid}>
                {tasks.map(task => {
                    const isOverdue = new Date(task.dueDate) < new Date() && task.status !== "Done";
                    return (
                        <div key={task.id} style={{
                            ...styles.card,
                            borderTop: isOverdue ? '4px solid #ef4444' : '4px solid transparent'
                        }}>
                            <div style={styles.cardHeader}>
                                <span style={{...styles.badge, backgroundColor: getStatusColor(task.status)}}>
                                    {task.status}
                                </span>
                                <small style={styles.time}>
                                    <Calendar size={12}/> Due: {new Date(task.dueDate).toLocaleDateString()}
                                </small>
                            </div>
                            
                            <h3 style={{margin: '10px 0'}}>{task.title}</h3>
                            <p style={styles.desc}>{task.description}</p>
                            
                            {task.progressReport && (
                                <div style={styles.reportBox}>
                                    <strong>Last Log:</strong>
                                    <p style={{margin: '5px 0'}}>"{task.progressReport}"</p>
                                </div>
                            )}

                            {isOverdue && (
                                <div style={{color: '#ef4444', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '15px'}}>
                                    <AlertCircle size={14} /> This task is past the deadline!
                                </div>
                            )}

                            {task.status !== "Done" ? (
                                <button 
                                    onClick={() => handleUpdateProgress(task.id, task.status)}
                                    style={styles.btnUpdate}
                                >
                                    <Send size={16} /> Update Progress
                                </button>
                            ) : (
                                <div style={styles.donePlaceholder}>✅ Task Finalized by TL</div>
                            )}
                        </div>
                    );
                })}
            </div>

            {tasks.length === 0 && <div style={styles.empty}>No tasks assigned to you yet! 🚀</div>}
        </div>
    );
};

const getStatusColor = (status) => {
    switch (status) {
        case 'Review': return '#f59e0b';
        case 'In Progress': return '#3b82f6';
        case 'Done': return '#22c55e';
        default: return '#64748b';
    }
};

const styles = {
    container: {padding: '40px', background: '#6687a8', minHeight: '100vh' },
    header: { marginBottom: '30px' },
    grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' },
    card: { background: 'white', padding: '20px', borderRadius: '12px', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', display: 'flex', flexDirection: 'column' },
    cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
    badge: { color: 'white', padding: '4px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 'bold', textTransform: 'uppercase' },
    time: { color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: '500' },
    desc: { color: '#475569', fontSize: '14px', marginBottom: '15px', flex: 1 },
    reportBox: { background: '#f8fafc', padding: '12px', borderRadius: '8px', fontSize: '13px', fontStyle: 'italic', marginBottom: '15px', border: '1px solid #e2e8f0' },
    btnUpdate: { width: '100%', padding: '12px', background: '#2563eb', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontWeight: 'bold', transition: '0.2s' },
    donePlaceholder: { textAlign: 'center', padding: '10px', background: '#f0fdf4', color: '#166534', borderRadius: '8px', fontWeight: '600', fontSize: '14px' },
    empty: { textAlign: 'center', padding: '100px', color: '#94a3b8', fontSize: '18px' },
    loader: { marginLeft: '280px', padding: '100px', color: 'white' }
};

export default MyTasks;