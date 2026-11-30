
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LockKeyhole,
  Mail,
  ShieldCheck,
  Eye,
  EyeOff,
} from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL;

export default function AdminLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (!API_URL) {
        throw new Error('Backend API URL is not configured.');
      }

      const response = await fetch(
        `${API_URL}/api/admin/login`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email, password }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success || !data.token) {
        throw new Error(data.message || 'Login failed');
      }

      localStorage.setItem('aromalux_admin_token', data.token);

      navigate('/admin/orders', { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to connect to server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <form onSubmit={handleLogin} style={styles.card}>
        <div style={styles.icon}>
          <ShieldCheck size={32} />
        </div>

        <h1 style={styles.heading}>AromaLux Admin</h1>
        <p style={styles.subtitle}>Secure Administrator Login</p>

        <label style={styles.label}>Admin Email</label>

        <div style={styles.inputBox}>
          <Mail size={18} />

          <input
            type="email"
            placeholder="Enter admin email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={styles.input}
          />
        </div>

        <label style={styles.label}>Password</label>

        <div style={styles.inputBox}>
          <LockKeyhole size={18} />

          <input
            type={showPassword ? 'text' : 'password'}
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={styles.input}
          />

          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            style={styles.eyeButton}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        {error && <p style={styles.error}>{error}</p>}

        <button
          type="submit"
          disabled={loading}
          style={{
            ...styles.button,
            opacity: loading ? 0.7 : 1,
            cursor: loading ? 'not-allowed' : 'pointer',
          }}
        >
          {loading ? 'Signing in...' : 'Login to Dashboard'}
        </button>

        <p style={styles.footer}>
          Protected Admin Access
        </p>
      </form>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    background: '#111827',
    padding: '20px',
    fontFamily: 'Arial, sans-serif',
  },
  card: {
    width: '100%',
    maxWidth: '420px',
    padding: '38px',
    background: '#ffffff',
    borderRadius: '16px',
    boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
  },
  icon: {
    width: '64px',
    height: '64px',
    borderRadius: '16px',
    background: '#fef3c7',
    color: '#a16207',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 20px',
  },
  heading: {
    textAlign: 'center',
    color: '#111827',
    margin: '0 0 8px',
    fontSize: '26px',
  },
  subtitle: {
    textAlign: 'center',
    color: '#6b7280',
    marginBottom: '30px',
  },
  label: {
    display: 'block',
    fontWeight: '600',
    marginBottom: '8px',
    color: '#374151',
  },
  inputBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    border: '1px solid #d1d5db',
    borderRadius: '8px',
    padding: '0 12px',
    marginBottom: '20px',
    color: '#6b7280',
  },
  input: {
    width: '100%',
    minWidth: 0,
    padding: '13px 0',
    border: 'none',
    outline: 'none',
    fontSize: '15px',
    background: 'transparent',
  },
  eyeButton: {
    border: 'none',
    background: 'transparent',
    color: '#6b7280',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    padding: '5px',
  },
  error: {
    color: '#dc2626',
    background: '#fef2f2',
    padding: '10px',
    borderRadius: '6px',
    fontSize: '14px',
  },
  button: {
    width: '100%',
    padding: '14px',
    border: 'none',
    borderRadius: '8px',
    background: '#a16207',
    color: '#ffffff',
    fontSize: '16px',
    fontWeight: 'bold',
    marginTop: '10px',
  },
  footer: {
    textAlign: 'center',
    color: '#9ca3af',
    fontSize: '12px',
    marginTop: '22px',
  },
};
