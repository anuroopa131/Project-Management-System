import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api/api';
import { Plus, ChevronLeft, Calendar, User, Trash2, CheckCircle2 } from 'lucide-react';
import Swal from 'sweetalert2';

const TaskPlanning = () => {
    const { projectId } = useParams();
    const navigate = useNavigate();
    const [tasks, setTasks] = useState([]);
    const [engineers, setEngineers] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [loading, setLoading] = useState(true);
    
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        assignedUserId: '',
        dueDate: '',
        projectId: parseInt(projectId)
    });

    useEffect(() => { loadBoardData(); }, [projectId]);

    const loadBoardData = async () => {
        try {
            const [taskRes, engRes] = await Promise.all([
                api.get(`/Tasks/project/${projectId}`),
                api.get(`/Tasks/project/${projectId}/engineers`)
            ]);
            setTasks(taskRes.data);
            setEngineers(engRes.data);
        } catch (err) {
            console.error("Load error", err);
        } finally { setLoading(false); }
    };

    const handleCreateTask = async (e) => {
        e.preventDefault();
        try {
            await api.post('/Tasks/assign', { ...formData, status: "To Do" });
            setShowModal(false);
            setFormData({ title: '', description: '', assignedUserId: '', dueDate: '', projectId: parseInt(projectId) });
            loadBoardData();
            Swal.fire('Assigned!', 'Task created with deadline.', 'success');
        } catch (err) {
            Swal.fire('Error', 'Check if all fields are filled.', 'error');
        }
    };

    const moveTask = async (taskId, newStatus) => {
        const task = tasks.find(t => t.id === taskId);

        // GATE: Only Review -> Done allowed
        if (newStatus === "Done" && task.status !== "Review") {
            Swal.fire('Action Required', 'You must review the engineers work before marking as Done.', 'warning');
            return;
        }

        try {
            await api.patch(`/Tasks/update-status/${taskId}`, JSON.stringify(newStatus), {
                headers: { 'Content-Type': 'application/json' }
            });
            loadBoardData();
        } catch (error) {
            Swal.fire('Error', 'Update failed', 'error');
        }
    };

    const columns = ["To Do", "In Progress", "Review", "Done"];

    if (loading) return <div style={styles.loader}>Loading Board...</div>;

    return (
        <div style={styles.page}>
            <div style={styles.topBar}>
                <button onClick={() => navigate('/teamlead/projects')} style={styles.backBtn}><ChevronLeft /> Back</button>
                <h2 style={styles.projectTitle}>Sprint Planning: Project #{projectId}</h2>
                <button onClick={() => setShowModal(true)} style={styles.addBtn}><Plus /> Assign Task</button>
            </div>

            <div style={styles.boardGrid}>
                {columns.map(col => (
                    <div key={col} style={styles.column}>
                        <div style={styles.columnHeader}>
                            <span>{col}</span>
                            <span style={styles.countBadge}>{tasks.filter(t => t.status === col).length}</span>
                        </div>
                        
                        <div style={styles.taskList}>
                            {tasks.filter(t => t.status === col).map(task => {
                                const isOverdue = new Date(task.dueDate) < new Date() && task.status !== "Done";
                                return (
                                    <div key={task.id} style={{
                                        ...styles.card,
                                        borderLeft: task.status === 'Review' ? '5px solid #f59e0b' : '1px solid #e2e8f0'
                                    }}>
                                        <div style={styles.cardTop}>
                                            <h4 style={styles.cardTitle}>{task.title}</h4>
                                        </div>
                                        <p style={styles.cardDesc}>{task.description}</p>
                                        
                                        {task.status === "Review" && task.progressReport && (
                                            <div style={styles.reviewNote}>
                                                <strong>Eng Note:</strong> {task.progressReport}
                                            </div>
                                        )}

                                        <div style={styles.cardMeta}>
                                            <div style={styles.metaItem}><User size={12} /> {task.assignedTo || "Unassigned"}</div>
                                            <div style={{...styles.metaItem, color: isOverdue ? '#ef4444' : '#94a3b8'}}>
                                                <Calendar size={12} /> {new Date(task.dueDate).toLocaleDateString()}
                                            </div>
                                        </div>

                                        <select 
                                            style={styles.statusSelect}
                                            value={task.status}
                                            onChange={(e) => moveTask(task.id, e.target.value)}
                                        >
                                            {columns.map(c => <option key={c} value={c}>{c}</option>)}
                                        </select>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>

            {showModal && (
                <div style={styles.overlay}>
                    <div style={styles.modal}>
                        <h3 style={styles.modalTitle}>New Task Assignment</h3>
                        <form onSubmit={handleCreateTask} style={styles.form}>
                            <input style={styles.input} placeholder="Task Title" required onChange={e => setFormData({...formData, title: e.target.value})} />
                            <textarea style={{...styles.input, height: '80px'}} placeholder="Instructions..." onChange={e => setFormData({...formData, description: e.target.value})} />
                            <select style={styles.input} required onChange={e => setFormData({...formData, assignedUserId: parseInt(e.target.value)})}>
                                <option value="">Select Engineer</option>
                                {engineers.map(eng => <option key={eng.id} value={eng.id}>{eng.fullName}</option>)}
                            </select>
                            <label style={{fontSize: '12px', color: '#64748b'}}>Set Deadline</label>
                            <input type="date" style={styles.input} required onChange={e => setFormData({...formData, dueDate: e.target.value})} />
                            <div style={styles.formActions}>
                                <button type="submit" style={styles.submitBtn}>Assign Now</button>
                                <button type="button" onClick={() => setShowModal(false)} style={styles.cancelBtn}>Cancel</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

const styles = {
    page: { padding: '30px', background:'#6687a8' , minHeight: '100vh' },
    topBar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' },
    backBtn: { background: 'none', border: 'none', display: 'flex', alignItems: 'center', gap: '5px', cursor: 'pointer', fontWeight: '600', color: '#64748b' },
    projectTitle: { fontSize: '22px', fontWeight: '800' },
    addBtn: { background: '#2563eb', color: 'white', border: 'none', borderRadius: '8px', padding: '10px 20px', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 'bold' },
    boardGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' },
    column: { background: '#1e293b', borderRadius: '12px', padding: '15px', minHeight: '70vh' },
    columnHeader: { display: 'flex', justifyContent: 'space-between', marginBottom: '15px', fontWeight: 'bold', color: '#475569', fontSize: '13px', textTransform: 'uppercase' },
    countBadge: { background: 'white', padding: '2px 8px', borderRadius: '10px' },
    card: { background: 'white', borderRadius: '10px', padding: '15px', marginBottom: '15px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' },
    cardTitle: { margin: 0, fontSize: '14px', fontWeight: '700' },
    cardDesc: { fontSize: '12px', color: '#64748b', margin: '10px 0' },
    reviewNote: { background: '#fffbeb', border: '1px solid #fef3c7', padding: '8px', borderRadius: '6px', fontSize: '11px', marginBottom: '10px' },
    cardMeta: { display: 'flex', justifyContent: 'space-between', marginBottom: '10px' },
    metaItem: { fontSize: '11px', display: 'flex', alignItems: 'center', gap: '3px' },
    statusSelect: { width: '100%', padding: '5px', borderRadius: '5px', border: '1px solid #e2e8f0', fontSize: '12px' },
    overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
    modal: { background: 'white', padding: '30px', borderRadius: '15px', width: '400px' },
    input: { width: '100%', padding: '10px', marginBottom: '10px', borderRadius: '8px', border: '1px solid #e2e8f0' },
    formActions: { display: 'flex', gap: '10px' },
    submitBtn: { flex: 1, background: '#2563eb', color: 'white', border: 'none', padding: '10px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' },
    cancelBtn: { flex: 1, background: '#f1f5f9', color: '#475569', border: 'none', padding: '10px', borderRadius: '8px', cursor: 'pointer' },
    loader: { marginLeft: '280px', padding: '100px' }
};

export default TaskPlanning;