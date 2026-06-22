import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <form onSubmit={handleSubmit} style={styles.form}>
        <h2 style={styles.title}>Login</h2>
        {error && <p style={styles.error}>{error}</p>}
        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} style={styles.input} required />
        <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} style={styles.input} required />
        <button type="submit" disabled={loading} style={styles.button}>
          {loading ? 'Logging in...' : 'Login'}
        </button>
        <p style={styles.link}>
          Don't have an account? <Link to="/register" style={{ color: '#e94560' }}>Register</Link>
        </p>
      </form>
    </div>
  );
};

const styles = {
  container: { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' },
  form: {
    backgroundColor: '#16213e', padding: '2rem', borderRadius: '8px',
    width: '100%', maxWidth: '400px', border: '1px solid #0f3460',
  },
  title: { color: '#fff', textAlign: 'center', marginTop: 0 },
  input: {
    width: '100%', padding: '0.7rem', marginBottom: '1rem', borderRadius: '4px',
    border: '1px solid #0f3460', backgroundColor: '#1a1a2e', color: '#fff',
    boxSizing: 'border-box',
  },
  button: {
    width: '100%', padding: '0.7rem', backgroundColor: '#e94560', color: '#fff',
    border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold',
  },
  error: { color: '#ff6b6b', textAlign: 'center' },
  link: { color: '#aaa', textAlign: 'center', marginBottom: 0 },
};

export default Login;
