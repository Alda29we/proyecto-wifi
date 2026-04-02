import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Shield } from 'lucide-react';

const Register = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(email, password, name);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.detail || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center" style={{backgroundColor: '#0A0F1C'}} data-testid="register-page">
      <div className="w-full max-w-md p-8 border" style={{backgroundColor: '#131A2A', borderColor: '#1C263A'}}>
        <div className="flex items-center justify-center mb-8">
          <Shield size={48} style={{color: '#00D4FF'}} />
        </div>
        <h1 className="text-3xl font-bold text-center mb-2" style={{fontFamily: 'JetBrains Mono', color: '#FFFFFF'}} data-testid="register-title">Create Account</h1>
        <p className="text-center mb-8" style={{color: '#9CA3AF', fontFamily: 'Inter'}}>Register for WiFi Audit Lab</p>
        
        {error && (
          <div className="mb-4 p-3 border" style={{backgroundColor: 'rgba(255, 77, 77, 0.1)', borderColor: '#FF4D4D', color: '#FF4D4D'}} data-testid="register-error">
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit} data-testid="register-form">
          <div className="mb-4">
            <label className="block text-xs font-bold uppercase tracking-wider mb-2" style={{color: '#6B7280', fontFamily: 'Inter'}}>Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              data-testid="name-input"
              className="w-full px-4 py-3 border focus:outline-none focus:border-[#00D4FF] transition-colors"
              style={{backgroundColor: '#0A0F1C', borderColor: '#1C263A', color: '#FFFFFF', fontFamily: 'Inter'}}
            />
          </div>
          <div className="mb-4">
            <label className="block text-xs font-bold uppercase tracking-wider mb-2" style={{color: '#6B7280', fontFamily: 'Inter'}}>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              data-testid="email-input"
              className="w-full px-4 py-3 border focus:outline-none focus:border-[#00D4FF] transition-colors"
              style={{backgroundColor: '#0A0F1C', borderColor: '#1C263A', color: '#FFFFFF', fontFamily: 'Inter'}}
            />
          </div>
          <div className="mb-6">
            <label className="block text-xs font-bold uppercase tracking-wider mb-2" style={{color: '#6B7280', fontFamily: 'Inter'}}>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              data-testid="password-input"
              className="w-full px-4 py-3 border focus:outline-none focus:border-[#00D4FF] transition-colors"
              style={{backgroundColor: '#0A0F1C', borderColor: '#1C263A', color: '#FFFFFF', fontFamily: 'Inter'}}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            data-testid="register-submit-button"
            className="w-full py-3 text-xs font-bold uppercase tracking-widest border transition-colors"
            style={{
              color: loading ? '#6B7280' : '#00D4FF',
              borderColor: loading ? '#1C263A' : '#00D4FF',
              backgroundColor: 'transparent',
            }}
            onMouseEnter={(e) => !loading && (e.target.style.backgroundColor = 'rgba(0, 212, 255, 0.1)')}
            onMouseLeave={(e) => (e.target.style.backgroundColor = 'transparent')}
          >
            {loading ? 'Creating Account...' : 'Register'}
          </button>
        </form>
        
        <div className="mt-6 text-center">
          <Link to="/login" style={{color: '#7B61FF', fontFamily: 'Inter', fontSize: '14px'}} data-testid="login-link">
            Already have an account? Sign in
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
