import React, { useState, useEffect } from 'react';
import api from '../../api/api';
import { MessageSquare, Clock, User, CheckCircle, AlertCircle, Eye } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const TeamFeed = () => {
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        fetchActivity();
    }, []);

  const fetchActivity = async () => {
    try {
        // This MUST match the string in the [HttpGet("...")] attribute
        const res = await api.get('/Tasks/all-tasks'); 
        
        const reportedTasks = res.data
            .filter(t => t.progressReport) 
            .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
        
        setActivities(reportedTasks);
    } catch (err) {
        console.error("Error fetching feed", err);
    } finally {
        setLoading(false);
    }
};

    if (loading) return <div style={styles.loader}>Loading team activity...</div>;

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <div style={{display: 'flex', alignItems: 'center', gap: '15px'}}>
                    <MessageSquare size={32} color="#2563eb"/>
                    <div>
                        <h1 style={{margin: 0, fontSize: '24px'}}>Team Activity Feed</h1>
                        <p style={{margin: 0, color: '#ffffff'}}>Live updates and review requests from your engineers.</p>
                    </div>
                </div>
            </div>

            <div style={styles.timeline}>
                {activities.map((task, index) => {
                    const isReview = task.status === 'Review';
                    const isOverdue = new Date(task.dueDate) < new Date() && task.status !== "Done";

                    return (
                        <div key={task.id} style={styles.timelineItem}>
                            <div style={styles.iconColumn}>
                                <div style={{
                                    ...styles.iconCircle, 
                                    background: isReview ? '#f59e0b' : '#3b82f6'
                                }}>
                                    <User size={18} color="white" />
                                </div>
                                {index !== activities.length - 1 && <div style={styles.line}></div>}
                            </div>

                            <div style={{
                                ...styles.contentCard,
                                borderLeft: isReview ? '4px solid #f59e0b' : '1px solid #f1f5f9'
                            }}>
                                <div style={styles.cardTop}>
                                    <span style={styles.engineerName}>
                                        {task.assignedToName || "Engineer"} 
                                        {isReview && <span style={styles.reviewBadge}>Awaiting Review</span>}
                                    </span>
                                    <span style={styles.time}>
                                        <Clock size={14} /> {new Date(task.updatedAt).toLocaleString()}
                                    </span>
                                </div>
                                
                                <div style={styles.taskRef}>
                                    Task: <strong style={{color: '#1e293b'}}>{task.title}</strong> 
                                    <span style={{...styles.status, color: getStatusColor(task.status)}}>
                                        • {task.status}
                                    </span>
                                </div>

                                <div style={styles.reportBubble}>
                                    "{task.progressReport}"
                                </div>

                                <div style={styles.cardFooter}>
                                    <div style={{display: 'flex', gap: '15px'}}>
                                        <span style={{fontSize: '12px', color: isOverdue ? '#ef4444' : '#94a3b8', display: 'flex', alignItems: 'center', gap: '4px'}}>
                                            <AlertCircle size={12}/> Deadline: {new Date(task.dueDate).toLocaleDateString()}
                                        </span>
                                    </div>
                                   <button 
    onClick={() => navigate(`/teamlead/tasks/${task.projectId}`)}
    style={styles.viewBtn}
>
    <Eye size={14} /> View on Board
</button>
                                </div>
                            </div>
                        </div>
                    );
                })}

                {activities.length === 0 && (
                    <div style={styles.empty}>
                        <CheckCircle size={48} color="#cbd5e1" />
                        <p>No activity logs found. Engineers haven't submitted reports yet.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

const getStatusColor = (status) => {
    switch(status) {
        case 'Done': return '#16a34a';
        case 'Review': return '#f59e0b';
        case 'In Progress': return '#2563eb';
        default: return '#64748b';
    }
};

const styles = {
    container: { padding: '40px', maxWidth: '1000px', background:'#6687a8', minHeight: '100vh' },
    header: { marginBottom: '40px' },
    timeline: { display: 'flex', flexDirection: 'column' },
    timelineItem: { display: 'flex', gap: '20px' },
    iconColumn: { display: 'flex', flexDirection: 'column', alignItems: 'center' },
    iconCircle: { padding: '10px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2, boxShadow: '0 4px 6px rgba(0,0,0,0.1)' },
    line: { width: '2px', flex: 1, background: '#e2e8f0', margin: '5px 0' },
    contentCard: { background: 'white', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', marginBottom: '30px', flex: 1 },
    cardTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' },
    engineerName: { fontWeight: '800', fontSize: '16px', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '10px' },
    reviewBadge: { background: '#fef3c7', color: '#d97706', fontSize: '10px', padding: '2px 8px', borderRadius: '10px', textTransform: 'uppercase' },
    time: { fontSize: '12px', color: '#ffffff', display: 'flex', alignItems: 'center', gap: '5px' },
    taskRef: { fontSize: '14px', color: '#ffffff', marginBottom: '12px' },
    status: { fontWeight: '700', marginLeft: '5px' },
    reportBubble: { background: '#f1f5f9', padding: '15px', borderRadius: '8px', fontStyle: 'italic', color: '#000000', fontSize: '14px', lineHeight: '1.5', marginBottom: '15px' },
    cardFooter: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f1f5f9', paddingTop: '12px' },
    viewBtn: { background: 'none', border: 'none', color: '#2563eb', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', fontSize: '13px', fontWeight: 'bold' },
    empty: { textAlign: 'center', marginTop: '100px', color: '#ffffff' },
    loader: { marginLeft: '280px', padding: '100px', textAlign: 'center' }
};

export default TeamFeed;