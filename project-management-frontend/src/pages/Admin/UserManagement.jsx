import React, { useState, useEffect } from 'react';
import api from '../../api/api';
import Swal from 'sweetalert2';

const UserManagement = () => {
    const [users, setUsers] = useState([]);
    const [searchId, setSearchId] = useState('');
    const [formData, setFormData] = useState({ fullName: '', email: '', passwordHash: 'Test@123', phoneNumber: '', roleId: 4 });

    useEffect(() => { fetchUsers(); }, []);

    const fetchUsers = async () => {
        try {
            const res = await api.get('/Users/all');
            setUsers(res.data);
        } catch (err) { console.error(err); }
    };

    const handleSearch = async () => {
        if (!searchId) return fetchUsers();
        try {
            const res = await api.get(`/Users/${searchId}`);
            setUsers(res.data ? [res.data] : []); 
        } catch (err) {
            Swal.fire('Not Found', 'User ID does not exist', 'error');
        }
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        try {
            await api.post('/Users/register', formData);
            Swal.fire('Success', 'User Registered Successfully', 'success');
            fetchUsers();
        } catch (err) {
            Swal.fire('Error', err.response?.data || 'Check phone number uniqueness', 'error');
        }
    };

    const toggleStatus = async (id) => {
        try {
            await api.patch(`/Users/toggle-status/${id}`);
            Swal.fire('Status Updated', '', 'success');
            fetchUsers();
        } catch (err) { console.error(err); }
    };

    const promoteUser = async (id, roleName) => {
        if (roleName === 'Manager') {
            return Swal.fire('Limit Reached', 'Cannot promote further', 'info');
        }
        try {
            await api.patch(`/Users/promote/${id}`);
            Swal.fire('Promoted!', 'Role level upgraded', 'success');
            fetchUsers();
        } catch (err) { 
            Swal.fire('Error', 'Promotion failed', 'error');
        }
    };

    const demoteUser = async (id, roleName) => {
        if (roleName === 'Engineer') {
            return Swal.fire('Limit Reached', 'Cannot demote further', 'info');
        }
        try {
            await api.patch(`/Users/demote/${id}`);
            Swal.fire('Demoted', 'Role level decreased', 'warning');
            fetchUsers();
        } catch (err) {
            Swal.fire('Error', 'Demotion failed', 'error');
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h1>👥 User Control Center</h1>
                <div style={styles.searchGroup}>
                    <input style={styles.input} placeholder="Search by User ID..." value={searchId} onChange={e => setSearchId(e.target.value)} />
                    <button style={styles.btnSearch} onClick={handleSearch}>Search</button>
                </div>
            </div>

            <div style={styles.card}>
                <h3>Register New Resource</h3>
                <form onSubmit={handleRegister} style={styles.form}>
                    <input style={styles.input} placeholder="Full Name" onChange={e => setFormData({...formData, fullName: e.target.value})} required />
                    <input style={styles.input} placeholder="Email" type="email" onChange={e => setFormData({...formData, email: e.target.value})} required />
                    <input style={styles.input} placeholder="Phone Number" onChange={e => setFormData({...formData, phoneNumber: e.target.value})} required />
                    <select style={styles.input} onChange={e => setFormData({...formData, roleId: parseInt(e.target.value)})}>
                        <option value="4">Engineer</option>
                        <option value="3">Team Lead</option>
                        <option value="2">Manager</option>
                        <option value="1">Admin</option>
                    </select>
                    <button type="submit" style={styles.btnPrimary}>Create Account</button>
                </form>
            </div>

            <div style={styles.card}>
                <table style={styles.table}>
                    <thead>
                        <tr style={styles.th}>
                            <th>ID</th>
                            <th>Name & Contact</th>
                            <th>Current Role</th>
                            <th>Status</th>
                            <th>Rank Adjustment</th> {/* Promotion Title */}
                            <th>Account Control</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map(user => (
                            <tr key={user.id} style={styles.tr}>
                                <td>#{user.id}</td>
                                <td>
                                    <strong>{user.fullName}</strong><br/>
                                    <small>{user.phoneNumber}</small>
                                </td>
                                <td>
                                    <span style={{...styles.badge, 
                                        backgroundColor: user.roleName === 'Admin' ? '#fee2e2' : '#dcfce7',
                                        color: user.roleName === 'Admin' ? '#991b1b' : '#15803d'
                                    }}>
                                        {user.roleName}
                                    </span>
                                </td>
                                <td style={{fontWeight: 'bold', color: user.isActive ? '#16a34a' : '#dc2626'}}>
                                    {user.isActive ? '✅ Active' : '❌ Inactive'}
                                </td>
                                
                                {/* RANK ADJUSTMENT COLUMN */}
                                <td>
                                    {user.roleName !== 'Admin' ? (
                                        <div style={styles.promoGroup}>
                                            <button 
                                                onClick={() => promoteUser(user.id, user.roleName)} 
                                                style={styles.btnPromote}
                                                disabled={user.roleName === 'Manager'}
                                            >
                                                🔼 Promote
                                            </button>
                                            <button 
                                                onClick={() => demoteUser(user.id, user.roleName)} 
                                                style={styles.btnDemote}
                                                disabled={user.roleName === 'Engineer'}
                                            >
                                                🔽 Demote
                                            </button>
                                        </div>
                                    ) : (
                                        <span style={{fontSize: '11px', color: '#94a3b8'}}>Role Locked</span>
                                    )}
                                </td>

                                {/* ACCOUNT CONTROL COLUMN */}
                                <td>
                                    {user.roleName !== 'Admin' ? (
                                        <button onClick={() => toggleStatus(user.id)} style={styles.btnStatus}>
                                            {user.isActive ? 'Deactivate' : 'Activate'}
                                        </button>
                                    ) : (
                                        <span style={{fontSize: '11px', color: '#94a3b8'}}>Admin Protected</span>
                                    )}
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
    container: { padding: '40px', background: '#6687a8', minHeight: '100vh' },
    header: { display: 'flex', justifyContent: 'space-between', marginBottom: '30px' },
    searchGroup: { display: 'flex', gap: '10px' },
    card: { background: 'white', padding: '25px', borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)', marginBottom: '30px', overflowX: 'auto' },
    form: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr 1fr', gap: '10px' },
    input: { padding: '10px', borderRadius: '6px', border: '1px solid #ddd' },
    btnPrimary: { background: '#3b82f6', color: 'white', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' },
    btnSearch: { background: '#1e293b', color: 'white', padding: '0 20px', borderRadius: '6px', border: 'none', cursor: 'pointer' },
    table: { width: '100%', borderCollapse: 'collapse' },
    th: { textAlign: 'left', borderBottom: '2px solid #eee', paddingBottom: '10px', color: '#64748b', fontSize: '14px' },
    tr: { borderBottom: '1px solid #f8fafc' },
    badge: { padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' },
    btnStatus: { background: '#f1f5f9', border: '1px solid #cbd5e1', padding: '5px 10px', borderRadius: '4px', fontSize: '12px', cursor: 'pointer' },
    promoGroup: { display: 'flex', gap: '5px' },
    btnPromote: { background: '#dcfce7', border: '1px solid #86efac', padding: '5px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '11px' },
    btnDemote: { background: '#fee2e2', border: '1px solid #fecaca', padding: '5px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '11px' }
};

export default UserManagement;