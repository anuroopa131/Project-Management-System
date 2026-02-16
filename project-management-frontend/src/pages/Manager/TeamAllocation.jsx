import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api/api';
import Swal from 'sweetalert2';

const TeamAllocation = () => {
    const { projectId } = useParams();
    const [availableLeads, setAvailableLeads] = useState([]);
    const [availableEngineers, setAvailableEngineers] = useState([]);
    const [currentTeam, setCurrentTeam] = useState([]);
    const [loading, setLoading] = useState(true);

    const loadData = async () => {
        try {
            const [leadsRes, engRes, teamRes] = await Promise.all([
                api.get('/TeamAllocation/available/3'),
                api.get('/TeamAllocation/available/4'),
                api.get(`/TeamAllocation/current-team/${projectId}`)
            ]);
            setAvailableLeads(leadsRes.data);
            setAvailableEngineers(engRes.data);
            setCurrentTeam(teamRes.data);
            setLoading(false);
        } catch (error) {
            console.error("Error loading data", error);
        }
    };

    useEffect(() => { loadData(); }, [projectId]);

    const handleAssign = async (userId, userName, roleType) => { // Added roleType param
    try {
        // 1. Keep your existing logic (Updates the User's ProjectId)
        await api.post('/TeamAllocation/assign', {
            userId: userId,
            projectId: parseInt(projectId)
        });

        // 2. NEW: If the person assigned is a Lead (Role 3), update the Project table
        if (availableLeads.find(l => l.id === userId)) {
            await api.put(`/Projects/assign-lead/${projectId}/${userId}`);
        }

        Swal.fire({ title: 'Success', text: `${userName} assigned!`, icon: 'success', toast: true, position: 'top-end', showConfirmButton: false, timer: 2000 });
        await loadData();
    } catch (error) {
        Swal.fire('Error', 'Assignment failed', 'error');
    }
};

    // --- INTEGRATED UNASSIGN LOGIC ---
    const handleUnassign = async (userId, userName) => {
        try {
            await api.post(`/TeamAllocation/unassign/${userId}`);

            Swal.fire({
                title: 'Unassigned',
                text: `${userName} is now available for other projects.`,
                icon: 'info',
                toast: true,
                position: 'top-end',
                showConfirmButton: false,
                timer: 2000
            });

            await loadData(); // Refreshes lists so they reappear in "Available"
        } catch (error) {
            Swal.fire('Error', 'Could not remove member', 'error');
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h2>🏗️ Team Setup: Project #{projectId}</h2>
                <button onClick={() => window.history.back()} style={styles.btnBack}>Done</button>
            </div>

            <div style={styles.mainGrid}>
                {/* COLUMN 1: AVAILABLE STAFF */}
                <div style={styles.availableColumn}>
                    <div style={styles.section}>
                        <h3 style={styles.sectionTitle}>Available Leads</h3>
                        {availableLeads.map(lead => (
                            <div key={lead.id} style={styles.row}>
                                <span>{lead.fullName}</span>
                                <button onClick={() => handleAssign(lead.id, lead.fullName)} style={styles.btnAssign}>Assign</button>
                            </div>
                        ))}
                    </div>

                    <div style={styles.section}>
                        <h3 style={styles.sectionTitle}>Available Engineers</h3>
                        {availableEngineers.map(eng => (
                            <div key={eng.id} style={styles.row}>
                                <span>{eng.fullName}</span>
                                <button onClick={() => handleAssign(eng.id, eng.fullName)} style={{...styles.btnAssign, backgroundColor: '#10b981'}}>Assign</button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* COLUMN 2: CURRENT TEAM */}
                <div style={styles.teamColumn}>
                    <h3 style={styles.sectionTitle}>👥 Project Team Members</h3>
                    <div style={styles.teamList}>
                        {currentTeam.length === 0 && <p style={styles.empty}>No members assigned yet.</p>}
                        {currentTeam.map(member => (
                            <div key={member.id} style={styles.memberCard}>
                                <div style={styles.memberInfo}>
                                    <div>
                                        <span style={styles.memberName}>{member.fullName}</span>
                                        <span style={member.role === 'Lead' ? styles.leadBadge : styles.engBadge}>
                                            {member.role}
                                        </span>
                                    </div>
                                    
                                    {/* --- INTEGRATED UNASSIGN BUTTON --- */}
                                    <button 
                                        onClick={() => handleUnassign(member.id, member.fullName)}
                                        style={styles.btnUnassign}
                                        title="Remove from project"
                                    >
                                        ✕
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

const styles = {
    container: { padding: '30px', maxWidth: '1200px', margin: '0 auto' },
    header: { display: 'flex', justifyContent: 'space-between', marginBottom: '30px' },
    btnBack: { padding: '10px 25px', background: '#0f172a', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' },
    mainGrid: { display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '40px' },
    section: { background: 'white', padding: '20px', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', marginBottom: '20px' },
    sectionTitle: { fontSize: '18px', color: '#1e293b', marginBottom: '15px', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px' },
    row: { display: 'flex', justifyContent: 'space-between', padding: '10px', borderBottom: '1px solid #f8fafc' },
    btnAssign: { padding: '5px 12px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' },
    teamColumn: { background: '#f8fafc', padding: '25px', borderRadius: '15px', border: '1px solid #e2e8f0' },
    memberCard: { background: 'white', padding: '15px', borderRadius: '10px', marginBottom: '10px', boxShadow: '0 2px 4px rgba(0,0,0,0.03)' },
    memberInfo: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
    memberName: { fontWeight: '600', color: '#334155' },
    leadBadge: { fontSize: '10px', background: '#fef9c3', color: '#854d0e', padding: '3px 8px', borderRadius: '5px', fontWeight: 'bold', marginLeft: '10px' },
    engBadge: { fontSize: '10px', background: '#dcfce7', color: '#166534', padding: '3px 8px', borderRadius: '5px', fontWeight: 'bold', marginLeft: '10px' },
    empty: { color: '#94a3b8', textAlign: 'center', marginTop: '40px' },
    
    // --- INTEGRATED BUTTON STYLE ---
    btnUnassign: {
        background: '#fee2e2',
        color: '#ef4444',
        border: 'none',
        borderRadius: '50%',
        width: '24px',
        height: '24px',
        cursor: 'pointer',
        fontSize: '12px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: '0.2s',
        fontWeight: 'bold'
    }
};

export default TeamAllocation;