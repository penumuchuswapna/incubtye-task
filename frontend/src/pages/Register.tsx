import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Register = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const navigate = useNavigate();

    const validateForm = () => {
        if (!username.trim()) {
            setError('Username is required');
            return false;
        }
        if (username.length < 3) {
            setError('Username must be at least 3 characters long');
            return false;
        }
        if (!password) {
            setError('Password is required');
            return false;
        }
        if (password.length < 6) {
            setError('Password must be at least 6 characters long');
            return false;
        }
        if (password !== confirmPassword) {
            setError('Passwords do not match');
            return false;
        }
        return true;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (isSubmitting) return;
        
        if (!validateForm()) return;
        
        setError('');
        setIsSubmitting(true);
        
        try {
            const API_BASE = (import.meta as any).env?.VITE_API_BASE || 'http://localhost:4000';
            const res = await fetch(`${API_BASE}/api/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({ username: username.trim(), password })
            });
            
            if (res.ok) {
                const data = await res.json();
                localStorage.setItem('token', data.token);
                navigate('/dashboard');
            } else {
                let message = res.status === 409 ? 'Username already exists' : 'Registration failed';
                try {
                    const errorData = await res.json();
                    message = errorData.message || message;
                } catch {}
                setError(message);
            }
        } catch (err) {
            console.error('Registration error:', err);
            setError('Server error - Please try again later');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <div className="auth-header">
                    <h2>🍭 Create Your Sweet Shop Account</h2>
                    <p className="auth-subtitle">Join our sweet community and start managing your inventory</p>
                </div>
                
                <form onSubmit={handleSubmit} className="auth-form">
                    <div className="form-group">
                        <label htmlFor="username">Username</label>
                        <input
                            id="username"
                            type="text"
                            value={username}
                            onChange={e => setUsername(e.target.value)}
                            placeholder="Choose a unique username"
                            required
                            disabled={isSubmitting}
                            className={error && !username.trim() ? 'error' : ''}
                        />
                        <small className="form-hint">Minimum 3 characters</small>
                    </div>
                    
                    <div className="form-group">
                        <label htmlFor="password">Password</label>
                        <input
                            id="password"
                            type="password"
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            placeholder="Create a strong password"
                            required
                            minLength={6}
                            disabled={isSubmitting}
                            className={error && !password ? 'error' : ''}
                        />
                        <small className="form-hint">Minimum 6 characters</small>
                    </div>
                    
                    <div className="form-group">
                        <label htmlFor="confirmPassword">Confirm Password</label>
                        <input
                            id="confirmPassword"
                            type="password"
                            value={confirmPassword}
                            onChange={e => setConfirmPassword(e.target.value)}
                            placeholder="Confirm your password"
                            required
                            disabled={isSubmitting}
                            className={error && password !== confirmPassword ? 'error' : ''}
                        />
                    </div>
                    
                    <button 
                        type="submit" 
                        className="submit-button" 
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? (
                            <>
                                <span className="spinner"></span>
                                Creating Account...
                            </>
                        ) : (
                            'Create Account'
                        )}
                    </button>
                    
                    {error && <div className="error-message">{error}</div>}
                    
                    <div className="auth-link">
                        Already have an account? 
                        <a href="/login" className="auth-link-text">Sign In</a>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Register;
