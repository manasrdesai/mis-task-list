import React, { useState } from 'react';
import { useData } from '../utils/DataContext';
import { useTheme } from '../utils/theme';
import { Modal, Badge, Btn, Input, Select, Textarea, Spinner } from './UI';

export default function TaskDetail({ task, onClose }) {
  const { theme } = useTheme();
  const {
    config, updateTask, deleteTask,
    addMilestone, updateMilestone, deleteMilestone,
    addUpdate, getTaskMilestones, getTaskUpdates, getDaysActive,
  } = useData();

  const milestones   = getTaskMilestones(task.task_id);
  const taskUpdates  = getTaskUpdates(task.task_id);
  const daysActive   = getDaysActive(task.start_date);

  const [tab,    setTab]    = useState('info');
  const [saving, setSaving] = useState(false);

  // edit form
  const [editForm, setEditForm] = useState({ ...task });
  const setEdit = (k) => (v) => setEditForm(f => ({ ...f, [k]: v }));

  // new milestone form
  const [msName,     setMsName]     = useState('');
  const [msPriority, setMsPriority] = useState('Medium');
  const [msNotes,    setMsNotes]    = useState('');

  // new update
  const [updateText, setUpdateText] = useState('');

  const handleSaveEdit = async () => {
    setSaving(true);
    await updateTask({ ...editForm, task_id: task.task_id });
    setSaving(false);
    setTab('info');
  };

  const handleDeleteTask = async () => {
    if (!window.confirm('Delete this task permanently?')) return;
    await deleteTask(task.task_id);
    onClose();
  };

  const handleAddMilestone = async (e) => {
    e.preventDefault();
    if (!msName.trim()) return;
    setSaving(true);
    await addMilestone({ task_id: task.task_id, milestone_name: msName, priority: msPriority, notes: msNotes, status: 'Pending' });
    setMsName(''); setMsNotes(''); setMsPriority('Medium');
    setSaving(false);
  };

  const toggleMilestone = async (ms) => {
    const newStatus      = ms.status === 'Done' ? 'Pending' : 'Done';
    const completedDate  = newStatus === 'Done' ? new Date().toISOString().split('T')[0] : '';
    await updateMilestone({ ...ms, status: newStatus, completed_date: completedDate });
  };

  const handleAddUpdate = async (e) => {
    e.preventDefault();
    if (!updateText.trim()) return;
    setSaving(true);
    await addUpdate(task.task_id, updateText);
    setUpdateText('');
    setSaving(false);
  };

  const doneMs = milestones.filter(m => m.status === 'Done').length;
  const pct    = milestones.length > 0 ? Math.round((doneMs / milestones.length) * 100) : 0;

  const TABS = ['info', 'milestones', 'updates', 'edit'];

  return (
    <Modal title={task.task_name} onClose={onClose} width={560}>

      {/* Status badges */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 14 }}>
        <Badge label={task.status} />
        <Badge label={task.priority} />
        {task.department && <span style={{ fontSize: 11, color: theme.textMuted, alignSelf: 'center' }}>{task.department}</span>}
        {task.category   && <span style={{ fontSize: 11, color: theme.textMuted, alignSelf: 'center' }}>· {task.category}</span>}
        <span style={{ marginLeft: 'auto', fontSize: 12, color: theme.accent, fontFamily: 'monospace', fontWeight: 600 }}>
          {daysActive}d active
        </span>
      </div>

      {/* Milestone progress bar */}
      {milestones.length > 0 && (
        <div style={{ marginBottom: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
            <span style={{ fontSize: 11, color: theme.textMuted }}>Milestone progress</span>
            <span style={{ fontSize: 11, color: theme.textMuted }}>{doneMs}/{milestones.length} · {pct}%</span>
          </div>
          <div style={{ background: theme.border, borderRadius: 99, height: 5 }}>
            <div style={{ background: theme.success, borderRadius: 99, height: 5, width: `${pct}%`, transition: 'width 0.4s' }} />
          </div>
        </div>
      )}

      {/* Tab bar */}
      <div style={{ display: 'flex', gap: 2, marginBottom: 16, background: theme.bgInput, borderRadius: 8, padding: 3 }}>
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            flex: 1, padding: '6px 4px', fontSize: 12, fontWeight: tab === t ? 600 : 400,
            background: tab === t ? theme.bgCard : 'transparent',
            color: tab === t ? theme.text : theme.textMuted,
            border: 'none', borderRadius: 6, cursor: 'pointer',
            textTransform: 'capitalize', transition: 'all 0.15s',
            boxShadow: tab === t ? `0 1px 3px rgba(0,0,0,0.2)` : 'none',
          }}>{t}</button>
        ))}
      </div>

      {/* ── INFO */}
      {tab === 'info' && (
        <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <InfoRow label="Task ID"     value={task.task_id} mono />
          <InfoRow label="Assigned By" value={task.assigned_by} />
          <InfoRow label="Start Date"  value={task.start_date} />
          <InfoRow label="Days Active" value={`${daysActive} days`} />
          {task.tags && <InfoRow label="Tags" value={task.tags} />}
          {task.description && (
            <div style={{ paddingTop: 6 }}>
              <p style={{ fontSize: 11, fontWeight: 600, color: theme.textMuted, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6 }}>Description</p>
              <p style={{ fontSize: 13, color: theme.textSub, lineHeight: 1.7 }}>{task.description}</p>
            </div>
          )}
          {task.business_impact && (
            <div style={{ paddingTop: 6 }}>
              <p style={{ fontSize: 11, fontWeight: 600, color: theme.textMuted, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6 }}>Business Impact</p>
              <p style={{ fontSize: 13, color: theme.textSub, lineHeight: 1.7 }}>{task.business_impact}</p>
            </div>
          )}
          <div style={{ paddingTop: 8, borderTop: `1px solid ${theme.border}` }}>
            <Btn variant="danger" size="sm" onClick={handleDeleteTask}>🗑 Delete Task</Btn>
          </div>
        </div>
      )}

      {/* ── MILESTONES */}
      {tab === 'milestones' && (
        <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>

          {milestones.length === 0 && (
            <p style={{ color: theme.textMuted, fontSize: 13, textAlign: 'center', padding: '12px 0' }}>No milestones yet. Add one below.</p>
          )}

          {milestones.map(ms => (
            <div key={ms.milestone_id} style={{
              display: 'flex', alignItems: 'flex-start', gap: 10, padding: 12,
              borderRadius: 8, background: theme.bgInput,
              border: `1px solid ${ms.status === 'Done' ? theme.success + '55' : theme.border}`,
            }}>
              {/* Checkbox */}
              <button onClick={() => toggleMilestone(ms)} style={{
                width: 22, height: 22, borderRadius: 5, flexShrink: 0, marginTop: 1,
                border: `2px solid ${ms.status === 'Done' ? theme.success : theme.border}`,
                background: ms.status === 'Done' ? theme.success : 'transparent',
                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {ms.status === 'Done' && <span style={{ color: '#fff', fontSize: 12, fontWeight: 700 }}>✓</span>}
              </button>

              <div style={{ flex: 1 }}>
                <p style={{
                  fontSize: 13, fontWeight: 500,
                  color: ms.status === 'Done' ? theme.textMuted : theme.text,
                  textDecoration: ms.status === 'Done' ? 'line-through' : 'none',
                }}>{ms.milestone_name}</p>
                <div style={{ display: 'flex', gap: 6, marginTop: 4, alignItems: 'center' }}>
                  <Badge label={ms.priority} />
                  {ms.status === 'Done' && ms.completed_date && (
                    <span style={{ fontSize: 11, color: theme.textMuted }}>✓ {ms.completed_date}</span>
                  )}
                </div>
                {ms.notes && <p style={{ fontSize: 12, color: theme.textMuted, marginTop: 4 }}>{ms.notes}</p>}
              </div>

              <button onClick={() => deleteMilestone(ms.milestone_id)} style={{
                background: 'none', border: 'none', color: theme.textMuted,
                cursor: 'pointer', fontSize: 18, padding: '0 2px', lineHeight: 1,
              }}>×</button>
            </div>
          ))}

          {/* Add milestone form */}
          <form onSubmit={handleAddMilestone} style={{
            display: 'flex', flexDirection: 'column', gap: 8,
            paddingTop: 12, borderTop: `1px solid ${theme.border}`,
          }}>
            <p style={{ fontSize: 11, fontWeight: 600, color: theme.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 }}>Add Milestone</p>
            <input
              value={msName} onChange={e => setMsName(e.target.value)}
              placeholder="Milestone name…"
              style={{
                background: theme.bgInput, border: `1px solid ${theme.border}`,
                borderRadius: 8, padding: '9px 12px', color: theme.text, fontSize: 13, outline: 'none',
              }}
            />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <Select label="Priority" value={msPriority} onChange={setMsPriority}
                options={config.priority || ['High','Medium','Low']} />
              <Input label="Notes" value={msNotes} onChange={setMsNotes} placeholder="Optional" />
            </div>
            <Btn type="submit" size="sm" disabled={saving || !msName.trim()}>
              {saving ? <Spinner size={12} color="#fff" /> : '+ Add Milestone'}
            </Btn>
          </form>
        </div>
      )}

      {/* ── UPDATES */}
      {tab === 'updates' && (
        <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <form onSubmit={handleAddUpdate} style={{ display: 'flex', gap: 8 }}>
            <input
              value={updateText} onChange={e => setUpdateText(e.target.value)}
              placeholder="Log what you did today…"
              style={{
                flex: 1, background: theme.bgInput, border: `1px solid ${theme.border}`,
                borderRadius: 8, padding: '9px 12px', color: theme.text, fontSize: 13, outline: 'none',
              }}
            />
            <Btn type="submit" disabled={saving || !updateText.trim()}>
              {saving ? <Spinner size={14} color="#fff" /> : 'Log'}
            </Btn>
          </form>

          {taskUpdates.length === 0 && (
            <p style={{ color: theme.textMuted, fontSize: 13, textAlign: 'center', padding: '12px 0' }}>No updates logged yet.</p>
          )}

          {taskUpdates.map(u => (
            <div key={u.update_id} style={{ display: 'flex', gap: 10, paddingBottom: 12, borderBottom: `1px solid ${theme.border}` }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: theme.accent, marginTop: 5, flexShrink: 0 }} />
              <div>
                <p style={{ fontSize: 13, color: theme.text, lineHeight: 1.5 }}>{u.update_text}</p>
                <p style={{ fontSize: 11, color: theme.textMuted, marginTop: 3 }}>{u.update_date}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── EDIT */}
      {tab === 'edit' && (
        <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Input label="Task Name" value={editForm.task_name} onChange={setEdit('task_name')} required />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <Select label="Department" value={editForm.department} onChange={setEdit('department')} options={config.department || []} />
            <Select label="Priority"   value={editForm.priority}   onChange={setEdit('priority')}   options={config.priority   || ['High','Medium','Low']} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <Select label="Category"    value={editForm.category}    onChange={setEdit('category')}    options={config.category    || []} />
            <Select label="Status"      value={editForm.status}      onChange={setEdit('status')}      options={config.status      || ['Active','On Hold','Closed']} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <Select label="Assigned By" value={editForm.assigned_by} onChange={setEdit('assigned_by')} options={config.assigned_by || []} />
            <Input  label="Start Date"  value={editForm.start_date}  onChange={setEdit('start_date')}  type="date" />
          </div>
          <Input label="Tags" value={editForm.tags || ''} onChange={setEdit('tags')} placeholder="comma, separated" />
          <Textarea label="Description"     value={editForm.description     || ''} onChange={setEdit('description')}     rows={3} />
          <Textarea label="Business Impact" value={editForm.business_impact || ''} onChange={setEdit('business_impact')} rows={3} />
          <div style={{ display: 'flex', gap: 8 }}>
            <Btn onClick={handleSaveEdit} disabled={saving} style={{ flex: 1 }}>
              {saving ? <><Spinner size={14} color="#fff" /> Saving…</> : '✓ Save Changes'}
            </Btn>
            <Btn variant="ghost" onClick={() => setTab('info')}>Cancel</Btn>
          </div>
        </div>
      )}

    </Modal>
  );
}

function InfoRow({ label, value, mono }) {
  const { theme } = useTheme();
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
      <span style={{ fontSize: 11, fontWeight: 600, color: theme.textMuted, textTransform: 'uppercase', letterSpacing: 0.5, flexShrink: 0 }}>{label}</span>
      <span style={{ fontSize: 13, color: theme.text, textAlign: 'right', fontFamily: mono ? 'monospace' : 'inherit' }}>{value || '—'}</span>
    </div>
  );
}
