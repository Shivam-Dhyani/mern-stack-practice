// ============================================================
// Custom hook for task operations
// INTERVIEW Q: Why custom hooks?
// A: Extract and reuse stateful logic across components.
//    Keeps components thin. Easier to test logic in isolation.
// ============================================================

import { useState, useCallback } from 'react';
import { taskAPI } from '../services/api';

export const useTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(null);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchTasks = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await taskAPI.getAll(params);
      setTasks(data.data);
      setPagination(data.pagination);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch tasks');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchStats = useCallback(async () => {
    try {
      const { data } = await taskAPI.getStats();
      setStats(data.data);
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    }
  }, []);

  const createTask = useCallback(async (taskData) => {
    const { data } = await taskAPI.create(taskData);
    setTasks((prev) => [data.data, ...prev]);
    return data.data;
  }, []);

  const updateTask = useCallback(async (id, taskData) => {
    const { data } = await taskAPI.update(id, taskData);
    setTasks((prev) => prev.map((t) => (t._id === id ? data.data : t)));
    return data.data;
  }, []);

  const deleteTask = useCallback(async (id) => {
    await taskAPI.delete(id);
    setTasks((prev) => prev.filter((t) => t._id !== id));
  }, []);

  return {
    tasks, stats, pagination, loading, error,
    fetchTasks, fetchStats, createTask, updateTask, deleteTask,
  };
};
