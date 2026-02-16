import React, { useState, useEffect } from 'react';
import api from '../../api/api';
import Swal from 'sweetalert2';
import { useNavigate } from 'react-router-dom';
import { LayoutGrid, UserPlus, UserMinus, Rocket, Briefcase, Users, FileDown, Loader2 } from 'lucide-react';

const ProjectHub = () => {
    const [projects, setProjects] = useState([]);
    const [leads, setLeads] = useState([]);
    const [loading, setLoading] = useState(true);
    const [reportLoading, setReportLoading] = useState(null); // Tracks which project report is loading
    const navigate = useNavigate();
    
    const [formData, setFormData] = useState({
        projectName: '',
        description: ''
    });

    useEffect(() => {
        initData();
    }, []);

    const initData = async () => {
        setLoading(true);
        try {
            const [projRes, leadRes] = await Promise.all([
                api.get('/Projects/all'),
                api.get('/Users/all')
            ]);
            setProjects(projRes.data);
            setLeads(leadRes.data.filter(u => u.roleName === 'Team-Lead'));
        } catch (error) {
            console.error("Initialization error:", error);
            Swal.fire('Error', 'Failed to sync with server', 'error');
        } finally {
            setLoading(false);
        }
    };

    // --- NEW: REPORT DOWNLOAD HANDLER ---
    const handleDownloadReport = async (projectId, projectName) => {
    setReportLoading(projectId);
    try {
        // We use your 'api' instance here. It automatically adds the Bearer token.
        const response = await api.get(`/Tasks/project/${projectId}/report`, {
            responseType: 'blob', 
        });

        // 1. Create a URL from the PDF blob
        const blob = new Blob([response.data], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);
        
        // 2. Trigger the browser download
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `${projectName}_Status_Report.pdf`);
        document.body.appendChild(link);
        link.click();
        
        // 3. Cleanup to prevent memory leaks
        link.parentNode.removeChild(link);
        window.URL.revokeObjectURL(url);

        Swal.fire({
            icon: 'success',
            title: 'Report Ready',
            text: 'Your project report has been generated.',
            timer: 1500,
            showConfirmButton: false
        });
    } catch (error) {
        console.error("Report Download Error:", error);
        Swal.fire('Error', 'The Report Viewer engine failed to generate the PDF. Please check the backend logs.', 'error');
    } finally {
        setReportLoading(null);
    }
};

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            await api.post('/Projects/create', formData);
            Swal.fire('Success', 'Project added to pipeline', 'success');
            setFormData({ projectName: '', description: '' });
            initData(); 
        } catch (error) {
            Swal.fire('Error', 'Creation failed', 'error');
        }
    };

    const handleAssignLead = async (projectId, leadId) => {
        if (!leadId) return;
        try {
            await api.patch(`/Projects/assign-lead/${projectId}`, leadId, {
                headers: { 'Content-Type': 'application/json' }
            });
            Swal.fire('Assigned!', 'Lead updated.', 'success');
            initData();
        } catch (error) {
            Swal.fire('Error', 'Assignment failed', 'error');
        }
    };

    const handleUnassign = async (projectId) => {
        const result = await Swal.fire({
            title: 'Unassign Lead?',
            text: "This project will have no lead oversight.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            confirmButtonText: 'Yes, remove lead'
        });

        if (result.isConfirmed) {
            try {
                await api.patch(`/Projects/unassign-lead/${projectId}`);
                Swal.fire('Removed!', 'Project is now unassigned.', 'success');
                initData();
            } catch (error) {
                Swal.fire('Error', 'Unassignment failed', 'error');
            }
        }
    };

    return (
    <div style={styles.container}>
        {/* 1. Create Form */}
        <div style={styles.card}>
            <h2 style={styles.cardTitle}><Rocket size={20} /> Create New Project</h2>
            <form onSubmit={handleCreate} style={styles.form}>
                <input 
                    style={styles.input}
                    placeholder="Project Name"
                    required
                    value={formData.projectName}
                    onChange={(e) => setFormData({...formData, projectName: e.target.value})}
                />
                <input 
                    style={styles.input}
                    placeholder="Brief Description"
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                />
                <button type="submit" style={styles.btnCreate}>Create Project</button>
            </form>
        </div>

        {/* 2. Stats Bar */}
        <div style={styles.statsContainer}>
            <div style={styles.statBox}>
                <Briefcase color="#2563eb" />
                <div>
                    <div style={styles.statLabel}>Total Projects</div>
                    <div style={styles.statValue}>{projects.length}</div>
                </div>
            </div>
            <div style={styles.statBox}>
                <Users color="#ef4444" />
                <div>
                    <div style={styles.statLabel}>Needs Lead</div>
                    <div style={styles.statValue}>
                        {projects.filter(p => !p.teamLeadId).length}
                    </div>
                </div>
            </div>
            <div style={styles.statBox}>
                <LayoutGrid color="#10b981" />
                <div>
                    <div style={styles.statLabel}>Total Workforce</div>
                    <div style={styles.statValue}>
                        {projects.reduce((sum, p) => sum + (p.teamSize || 0), 0)}
                    </div>
                </div>
            </div>
        </div>

        {/* 3. Projects Table */}
        <div style={styles.card}>
            <h2 style={styles.cardTitle}><Briefcase size={20} /> Project Oversight</h2>
            <table style={styles.table}>
                <thead>
                    <tr style={styles.tableHeader}>
                        <th style={styles.th}>Project Details</th>
                        <th style={styles.th}>Status</th>
                        <th style={styles.th}>Assign Team Lead</th>
                        <th style={styles.th}>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {loading ? (
                        <tr><td colSpan="4" style={styles.td}>Syncing data...</td></tr>
                    ) : projects.map(p => (
                        <tr key={p.id} style={p.teamLeadId ? styles.tr : {...styles.tr, background: '#fff9f9'}}>
                            <td style={styles.td}>
                                <strong>{p.projectName}</strong>
                                <div style={{fontSize: '11px', color: '#94a3b8'}}>{p.description}</div>
                            </td>
                            <td style={styles.td}>
                                <span style={styles.statusBadge}>{p.status}</span>
                            </td>
                            <td style={styles.td}>
                                <div style={{display: 'flex', gap: '8px', alignItems: 'center'}}>
                                    <select 
                                        style={styles.select}
                                        value={p.teamLeadId || ""}
                                        onChange={(e) => handleAssignLead(p.id, e.target.value)}
                                    >
                                        <option value="">-- Choose Lead --</option>
                                        {leads.map(l => (
                                            <option key={l.id} value={l.id}>{l.fullName}</option>
                                        ))}
                                    </select>
                                    {p.teamLeadId && (
                                        <button onClick={() => handleUnassign(p.id)} style={styles.btnIconDelete} title="Unassign Lead">
                                            <UserMinus size={16} />
                                        </button>
                                    )}
                                </div>
                            </td>
                            <td style={styles.td}>
                                <div style={{display: 'flex', gap: '10px'}}>
                                    <button 
                                        onClick={() => navigate(`/manager/team-allocation/${p.id}`)}
                                        style={styles.btnAction}
                                    >
                                        Build Team ({p.teamSize || 0})
                                    </button>
                                    
                                    {/* THE REPORT BUTTON */}
                                    <button 
                                        onClick={() => handleDownloadReport(p.id, p.projectName)}
                                        disabled={reportLoading === p.id}
                                        style={reportLoading === p.id ? {...styles.btnReport, opacity: 0.5} : styles.btnReport}
                                        title="Download PDF Report"
                                    >
                                        {reportLoading === p.id ? <Loader2 size={16} className="animate-spin" /> : <FileDown size={16} />}
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    </div>
);
};

const styles = {
    // ... existing styles ...
    container: { padding: '40px', background: '#6687a8', minHeight: '100vh' },
    card: { background: 'white', padding: '25px', borderRadius: '15px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', marginBottom: '30px', border: '1px solid #e2e8f0' },
    cardTitle: { marginTop: 0, fontSize: '18px', color: '#1e293b', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' },
    form: { display: 'flex', gap: '15px' },
    input: { flex: 1, padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0', outline: 'none' },
    btnCreate: { background: '#2563eb', color: 'white', border: 'none', padding: '12px 25px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' },
    table: { width: '100%', borderCollapse: 'collapse' },
    tableHeader: { textAlign: 'left', borderBottom: '2px solid #f1f5f9' },
    th: { padding: '15px', color: '#64748b', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' },
    td: { padding: '15px', borderBottom: '1px solid #f1f5f9', color: '#334155', fontSize: '14px' },
    tr: { transition: '0.2s' },
    statusBadge: { background: '#eff6ff', color: '#2563eb', padding: '4px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 'bold', border: '1px solid #dbeafe' },
    select: { padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', outline: 'none', background: '#fff', width: '160px' },
    btnIconDelete: { background: '#fee2e2', color: '#ef4444', border: 'none', padding: '8px', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center' },
    btnAction: { background: '#f1f5f9', border: '1px solid #e2e8f0', padding: '8px 15px', borderRadius: '6px', cursor: 'pointer', color: '#475569', fontWeight: '600', fontSize: '13px' },
    // NEW STYLE FOR REPORT BUTTON
    btnReport: { background: '#10b981', color: 'white', border: 'none', padding: '8px 12px', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' },
    statsContainer: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '30px' },
    statBox: { background: 'white', padding: '20px', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '15px', border: '1px solid #e2e8f0' },
    statLabel: { color: '#000000', fontSize: '11px', fontWeight: '600', textTransform: 'uppercase' },
    statValue: { color: '#1e293b', fontSize: '22px', fontWeight: '700' }
};

export default ProjectHub;