import { useEffect, useState } from 'react';
import { useTasks } from '../hooks/useTasks';
import TaskForm from '../components/TaskForm';
import TaskCard from '../components/TaskCard';

const Dashboard = () => {
  const { tasks, stats, pagination, loading, error, fetchTasks, fetchStats, createTask, updateTask, deleteTask } = useTasks();
  const [filters, setFilters] = useState({ status: '', priority: '', search: '', page: 1 });

  useEffect(() => {
    const params = { page: filters.page, limit: 10 };
    if (filters.status) params.status = filters.status;
    if (filters.priority) params.priority = filters.priority;
    if (filters.search) params.search = filters.search;
    fetchTasks(params);
    fetchStats();
  }, [filters, fetchTasks, fetchStats]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
  };

  return (
    <div style={styles.container}>
      <div style={styles.main}>
        <TaskForm onSubmit={createTask} />

        <div style={styles.filters}>
          <input
            placeholder="Search tasks..."
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
            style={styles.searchInput}
          />
          <select value={filters.status} onChange={(e) => handleFilterChange('status', e.target.value)} style={styles.select}>
            <option value="">All Statuses</option>
            <option value="todo">Todo</option>
            <option value="in-progress">In Progress</option>
            <option value="done">Done</option>
          </select>
          <select value={filters.priority} onChange={(e) => handleFilterChange('priority', e.target.value)} style={styles.select}>
            <option value="">All Priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>

        {loading && <p style={{ color: '#aaa' }}>Loading...</p>}
        {error && <p style={{ color: '#ff6b6b' }}>{error}</p>}

        {tasks.map((task) => (
          <TaskCard key={task._id} task={task} onUpdate={updateTask} onDelete={deleteTask} />
        ))}

        {pagination && pagination.pages > 1 && (
          <div style={styles.pagination}>
            <button
              disabled={filters.page <= 1}
              onClick={() => setFilters((p) => ({ ...p, page: p.page - 1 }))}
              style={styles.pageBtn}
            >
              Previous
            </button>
            <span style={{ color: '#aaa' }}>
              Page {pagination.page} of {pagination.pages}
            </span>
            <button
              disabled={!pagination.hasMore}
              onClick={() => setFilters((p) => ({ ...p, page: p.page + 1 }))}
              style={styles.pageBtn}
            >
              Next
            </button>
          </div>
        )}
      </div>

      <div style={styles.sidebar}>
        <h3 style={{ color: '#fff', marginTop: 0 }}>Stats</h3>
        {stats && (
          <>
            <div style={styles.statCard}>
              <span style={styles.statLabel}>Total Tasks</span>
              <span style={styles.statValue}>{stats.total}</span>
            </div>
            <div style={styles.statCard}>
              <span style={styles.statLabel}>Completion</span>
              <span style={styles.statValue}>{stats.completionRate}%</span>
            </div>
            <h4 style={{ color: '#aaa', marginBottom: '0.5rem' }}>By Status</h4>
            {Object.entries(stats.byStatus).map(([key, val]) => (
              <div key={key} style={styles.statRow}>
                <span style={{ color: '#ccc' }}>{key}</span>
                <span style={{ color: '#fff', fontWeight: 'bold' }}>{val}</span>
              </div>
            ))}
            <h4 style={{ color: '#aaa', marginBottom: '0.5rem' }}>By Priority</h4>
            {Object.entries(stats.byPriority).map(([key, val]) => (
              <div key={key} style={styles.statRow}>
                <span style={{ color: '#ccc' }}>{key}</span>
                <span style={{ color: '#fff', fontWeight: 'bold' }}>{val}</span>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: { display: 'flex', gap: '2rem', padding: '2rem', maxWidth: '1200px', margin: '0 auto' },
  main: { flex: 1 },
  sidebar: {
    width: '280px', backgroundColor: '#16213e', padding: '1.5rem',
    borderRadius: '8px', border: '1px solid #0f3460', alignSelf: 'flex-start',
    position: 'sticky', top: '1rem',
  },
  filters: { display: 'flex', gap: '0.8rem', marginBottom: '1.5rem', flexWrap: 'wrap' },
  searchInput: {
    flex: 1, minWidth: '200px', padding: '0.6rem', borderRadius: '4px',
    border: '1px solid #0f3460', backgroundColor: '#1a1a2e', color: '#fff',
  },
  select: {
    padding: '0.6rem', borderRadius: '4px',
    border: '1px solid #0f3460', backgroundColor: '#1a1a2e', color: '#fff',
  },
  pagination: { display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem', marginTop: '1rem' },
  pageBtn: {
    padding: '0.5rem 1rem', backgroundColor: '#0f3460', color: '#fff',
    border: 'none', borderRadius: '4px', cursor: 'pointer',
  },
  statCard: {
    backgroundColor: '#1a1a2e', padding: '1rem', borderRadius: '8px',
    marginBottom: '0.8rem', textAlign: 'center',
  },
  statLabel: { color: '#aaa', display: 'block', fontSize: '0.85rem' },
  statValue: { color: '#e94560', fontSize: '1.8rem', fontWeight: 'bold' },
  statRow: {
    display: 'flex', justifyContent: 'space-between', padding: '0.4rem 0',
    borderBottom: '1px solid #0f3460',
  },
};

export default Dashboard;
