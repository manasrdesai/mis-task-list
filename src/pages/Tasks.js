import React, { useState, useMemo } from 'react';
import { useData } from '../utils/DataContext';
import { useTheme } from '../utils/theme';
import { Badge, Btn, Card, Empty, Spinner } from '../components/UI';
import TaskDetail from '../components/TaskDetail';
import QuickAdd from '../components/QuickAdd';

export default function TasksPage() {
  const { tasks, milestones, getDaysActive, loading } = useData();
  const { theme } = useTheme();
  const [selected, setSelected] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch]   = useState('');
  const [filterStatus,   setFilterStatus]   = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [filterDept,     setFilterDept]     = useState('');
  const [sort, setSort] = useState('date_desc');

  const depts = [...new Set(tasks.map(t => t.department).filter(Boolean))];

  const filtered = useMemo(() => {
    let arr = [...tasks];
    if (search)         arr = arr.filter(t => t.task_name.toLowerCase().includes(search.toLowerCase()) || (t.description||'').toLowerCase().includes(search.toLowerCase()) || (t.tags||'').toLowerCase().includes(search.toLowerCase()));
    if (filterStatus)   arr = arr.filter(t => t.status === filterStatus);
    if (filterPriority) arr = arr.filter(t => t.priority === filterPriority);
    if (filterDept)     arr = arr.filter(t => t.department === filterDept);
    switch(sort) {
      case 'date_desc':  arr.sort((a,b) => new Date(b.start_date) - new Date(a.start_date)); break;
      case 'date_asc':   arr.sort((a,b) => new Date(a.start_date) - new Date(b.start_date)); break;
      case 'days_desc':  arr.sort((a,b) => getDaysActive(b.start_date) - getDaysActive(a.start_date)); break;
      case 'priority':   arr.sort((a,b) => ['High','Medium','Low'].indexOf(a.priority) - ['High','Medium','Low'].indexOf(b.priority)); break;
      case 'name':       arr.sort((a,b) => a.task_name.localeCompare(b.task_name)); break;
      default: break;
    }
    return arr;
  }, [tasks, search, filterStatus, filterPriority, filterDept, sort, getDaysActive]);

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}>
      <Spinner size={32} />
    </div>
  );

  const priorityColor = { High: theme.danger, Medium: theme.warning, Low: theme.success };

  return (
    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>

      {/* Search + Add */}
      <div style={{ display: 'flex', gap: 8 }}>
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="🔍 Search tasks…"
          style={{
            flex: 1, background: theme.bgInput, border: `1px solid ${theme.border}`,
            borderRadius: 8, padding: '9px 12px', color: theme.text, fontSize: 13, outline: 'none',
          }}
        />
        <Btn onClick={() => setShowAdd(true)} size="lg">⚡ Add</Btn>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {/* Status filter */}
        {['', 'Active', 'On Hold', 'Closed'].map(s => (
          <button key={s} onClick={() => setFilterStatus(s)} style={{
            padding: '4px 10px', borderRadius: 6, fontSize: 11, fontWeight: 500,
            background: filterStatus === s ? theme.accent : theme.bgInput,
            color: filterStatus === s ? '#fff' : theme.textSub,
            border: `1px solid ${filterStatus === s ? theme.accent : theme.border}`,
            cursor: 'pointer',
          }}>{s || 'All Status'}</button>
        ))}
        <div style={{ width: 1, background: theme.border, alignSelf: 'stretch', margin: '0 2px' }} />
        {['', 'High', 'Medium', 'Low'].map(p => (
          <button key={p} onClick={() => setFilterPriority(p)} style={{
            padding: '4px 10px', borderRadius: 6, fontSize: 11, fontWeight: 500,
            background: filterPriority === p ? (priorityColor[p] || theme.accent) : theme.bgInput,
            color: filterPriority === p ? '#fff' : theme.textSub,
            border: `1px solid ${filterPriority === p ? (priorityColor[p] || theme.accent) : theme.border}`,
            cursor: 'pointer',
          }}>{p || 'All Priority'}</button>
        ))}
      </div>

      {/* Dept + Sort */}
      <div style={{ display: 'flex', gap: 8 }}>
        <select value={filterDept} onChange={e => setFilterDept(e.target.value)} style={{
          background: theme.bgInput, border: `1px solid ${theme.border}`, borderRadius: 8,
          padding: '6px 10px', color: theme.text, fontSize: 12, cursor: 'pointer', flex: 1,
        }}>
          <option value="">All Departments</option>
          {depts.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
        <select value={sort} onChange={e => setSort(e.target.value)} style={{
          background: theme.bgInput, border: `1px solid ${theme.border}`, borderRadius: 8,
          padding: '6px 10px', color: theme.text, fontSize: 12, cursor: 'pointer', flex: 1,
        }}>
          <option value="date_desc">Newest first</option>
          <option value="date_asc">Oldest first</option>
          <option value="days_desc">Most days active</option>
          <option value="priority">By priority</option>
          <option value="name">Alphabetical</option>
        </select>
      </div>

      {/* Count */}
      <p style={{ fontSize: 11, color: theme.textMuted }}>{filtered.length} task{filtered.length !== 1 ? 's' : ''}</p>

      {/* Task cards */}
      {filtered.length === 0 && (
        <Empty icon="📭" message="No tasks found." action={
          <Btn onClick={() => setShowAdd(true)} style={{ marginTop: 12 }}>⚡ Add your first task</Btn>
        } />
      )}

      {filtered.map(task => {
        const tMs = milestones.filter(m => m.task_id === task.task_id);
        const doneMs = tMs.filter(m => m.status === 'Done').length;
        const days = getDaysActive(task.start_date);
        return (
          <Card key={task.task_id} onClick={() => setSelected(task)}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                  <div style={{ width: 3, height: 16, borderRadius: 99, background: priorityColor[task.priority] || theme.border, flexShrink: 0 }} />
                  <p style={{ fontSize: 14, fontWeight: 600, color: theme.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {task.task_name}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', alignItems: 'center' }}>
                  <Badge label={task.status} />
                  <Badge label={task.priority} />
                  {task.department && <span style={{ fontSize: 11, color: theme.textMuted }}>{task.department}</span>}
                  {task.category && <span style={{ fontSize: 11, color: theme.textMuted }}>· {task.category}</span>}
                </div>
                {task.description && (
                  <p style={{ fontSize: 12, color: theme.textMuted, marginTop: 6, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {task.description}
                  </p>
                )}
                {tMs.length > 0 && (
                  <div style={{ marginTop: 8 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                      <span style={{ fontSize: 10, color: theme.textMuted }}>Milestones</span>
                      <span style={{ fontSize: 10, color: theme.textMuted }}>{doneMs}/{tMs.length}</span>
                    </div>
                    <div style={{ background: theme.border, borderRadius: 99, height: 3 }}>
                      <div style={{ background: theme.success, borderRadius: 99, height: 3, width: `${tMs.length > 0 ? (doneMs/tMs.length)*100 : 0}%` }} />
                    </div>
                  </div>
                )}
              </div>
              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <p style={{ fontSize: 18, fontWeight: 700, color: theme.accent, fontFamily: 'monospace' }}>{days}</p>
                <p style={{ fontSize: 10, color: theme.textMuted }}>days</p>
                {task.assigned_by && <p style={{ fontSize: 11, color: theme.textMuted, marginTop: 4 }}>👤 {task.assigned_by}</p>}
              </div>
            </div>
          </Card>
        );
      })}

      {selected && <TaskDetail task={selected} onClose={() => setSelected(null)} />}
      {showAdd && <QuickAdd onClose={() => setShowAdd(false)} />}
    </div>
  );
}
