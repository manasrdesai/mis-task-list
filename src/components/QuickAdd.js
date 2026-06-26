import React, { useState } from 'react';
import { useData } from '../utils/DataContext';
import { useTheme } from '../utils/theme';
import { Modal, Input, Select, Textarea, Btn, Spinner } from './UI';

const EMPTY = {
  task_name: '', department: '', category: '', priority: '',
  assigned_by: '', start_date: '', tags: '', description: '', business_impact: '', status: 'Active',
};

export default function QuickAdd({ onClose }) {
  const { addTask, config } = useData();
  const { theme } = useTheme();
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');
  const [expanded, setExpanded] = useState(false);

  const set = (k) => (v) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.task_name.trim()) { setErr('Task name is required'); return; }
    if (!form.start_date)        { setErr('Start date is required');  return; }
    setSaving(true);
    setErr('');
    try {
      await addTask(form);
      onClose();
    } catch(ex) {
      setErr(ex.message);
      setSaving(false);
    }
  };

  return (
    <Modal title="⚡ Quick Add Task" onClose={onClose} width={480}>
      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>

        {/* ROW 1 — Task name (full width) */}
        <Input
          label="Task Name" value={form.task_name} onChange={set('task_name')}
          placeholder="e.g. Billing File" required autoFocus
        />

        {/* ROW 2 — Dept + Priority */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <Select label="Department" value={form.department} onChange={set('department')}
            options={config.department || []} placeholder="Select…" />
          <Select label="Priority" value={form.priority} onChange={set('priority')}
            options={config.priority || ['High','Medium','Low']} placeholder="Select…" />
        </div>

        {/* ROW 3 — Category + Assigned By */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <Select label="Category" value={form.category} onChange={set('category')}
            options={config.category || []} placeholder="Select…" />
          <Select label="Assigned By" value={form.assigned_by} onChange={set('assigned_by')}
            options={config.assigned_by || []} placeholder="Select…" />
        </div>

        {/* ROW 4 — Start Date + Status */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <Input label="Start Date" type="date" value={form.start_date} onChange={set('start_date')} required />
          <Select label="Status" value={form.status} onChange={set('status')}
            options={config.status || ['Active','On Hold','Closed']} />
        </div>

        {/* EXPAND for optional fields */}
        <button type="button" onClick={() => setExpanded(x => !x)} style={{
          background: 'none', border: 'none', color: theme.textMuted, fontSize: 12,
          cursor: 'pointer', textAlign: 'left', padding: 0, display: 'flex', alignItems: 'center', gap: 4,
        }}>
          {expanded ? '▲' : '▼'} {expanded ? 'Hide optional fields' : 'Add description, tags, impact…'}
        </button>

        {expanded && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }} className="fade-in">
            <Input label="Tags" value={form.tags} onChange={set('tags')} placeholder="comma, separated" />
            <Textarea label="Description (What you did)" value={form.description} onChange={set('description')}
              placeholder="Describe the actions taken…" rows={2} />
            <Textarea label="Business Impact" value={form.business_impact} onChange={set('business_impact')}
              placeholder="How did this help the business…" rows={2} />
          </div>
        )}

        {err && <p style={{ color: theme.danger, fontSize: 12 }}>{err}</p>}

        <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
          <Btn type="submit" disabled={saving} style={{ flex: 1 }}>
            {saving ? <><Spinner size={14} color="#fff" /> Saving…</> : '✓ Save Task'}
          </Btn>
          <Btn type="button" variant="ghost" onClick={onClose}>Cancel</Btn>
        </div>
      </form>
    </Modal>
  );
}
