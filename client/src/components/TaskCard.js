import { useState } from 'react';

const statusColors = { todo: '#ffd93d', 'in-progress': '#6bcb77', done: '#4d96ff' };
const priorityColors = { low: '#6bcb77', medium: '#ffd93d', high: '#ff6b6b' };

const TaskCard = ({ task, onUpdate, onDelete }) => {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [status, setStatus] = useState(task.status);

  const handleSave = async () => {
    await onUpdate(task._id, { title, status });
    setEditing(false);
  };

  return (
    <div style={styles.card}>
      <div style={styles.header}>
        <span style={{ ...styles.badge, backgroundColor: priorityColors[task.priority] }}>
          {task.priority}
        </span>
        <span style={{ ...styles.badge, backgroundColor: statusColors[task.status] }}>
          {task.status}
        </span>
      </div>

      {editing ? (
        <div>
          <input value={title} onChange={(e) => setTitle(e.target.value)} style={styles.input} />
          <select value={status} onChange={(e) => setStatus(e.target.value)} style={styles.select}>
            <option value="todo">Todo</option>
            <option value="in-progress">In Progress</option>
            <option value="done">Done</option>
          </select>
          <div style={styles.actions}>
            <button onClick={handleSave} style={{ ...styles.btn, backgroundColor: '#4d96ff' }}>Save</button>
            <button onClick={() => setEditing(false)} style={styles.btn}>Cancel</button>
          </div>
        </div>
      ) : (
        <>
          <h3 style={styles.title}>{task.title}</h3>
          {task.description && <p style={styles.desc}>{task.description}</p>}
          {task.tags?.length > 0 && (
            <div style={styles.tags}>
              {task.tags.map((tag) => (
                <span key={tag} style={styles.tag}>{tag}</span>
              ))}
            </div>
          )}
          <div style={styles.actions}>
            <button onClick={() => setEditing(true)} style={{ ...styles.btn, backgroundColor: '#4d96ff' }}>Edit</button>
            <button onClick={() => onDelete(task._id)} style={{ ...styles.btn, backgroundColor: '#ff6b6b' }}>Delete</button>
          </div>
        </>
      )}
    </div>
  );
};

const styles = {
  card: {
    backgroundColor: '#16213e', borderRadius: '8px', padding: '1.2rem',
    marginBottom: '1rem', border: '1px solid #0f3460',
  },
  header: { display: 'flex', gap: '0.5rem', marginBottom: '0.8rem' },
  badge: {
    padding: '0.2rem 0.6rem', borderRadius: '12px', fontSize: '0.75rem',
    color: '#000', fontWeight: 'bold',
  },
  title: { color: '#fff', margin: '0 0 0.5rem' },
  desc: { color: '#aaa', fontSize: '0.9rem', margin: '0 0 0.8rem' },
  tags: { display: 'flex', gap: '0.4rem', marginBottom: '0.8rem', flexWrap: 'wrap' },
  tag: {
    backgroundColor: '#0f3460', color: '#e94560', padding: '0.2rem 0.5rem',
    borderRadius: '4px', fontSize: '0.75rem',
  },
  actions: { display: 'flex', gap: '0.5rem' },
  btn: {
    border: 'none', color: '#fff', padding: '0.4rem 0.8rem',
    borderRadius: '4px', cursor: 'pointer', backgroundColor: '#333',
  },
  input: {
    width: '100%', padding: '0.5rem', marginBottom: '0.5rem', borderRadius: '4px',
    border: '1px solid #0f3460', backgroundColor: '#1a1a2e', color: '#fff',
    boxSizing: 'border-box',
  },
  select: {
    width: '100%', padding: '0.5rem', marginBottom: '0.5rem', borderRadius: '4px',
    border: '1px solid #0f3460', backgroundColor: '#1a1a2e', color: '#fff',
  },
};

export default TaskCard;
