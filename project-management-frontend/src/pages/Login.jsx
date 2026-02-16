import React, { useState, useEffect } from 'react';
import api from '../api/api';
import { useNavigate } from 'react-router-dom';
import Lottie from 'lottie-react';
import animationData from '../assets/Login.json'; // Importing your JSON

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [isVisible, setIsVisible] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        setIsVisible(true);
    }, []);

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await api.post('/Auth/login', { email, password });
            const token = res.data.token;
            localStorage.setItem('token', token);

            const base64Url = token.split('.')[1];
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            const payload = JSON.parse(window.atob(base64));
            
            const role = payload["role"] || payload["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"];
            localStorage.setItem('role', role);

            if (role === 'Admin') navigate('/dashboard');
            else if (role === 'Manager') navigate('/dashboard');
            else if (role === 'Team-Lead') navigate('/dashbaord');
            else navigate('/dashboard');

            window.location.reload();
        } catch (err) {
            alert(err.response?.data || "Invalid Credentials");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.wrapper}>
            <div className="mesh-bg"></div>

            {/* MAIN SPLIT CONTAINER */}
            <div style={{
                ...styles.splitLayout, 
                opacity: isVisible ? 1 : 0, 
                transform: isVisible ? 'scale(1)' : 'scale(0.9)'
            }}>
                
                {/* LEFT SIDE: ANIMATION */}
                <div style={styles.animationSide}>
                    <Lottie 
                        animationData={animationData} 
                        loop={true} 
                        style={{ width: '130%', maxWidth: '440px' }} 
                    />
                    <div style={styles.sideText}>
                        <h1 style={styles.sideTitle}>Streamline Your Workflow</h1>
                        <p style={styles.sideSubtitle}>The all-in-one project management solution for elite teams.</p>
                    </div>
                </div>

                {/* RIGHT SIDE: LOGIN FORM */}
                <div style={styles.formSide}>
                    <div style={styles.headerArea}>
                        <div style={styles.logoCircle}>⚙️</div>
                        <h2 style={styles.title}>Project Central</h2>
                    </div>
                    
                    <form onSubmit={handleLogin} style={styles.form}>
                        <div style={styles.inputWrapper}>
                            <label style={styles.label}>Email Address</label>
                            <input 
                                type="email" 
                                className="fancy-input"
                                placeholder="name@company.com" 
                                style={styles.input}
                                onChange={e => setEmail(e.target.value)} 
                                required 
                            />
                        </div>

                        <div style={styles.inputWrapper}>
                            <label style={styles.label}>Password</label>
                            <input 
                                type="password" 
                                className="fancy-input"
                                placeholder="••••••••" 
                                style={styles.input}
                                onChange={e => setPassword(e.target.value)} 
                                required 
                            />
                        </div>

                        <button 
                            type="submit" 
                            className={`shimmer-btn ${loading ? 'loading' : ''}`}
                            style={styles.button} 
                            disabled={loading}
                        >
                            {loading ? 'Processing...' : 'Access Dashboard'}
                        </button>
                    </form>
                </div>
            </div>

            <style>{`
                .mesh-bg {
                    position: fixed; top: 0; left: 0; width: 100%; height: 100%; z-index: -1;
                    background-color: #0f172a;
                    background-image: 
                        radial-gradient(at 0% 0%, hsla(223,100%,20%,1) 0, transparent 50%), 
                        radial-gradient(at 100% 100%, hsla(227,100%,20%,1) 0, transparent 50%);
                    background-size: 200% 200%;
                    animation: meshGradient 10s ease infinite;
                }
                @keyframes meshGradient {
                    0% { background-position: 0% 50%; }
                    50% { background-position: 100% 50%; }
                    100% { background-position: 0% 50%; }
                }
                .fancy-input {
                    transition: all 0.3s ease;
                    border: 1px solid #334155 !important;
                    background: rgba(30, 41, 59, 0.5) !important;
                    color: white !important;
                    width: 100%;
                    padding: 14px;
                    border-radius: 12px;
                    box-sizing: border-box;
                    margin-bottom: 20px;
                }
                .fancy-input:focus {
                    border-color: #3b82f6 !important;
                    box-shadow: 0 0 15px rgba(59, 130, 246, 0.3) !important;
                    transform: translateX(5px);
                }
                .shimmer-btn {
                    position: relative;
                    overflow: hidden;
                    background: linear-gradient(90deg, #2563eb, #3b82f6, #2563eb);
                    background-size: 200% 100%;
                    animation: shimmer 2s infinite linear;
                }
                @keyframes shimmer {
                    0% { background-position: -200% 0; }
                    100% { background-position: 200% 0; }
                }
                .shimmer-btn:hover {
                    transform: translateY(-3px);
                    box-shadow: 0 10px 20px rgba(37, 99, 235, 0.4);
                }
            `}</style>
        </div>
    );
};

const styles = {
    wrapper: {
        height: '100vh', width: '100vw', display: 'flex',
        justifyContent: 'center', alignItems: 'center', overflow: 'hidden'
    },
    splitLayout: {
        display: 'flex',
        width: '950px',
        height: '600px',
        background: 'rgba(15, 23, 42, 0.8)',
        backdropFilter: 'blur(20px)',
        borderRadius: '40px',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        boxShadow: '0 40px 100px rgba(0,0,0,0.5)',
        overflow: 'hidden',
        transition: 'all 0.8s cubic-bezier(0.16, 1, 0.3, 1)'
    },
    animationSide: {
        flex: 1,
        background: 'rgba(30, 41, 59, 0.3)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '40px',
        textAlign: 'center'
    },
    sideTitle: { color: 'white', fontSize: '24px', fontWeight: '800', marginTop: '20px' },
    sideSubtitle: { color: '#94a3b8', fontSize: '14px', marginTop: '10px', lineHeight: '1.6' },
    formSide: {
        flex: 1,
        padding: '60px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center'
    },
    logoCircle: {
        width: '50px', height: '50px', background: '#3b82f6',
        borderRadius: '15px', display: 'flex', justifyContent: 'center', alignItems: 'center',
        fontSize: '24px', marginBottom: '15px'
    },
    title: { color: 'white', fontSize: '28px', fontWeight: '800', marginBottom: '30px' },
    label: { color: '#cbd5e1', fontSize: '13px', fontWeight: '600', marginBottom: '8px', display: 'block' },
    button: {
        width: '100%', padding: '16px', borderRadius: '12px', border: 'none',
        color: 'white', fontSize: '16px', fontWeight: '700', cursor: 'pointer', transition: '0.3s'
    }
};

export default Login;