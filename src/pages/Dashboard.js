import React from 'react';
import { useData } from '../utils/DataContext';
import { useTheme } from '../utils/theme';
import { KpiCard, Card, SectionHeader, Spinner } from '../components/UI';
import {
  BarChart, Bar, PieChart, Pie, Cell, LineChart, Line,
  XAxis, YAxis, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';

export default function Dashboard() {
  const { tasks, milestones, updates, loading } = useData();
  const { theme } = useTheme();

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}>
      <Spinner size={32} />
    </div>
  );

  // ── KPI calculations
  const active   = tasks.filter(t => t.status === 'Active').length;
  const onHold   = tasks.filter(t => t.status === 'On Hold').length;
  const closed   = tasks.filter(t => t.status === 'Closed').length;
  const totalMs  = milestones.length;
  const doneMs   = milestones.filter(m => m.status === 'Done').length;
  const pendMs   = totalMs - doneMs;

  const getDays = (d) => {
    if (!d) return 0;
    return Math.floor((new Date() - new Date(d)) / 86400000);
  };

  const oldestTask = tasks.filter(t => t.status === 'Active').sort((a,b) => new Date(a.start_date) - new Date(b.start_date))[0];
  const oldestDays = oldestTask ? getDays(oldestTask.start_date) : 0;

  // ── Chart data
  const byStatus = [
    { name: 'Active', value: active },
    { name: 'On Hold', value: onHold },
    { name: 'Closed', value: closed },
  ].filter(d => d.value > 0);

  const byPriority = ['High','Medium','Low'].map(p => ({
    name: p, value: tasks.filter(t => t.priority === p).length,
  })).filter(d => d.value > 0);

  const byDept = Object.entries(
    tasks.reduce((acc, t) => { if (t.department) acc[t.department] = (acc[t.department] || 0) + 1; return acc; }, {})
  ).map(([name, value]) => ({ name, value })).sort((a,b) => b.value - a.value);

  const byAssigner = Object.entries(
    tasks.reduce((acc, t) => { if (t.assigned_by) acc[t.assigned_by] = (acc[t.assigned_by] || 0) + 1; return acc; }, {})
  ).map(([name, value]) => ({ name, value })).sort((a,b) => b.value - a.value);

  // ── Activity over last 30 days
  const last30 = Array.from({ length: 30 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (29 - i));
    const str = d.toISOString().split('T')[0];
    return {
      date: d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }),
      updates: updates.filter(u => u.update_date === str).length,
      tasks:   tasks.filter(t => t.start_date === str).length,
    };
  });

  // ── Days active per task (top 10)
  const daysActive = tasks.filter(t => t.start_date).map(t => ({
    name: t.task_name.length > 20 ? t.task_name.slice(0,18)+'…' : t.task_name,
    days: getDays(t.start_date),
  })).sort((a,b) => b.days - a.days).slice(0,10);

  // ── Milestone progress per task
  const msProgress = tasks.map(t => {
    const tMs = milestones.filter(m => m.task_id === t.task_id);
    const done = tMs.filter(m => m.status === 'Done').length;
    return {
      name: t.task_name.length > 20 ? t.task_name.slice(0,18)+'…' : t.task_name,
      done, pending: tMs.length - done, total: tMs.length,
    };
  }).filter(t => t.total > 0);

  const tt = { style: { background: theme.bgCard, border: `1px solid ${theme.border}`, color: theme.text, fontSize: 12, borderRadius: 8 } };

  return (
    <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* ── KPI ROW */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 10 }}>
        <KpiCard label="Total Tasks"   value={tasks.length}  icon="📋" color={theme.accent} />
        <KpiCard label="Active"        value={active}        icon="🟢" color={theme.success} />
        <KpiCard label="On Hold"       value={onHold}        icon="🟡" color={theme.warning} />
        <KpiCard label="Closed"        value={closed}        icon="⚫" color={theme.textMuted} />
        <KpiCard label="Milestones"    value={`${doneMs}/${totalMs}`} icon="🎯" color={theme.purple} sub={`${pendMs} pending`} />
        <KpiCard label="Oldest Active" value={`${oldestDays}d`} icon="⏳" color={theme.orange} sub={oldestTask?.task_name?.slice(0,14)} />
      </div>

      {/* ── ACTIVITY TIMELINE */}
      <Card>
        <SectionHeader title="📈 Activity — Last 30 Days" />
        <ResponsiveContainer width="100%" height={160}>
          <LineChart data={last30}>
            <XAxis dataKey="date" tick={{ fill: theme.textMuted, fontSize: 10 }} tickLine={false} axisLine={false}
              interval={6} />
            <YAxis tick={{ fill: theme.textMuted, fontSize: 10 }} tickLine={false} axisLine={false} width={24} />
            <Tooltip contentStyle={tt.style} />
            <Legend wrapperStyle={{ fontSize: 11, color: theme.textMuted }} />
            <Line type="monotone" dataKey="updates" stroke={theme.accent}  strokeWidth={2} dot={false} name="Updates" />
            <Line type="monotone" dataKey="tasks"   stroke={theme.success} strokeWidth={2} dot={false} name="New Tasks" />
          </LineChart>
        </ResponsiveContainer>
      </Card>

      {/* ── ROW: Status + Priority pie */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <Card>
          <SectionHeader title="Status" />
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={byStatus} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={40} outerRadius={65}>
                {byStatus.map((_, i) => <Cell key={i} fill={theme.chartColors[i]} />)}
              </Pie>
              <Tooltip contentStyle={tt.style} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
        </Card>
        <Card>
          <SectionHeader title="Priority" />
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={byPriority} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={40} outerRadius={65}>
                {byPriority.map((_, i) => <Cell key={i} fill={[theme.danger, theme.warning, theme.success][i] || theme.chartColors[i]} />)}
              </Pie>
              <Tooltip contentStyle={tt.style} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* ── BY DEPARTMENT */}
      {byDept.length > 0 && (
        <Card>
          <SectionHeader title="📂 Tasks by Department" />
          <ResponsiveContainer width="100%" height={Math.max(120, byDept.length * 36)}>
            <BarChart data={byDept} layout="vertical">
              <XAxis type="number" tick={{ fill: theme.textMuted, fontSize: 10 }} tickLine={false} axisLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fill: theme.textSub, fontSize: 11 }} width={100} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tt.style} />
              <Bar dataKey="value" fill={theme.accent} radius={[0,4,4,0]} name="Tasks" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      )}

      {/* ── BY ASSIGNER */}
      {byAssigner.length > 0 && (
        <Card>
          <SectionHeader title="👤 Tasks by Assigned By" />
          <ResponsiveContainer width="100%" height={Math.max(120, byAssigner.length * 36)}>
            <BarChart data={byAssigner} layout="vertical">
              <XAxis type="number" tick={{ fill: theme.textMuted, fontSize: 10 }} tickLine={false} axisLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fill: theme.textSub, fontSize: 11 }} width={100} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tt.style} />
              <Bar dataKey="value" fill={theme.purple} radius={[0,4,4,0]} name="Tasks" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      )}

      {/* ── DAYS ACTIVE */}
      {daysActive.length > 0 && (
        <Card>
          <SectionHeader title="⏳ Days Active per Task" />
          <ResponsiveContainer width="100%" height={Math.max(120, daysActive.length * 36)}>
            <BarChart data={daysActive} layout="vertical">
              <XAxis type="number" tick={{ fill: theme.textMuted, fontSize: 10 }} tickLine={false} axisLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fill: theme.textSub, fontSize: 11 }} width={120} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tt.style} />
              <Bar dataKey="days" fill={theme.orange} radius={[0,4,4,0]} name="Days" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      )}

      {/* ── MILESTONE PROGRESS PER TASK */}
      {msProgress.length > 0 && (
        <Card>
          <SectionHeader title="🎯 Milestone Progress per Task" />
          <ResponsiveContainer width="100%" height={Math.max(120, msProgress.length * 36)}>
            <BarChart data={msProgress} layout="vertical">
              <XAxis type="number" tick={{ fill: theme.textMuted, fontSize: 10 }} tickLine={false} axisLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fill: theme.textSub, fontSize: 11 }} width={120} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tt.style} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="done"    fill={theme.success} radius={[0,0,0,0]} name="Done" stackId="a" />
              <Bar dataKey="pending" fill={theme.border}  radius={[0,4,4,0]} name="Pending" stackId="a" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      )}
    </div>
  );
}
