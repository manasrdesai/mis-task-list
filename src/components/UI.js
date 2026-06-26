import React from 'react';
import { useTheme } from '../utils/theme';

// ─── BADGE ────────────────────────────────────────────────────────────────────
export function Badge({ label, color }) {
  const { theme } = useTheme();
  const colorMap = {
    High: theme.danger, Medium: theme.warning, Low: theme.success,
    Active: theme.accent, 'On Hold': theme.warning, Closed: theme.textMuted,
    Done: theme.success, Pending: theme.textSub,
    default: theme.textMuted,
  };
  const bg = colorMap[label] || colorMap.default;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center',
      padding: '2px 8px', borderRadius: 99,
      fontSize: 11, fontWeight: 600, letterSpacing: 0.3,
      background: bg + '22', color: bg, border: `1px solid ${bg}44`,
      whiteSpace: 'nowrap',
    }}>{label}</span>
  );
}

// ─── BUTTON ───────────────────────────────────────────────────────────────────
export function Btn({ children, onClick, variant = 'primary', size = 'md', disabled, style, type = 'button' }) {
  const { theme } = useTheme();
  const base = {
    display: 'inline-flex', alignItems: 'center', gap: 6,
    borderRadius: 8, fontWeight: 500, border: 'none',
    cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.5 : 1,
    transition: 'all 0.15s',
    fontSize: size === 'sm' ? 12 : size === 'lg' ? 15 : 13,
    padding: size === 'sm' ? '5px 10px' : size === 'lg' ? '10px 20px' : '7px 14px',
  };
  const variants = {
    primary:  { background: theme.accent,   color: '#fff' },
    secondary:{ background: theme.bgInput,  color: theme.text, border: `1px solid ${theme.border}` },
    danger:   { background: theme.danger,   color: '#fff' },
    ghost:    { background: 'transparent',  color: theme.textSub, border: `1px solid ${theme.border}` },
    success:  { background: theme.success,  color: '#fff' },
  };
  return (
    <button type={type} onClick={onClick} disabled={disabled} style={{ ...base, ...variants[variant], ...style }}>
      {children}
    </button>
  );
}

// ─── INPUT ────────────────────────────────────────────────────────────────────
export function Input({ label, value, onChange, placeholder, type = 'text', required, autoFocus, style }) {
  const { theme } = useTheme();
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      {label && <label style={{ fontSize: 11, fontWeight: 600, color: theme.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 }}>{label}{required && <span style={{ color: theme.danger }}> *</span>}</label>}
      <input
        type={type} value={value} onChange={e => onChange(e.target.value)}
        placeholder={placeholder} required={required} autoFocus={autoFocus}
        style={{
          background: theme.bgInput, border: `1px solid ${theme.border}`,
          borderRadius: 8, padding: '9px 12px', color: theme.text,
          fontSize: 13, outline: 'none', width: '100%',
          transition: 'border 0.15s', ...style,
        }}
        onFocus={e => e.target.style.borderColor = theme.accent}
        onBlur={e => e.target.style.borderColor = theme.border}
      />
    </div>
  );
}

// ─── SELECT ───────────────────────────────────────────────────────────────────
export function Select({ label, value, onChange, options = [], required, placeholder }) {
  const { theme } = useTheme();
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      {label && <label style={{ fontSize: 11, fontWeight: 600, color: theme.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 }}>{label}{required && <span style={{ color: theme.danger }}> *</span>}</label>}
      <select
        value={value} onChange={e => onChange(e.target.value)} required={required}
        style={{
          background: theme.bgInput, border: `1px solid ${theme.border}`,
          borderRadius: 8, padding: '9px 12px', color: value ? theme.text : theme.textMuted,
          fontSize: 13, outline: 'none', width: '100%', cursor: 'pointer',
          appearance: 'none', backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
          backgroundRepeat: 'no-repeat', backgroundPosition: 'right 10px center',
        }}
        onFocus={e => e.target.style.borderColor = theme.accent}
        onBlur={e => e.target.style.borderColor = theme.border}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );
}

// ─── TEXTAREA ─────────────────────────────────────────────────────────────────
export function Textarea({ label, value, onChange, placeholder, rows = 3 }) {
  const { theme } = useTheme();
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      {label && <label style={{ fontSize: 11, fontWeight: 600, color: theme.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 }}>{label}</label>}
      <textarea
        value={value} onChange={e => onChange(e.target.value)}
        placeholder={placeholder} rows={rows}
        style={{
          background: theme.bgInput, border: `1px solid ${theme.border}`,
          borderRadius: 8, padding: '9px 12px', color: theme.text,
          fontSize: 13, outline: 'none', width: '100%', resize: 'vertical',
          transition: 'border 0.15s',
        }}
        onFocus={e => e.target.style.borderColor = theme.accent}
        onBlur={e => e.target.style.borderColor = theme.border}
      />
    </div>
  );
}

// ─── CARD ─────────────────────────────────────────────────────────────────────
export function Card({ children, style, onClick }) {
  const { theme } = useTheme();
  return (
    <div onClick={onClick} style={{
      background: theme.bgCard, border: `1px solid ${theme.border}`,
      borderRadius: 12, padding: 16,
      cursor: onClick ? 'pointer' : 'default',
      transition: 'border-color 0.15s, transform 0.15s',
      ...style,
    }}
    onMouseEnter={e => { if(onClick){ e.currentTarget.style.borderColor = theme.accent; e.currentTarget.style.transform = 'translateY(-1px)'; }}}
    onMouseLeave={e => { if(onClick){ e.currentTarget.style.borderColor = theme.border; e.currentTarget.style.transform = 'translateY(0)'; }}}
    >
      {children}
    </div>
  );
}

// ─── MODAL ────────────────────────────────────────────────────────────────────
export function Modal({ title, children, onClose, width = 520 }) {
  const { theme } = useTheme();
  return (
    <div onClick={onClose} style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 1000, padding: 16,
    }}>
      <div onClick={e => e.stopPropagation()} className="slide-up" style={{
        background: theme.bgCard, border: `1px solid ${theme.border}`,
        borderRadius: 16, width: '100%', maxWidth: width,
        maxHeight: '90vh', overflow: 'auto',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: `1px solid ${theme.border}` }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, color: theme.text }}>{title}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: theme.textMuted, fontSize: 20, cursor: 'pointer', lineHeight: 1 }}>×</button>
        </div>
        <div style={{ padding: 20 }}>{children}</div>
      </div>
    </div>
  );
}

// ─── KPI CARD ─────────────────────────────────────────────────────────────────
export function KpiCard({ label, value, icon, color, sub }) {
  const { theme } = useTheme();
  return (
    <div style={{
      background: theme.bgCard, border: `1px solid ${theme.border}`,
      borderRadius: 12, padding: '14px 16px',
      borderLeft: `3px solid ${color || theme.accent}`,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 11, fontWeight: 600, color: theme.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 }}>{label}</span>
        <span style={{ fontSize: 18 }}>{icon}</span>
      </div>
      <div style={{ fontSize: 28, fontWeight: 700, color: color || theme.text, marginTop: 4, fontFamily: "'JetBrains Mono', monospace" }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: theme.textMuted, marginTop: 2 }}>{sub}</div>}
    </div>
  );
}

// ─── EMPTY STATE ──────────────────────────────────────────────────────────────
export function Empty({ icon = '📋', message, action }) {
  const { theme } = useTheme();
  return (
    <div style={{ textAlign: 'center', padding: '40px 20px' }}>
      <div style={{ fontSize: 40, marginBottom: 12 }}>{icon}</div>
      <p style={{ color: theme.textMuted, fontSize: 13 }}>{message}</p>
      {action}
    </div>
  );
}

// ─── SPINNER ──────────────────────────────────────────────────────────────────
export function Spinner({ size = 20, color }) {
  const { theme } = useTheme();
  return (
    <div className="spin" style={{
      width: size, height: size, border: `2px solid ${theme.border}`,
      borderTopColor: color || theme.accent, borderRadius: '50%',
      display: 'inline-block',
    }} />
  );
}

// ─── SECTION HEADER ───────────────────────────────────────────────────────────
export function SectionHeader({ title, action }) {
  const { theme } = useTheme();
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
      <h2 style={{ fontSize: 15, fontWeight: 600, color: theme.text }}>{title}</h2>
      {action}
    </div>
  );
}
