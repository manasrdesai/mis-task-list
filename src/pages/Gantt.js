import React, { useState } from 'react';
import { useData } from '../utils/DataContext';
import { useTheme } from '../utils/theme';
import { Card, Badge, Spinner } from '../components/UI';

export default function GanttPage() {
  const { tasks, milestones, loading } = useData();
  const { theme } = useTheme();
  const [filter, setFilter] = useState('all');

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}>
      <Spinner size={32} />
    </div>
  );

  const filtered = filter === 'all' ? tasks : tasks.filter(t => t.status === filter);
  const validTasks = filtered.filter(t => t.start_date);

  if (validTasks.length === 0) return (
    <div style={{ padding: 32, textAlign: 'center', color: theme.textMuted }}>
      No tasks with start dates to display.
    </div>
  );

  // ── date range
  const today = new Date();
  const minDate = new Date(Math.min(...validTasks.map(t => new Date(t.start_date))));
  const totalDays = Math.max(Math.floor((today - minDate) / 86400000) + 30, 90);

  const getLeft = (date) => {
    const d = new Date(date);
    return ((d - minDate) / 86400000 / totalDays) * 100;
  };

  const getWidth = (startDate) => {
    const start = new Date(startDate);
    const days = Math.floor((today - start) / 86400000);
    return Math.max((days / totalDays) * 100, 0.5);
  };

  const priorityColor = { High: theme.danger, Medium: theme.warning, Low: theme.success };
  const statusColor   = { Active: theme.accent, 'On Hold': theme.warning, Closed: theme.textMuted };

  // ── month labels
  const months = [];
  const cur = new Date(minDate);
  cur.setDate(1);
  while (cur <= today) {
    const left = ((cur - minDate) / 86400000 / totalDays) * 100;
    if (left >= 0 && left <= 100) {
      months.push({ label: cur.toLocaleDateString('en-GB', { month: 'short', year: '2-digit' }), left });
    }
    cur.setMonth(cur.getMonth() + 1);
  }

  return (
    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Filter */}
      <div style={{ display: 'flex', gap: 6 }}>
        {['all','Active','On Hold','Closed'].map(s => (
          <button key={s} onClick={() => setFilter(s)} style={{
            padding: '5px 12px', borderRadius: 6, fontSize: 12, fontWeight: 500,
            background: filter === s ? theme.accent : theme.bgInput,
            color: filter === s ? '#fff' : theme.textSub,
            border: `1px solid ${filter === s ? theme.accent : theme.border}`,
            cursor: 'pointer',
          }}>{s === 'all' ? 'All' : s}</button>
        ))}
        <span style={{ marginLeft: 'auto', fontSize: 12, color: theme.textMuted, alignSelf: 'center' }}>
          {validTasks.length} tasks
        </span>
      </div>

      <Card style={{ padding: 0, overflow: 'hidden' }}>
        {/* Gantt header */}
        <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', borderBottom: `1px solid ${theme.border}` }}>
          <div style={{ padding: '10px 16px', fontSize: 11, fontWeight: 600, color: theme.textMuted, textTransform: 'uppercase', borderRight: `1px solid ${theme.border}` }}>
            TASK
          </div>
          <div style={{ position: 'relative', height: 32, overflow: 'hidden' }}>
            {months.map((m, i) => (
              <span key={i} style={{
                position: 'absolute', left: `${m.left}%`, fontSize: 10,
                color: theme.textMuted, top: 10, whiteSpace: 'nowrap',
              }}>{m.label}</span>
            ))}
            {/* Today line */}
            <div style={{
              position: 'absolute', left: `${getLeft(today.toISOString().split('T')[0])}%`,
              top: 0, bottom: 0, width: 1, background: theme.danger + '88',
            }} />
          </div>
        </div>

        {/* Gantt rows */}
        {validTasks.map((task, idx) => {
          const taskMs = milestones.filter(m => m.task_id === task.task_id && m.status === 'Done' && m.completed_date);
          return (
            <div key={task.task_id} style={{
              display: 'grid', gridTemplateColumns: '200px 1fr',
              borderBottom: idx < validTasks.length - 1 ? `1px solid ${theme.border}` : 'none',
              minHeight: 44,
            }}>
              {/* Task label */}
              <div style={{
                padding: '10px 12px', borderRight: `1px solid ${theme.border}`,
                display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 3,
              }}>
                <p style={{ fontSize: 12, fontWeight: 500, color: theme.text, lineHeight: 1.3,
                  overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {task.task_name}
                </p>
                <div style={{ display: 'flex', gap: 4 }}>
                  <Badge label={task.status} />
                </div>
              </div>

              {/* Timeline */}
              <div style={{ position: 'relative', height: 44 }}>
                {/* Today line */}
                <div style={{
                  position: 'absolute', left: `${getLeft(today.toISOString().split('T')[0])}%`,
                  top: 0, bottom: 0, width: 1, background: theme.danger + '33',
                }} />

                {/* Task bar */}
                <div style={{
                  position: 'absolute',
                  left: `${getLeft(task.start_date)}%`,
                  width: `${getWidth(task.start_date)}%`,
                  top: '50%', transform: 'translateY(-50%)',
                  height: 16, borderRadius: 99,
                  background: statusColor[task.status] || theme.accent,
                  opacity: task.status === 'Closed' ? 0.4 : 0.85,
                  minWidth: 4,
                }}>
                  {/* Priority indicator */}
                  <div style={{
                    position: 'absolute', left: 0, top: 0, bottom: 0, width: 4,
                    borderRadius: '99px 0 0 99px',
                    background: priorityColor[task.priority] || theme.accent,
                  }} />
                </div>

                {/* Milestone diamonds */}
                {taskMs.map(ms => (
                  <div key={ms.milestone_id} title={ms.milestone_name} style={{
                    position: 'absolute', left: `${getLeft(ms.completed_date)}%`,
                    top: '50%', transform: 'translate(-50%, -50%) rotate(45deg)',
                    width: 8, height: 8,
                    background: theme.success, border: `1px solid ${theme.bgCard}`,
                    borderRadius: 2,
                  }} />
                ))}
              </div>
            </div>
          );
        })}
      </Card>

      {/* Legend */}
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
        {[
          { label: 'Active bar', color: theme.accent },
          { label: 'On Hold bar', color: theme.warning },
          { label: 'Closed bar', color: theme.textMuted },
          { label: '▪ High priority', color: theme.danger },
          { label: '▪ Medium priority', color: theme.warning },
          { label: '◆ Milestone done', color: theme.success },
          { label: '│ Today', color: theme.danger },
        ].map(l => (
          <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <div style={{ width: 10, height: 10, borderRadius: 2, background: l.color }} />
            <span style={{ fontSize: 11, color: theme.textMuted }}>{l.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
