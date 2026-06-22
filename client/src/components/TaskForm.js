import { useState } from 'react';

const TaskForm = ({ onSubmit }) => {
  const [form, setForm] = useState({
    title: '', description: '', priority: 'medium', status: 'todo', tags: '',
  });
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.title.trim()) { setError('Title is required'); return; }
    try {
      await onSubmit({
        ...form,
        tags: form.tags ? form.tags.split(',').map((t) => t.trim()) : [],
      });
      setForm({ title: '', description: '', priority: 'medium', status: 'todo', tags: '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create task');
    }
  };

  return (
    <form onSubmit={handleSubmit} style={styles.form}>
      <h3 style={{ color: '#fff', marginTop: 0 }}>New Task</h3>
      {error && <p style={styles.error}>{error}</p>}
      <input name="title" placeholder="Task title" value={form.title} onChange={handleChange} style={styles.input} />
      <textarea name="description" placeholder="Description (optional)" value={form.description} onChange={handleChange} style={{ ...styles.input, minHeight: '60px', resize: 'vertical' }} />
      <div style={styles.row}>
        <select name="priority" value={form.priority} onChange={handleChange} style={styles.select}>
          <option value="low">Low Priority</option>
          <option value="medium">Medium Priority</option>
          <option value="high">High Priority</option>
        </select>
        <select name="status" value={form.status} onChange={handleChange} style={styles.select}>
          <option value="todo">Todo</option>
          <option value="in-progress">In Progress</option>
          <option value="done">Done</option>
        </select>
      </div>
      <input name="tags" placeholder="Tags (comma separated)" value={form.tags} onChange={handleChange} style={styles.input} />
      <button type="submit" style={styles.button}>Add Task</button>
    </form>
  );
};

const styles = {
  form: {
    backgroundColor: '#16213e', padding: '1.5rem', borderRadius: '8px',
    marginBottom: '2rem', border: '1px solid #0f3460',
  },
  input: {
    width: '100%', padding: '0.6rem', marginBottom: '0.8rem', borderRadius: '4px',
    border: '1px solid #0f3460', backgroundColor: '#1a1a2e', color: '#fff',
    boxSizing: 'border-box',
  },
  select: {
    flex: 1, padding: '0.6rem', borderRadius: '4px',
    border: '1px solid #0f3460', backgroundColor: '#1a1a2e', color: '#fff',
  },
  row: { display: 'flex', gap: '0.8rem', marginBottom: '0.8rem' },
  button: {
    width: '100%', padding: '0.7rem', backgroundColor: '#e94560', color: '#fff',
    border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold',
  },
  error: { color: '#ff6b6b', margin: '0 0 0.8rem' },
};

export default TaskForm;
