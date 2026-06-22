import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav style={styles.nav}>
      <Link to="/" style={styles.brand}>Task Manager</Link>
      <div style={styles.links}>
        {user ? (
          <>
            <span style={styles.welcome}>Hi, {user.name}</span>
            <Link to="/dashboard" style={styles.link}>Dashboard</Link>
            <button onClick={handleLogout} style={styles.button}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" style={styles.link}>Login</Link>
            <Link to="/register" style={styles.link}>Register</Link>
          </>
        )}
      </div>
    </nav>
  );
};

const styles = {
  nav: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '1rem 2rem', backgroundColor: '#1a1a2e', color: '#fff',
  },
  brand: { color: '#e94560', textDecoration: 'none', fontSize: '1.4rem', fontWeight: 'bold' },
  links: { display: 'flex', alignItems: 'center', gap: '1rem' },
  link: { color: '#fff', textDecoration: 'none' },
  welcome: { color: '#aaa', fontSize: '0.9rem' },
  button: {
    background: '#e94560', color: '#fff', border: 'none',
    padding: '0.5rem 1rem', borderRadius: '4px', cursor: 'pointer',
  },
};

export default Navbar;
