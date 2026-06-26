import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../utils/api';

const DataContext = createContext();

export function DataProvider({ children }) {
  const [tasks,      setTasks]      = useState([]);
  const [milestones, setMilestones] = useState([]);
  const [updates,    setUpdates]    = useState([]);
  const [config,     setConfig]     = useState({});
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState(null);
  const [syncing,    setSyncing]    = useState(false);

  const loadAll = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [t, m, u, c] = await Promise.all([
        api.getTasks(),
        api.getMilestones(),
        api.getUpdates(),
        api.getConfig(),
      ]);
      setTasks(Array.isArray(t) ? t : []);
      setMilestones(Array.isArray(m) ? m : []);
      setUpdates(Array.isArray(u) ? u : []);
      setConfig(c || {});
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadAll(); }, [loadAll]);

  const withSync = async (fn) => {
    setSyncing(true);
    try {
      const result = await fn();
      await loadAll();
      return result;
    } finally {
      setSyncing(false);
    }
  };

  // ── TASK ACTIONS
  const addTask = (payload)    => withSync(() => api.addTask(payload));
  const updateTask = (payload) => withSync(() => api.updateTask(payload));
  const deleteTask = (id)      => withSync(() => api.deleteTask(id));

  // ── MILESTONE ACTIONS
  const addMilestone    = (p)   => withSync(() => api.addMilestone(p));
  const updateMilestone = (p)   => withSync(() => api.updateMilestone(p));
  const deleteMilestone = (id)  => withSync(() => api.deleteMilestone(id));

  // ── UPDATE ACTIONS
  const addUpdate = (taskId, text) => withSync(() => api.addUpdate(taskId, text));

  // ── COMPUTED
  const getTaskMilestones = (taskId) => milestones.filter(m => m.task_id === taskId);
  const getTaskUpdates    = (taskId) => updates.filter(u => u.task_id === taskId).sort((a,b) => new Date(b.update_date) - new Date(a.update_date));
  
  const getDaysActive = (startDate) => {
    if (!startDate) return 0;
    const start = new Date(startDate);
    const today = new Date();
    const diff = Math.floor((today - start) / (1000 * 60 * 60 * 24));
    return diff >= 0 ? diff : 0;
  };

  return (
    <DataContext.Provider value={{
      tasks, milestones, updates, config,
      loading, error, syncing,
      reload: loadAll,
      addTask, updateTask, deleteTask,
      addMilestone, updateMilestone, deleteMilestone,
      addUpdate,
      getTaskMilestones, getTaskUpdates, getDaysActive,
    }}>
      {children}
    </DataContext.Provider>
  );
}

export const useData = () => useContext(DataContext);
