import React, { useState } from 'react';
import { useTheme } from '../utils/theme';
import { useData } from '../utils/DataContext';
import Dashboard from '../pages/Dashboard';
import TasksPage from '../pages/Tasks';
import GanttPage from '../pages/Gantt';
import QuickAdd from './QuickAdd';

const TABS = [
  { id: 'dashboard', icon: '◈', label: 'Dashboard' },
  { id: 'tasks',     icon: '≡', label: 'Tasks' },
  { id: 'gantt',     icon: '▤', label: 'Gantt' },
];

export default function Layout() {
  const { theme, themeName, toggle } = useTheme();
  const { syncing, reload, tasks } = useData();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showAdd, setShowAdd] = useState(false);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100dvh', background: theme.bg, color: theme.text, maxWidth: 800, margin: '0 auto' }}>

      {/* ── TOP BAR */}
      <header style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '10px 16px', background: theme.bgCard,
        borderBottom: `1px solid ${theme.border}`,
        position: 'sticky', top: 0, zIndex: 100,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 28, height: 28, borderRadius: 8, background: theme.accent, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>
            ◈
          </div>
          <div>
            <p style={{ fontSize: 13, fontWeight: 700, color: theme.text, lineHeight: 1 }}>MIS Task List</p>
            <p style={{ fontSize: 10, color: theme.textMuted }}>{tasks.length} tasks</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          {syncing && <div style={{ width: 6, height: 6, borderRadius: '50%', background: theme.warning, animation: 'pulse 1s infinite' }} />}
          <button onClick={reload} title="Refresh" style={{
            background: theme.bgInput, border: `1px solid ${theme.border}`, borderRadius: 7,
            padding: '5px 8px', color: theme.textSub, cursor: 'pointer', fontSize: 14,
          }}>↻</button>
          <button onClick={toggle} title="Toggle theme" style={{
            background: theme.bgInput, border: `1px solid ${theme.border}`, borderRadius: 7,
            padding: '5px 8px', color: theme.textSub, cursor: 'pointer', fontSize: 14,
          }}>{themeName === 'dark' ? '☀' : '◑'}</button>
          <button onClick={() => setShowAdd(true)} style={{
            background: theme.accent, border: 'none', borderRadius: 7,
            padding: '6px 12px', color: '#fff', cursor: 'pointer', fontSize: 13, fontWeight: 600,
            display: 'flex', alignItems: 'center', gap: 4,
          }}>⚡ Add</button>
        </div>
      </header>

      {/* ── CONTENT */}
      <main style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
        {activeTab === 'dashboard' && <Dashboard />}
        {activeTab === 'tasks'     && <TasksPage />}
        {activeTab === 'gantt'     && <GanttPage />}
      </main>

      {/* ── BOTTOM NAV */}
      <nav style={{
        display: 'flex', background: theme.bgCard,
        borderTop: `1px solid ${theme.border}`,
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}>
        {TABS.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
            flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center',
            padding: '10px 4px 8px', background: 'none', border: 'none', cursor: 'pointer',
            color: activeTab === tab.id ? theme.accent : theme.textMuted,
            borderTop: `2px solid ${activeTab === tab.id ? theme.accent : 'transparent'}`,
            transition: 'all 0.15s',
          }}>
            <span style={{ fontSize: 20, lineHeight: 1 }}>{tab.icon}</span>
            <span style={{ fontSize: 10, marginTop: 3, fontWeight: activeTab === tab.id ? 600 : 400 }}>{tab.label}</span>
          </button>
        ))}
      </nav>

      {showAdd && <QuickAdd onClose={() => setShowAdd(false)} />}
    </div>
  );
}
