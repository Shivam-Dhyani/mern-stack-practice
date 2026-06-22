import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.errors?.[0]?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <form onSubmit={handleSubmit} style={styles.form}>
        <h2 style={styles.title}>Register</h2>
        {error && <p style={styles.error}>{error}</p>}
        <input name="name" placeholder="Full Name" value={form.name} onChange={handleChange} style={styles.input} required />
        <input name="email" type="email" placeholder="Email" value={form.email} onChange={handleChange} style={styles.input} required />
        <input name="password" type="password" placeholder="Password (min 6 chars, include a number)" value={form.password} onChange={handleChange} style={styles.input} required />
        <button type="submit" disabled={loading} style={styles.button}>
          {loading ? 'Creating account...' : 'Register'}
        </button>
        <p style={styles.link}>
          Already have an account? <Link to="/login" style={{ color: '#e94560' }}>Login</Link>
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

export default Register;
