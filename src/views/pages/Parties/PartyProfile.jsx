import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Toaster, toast } from 'sonner'
import {
    getParty,
    getCommitments,
    getCommitmentSummary,
    createCommitment,
    updateCommitment,
    deleteCommitment,
} from '../../../services/Parties.Service'

/* ─────────────────────────────────────────────────────────────
   DESIGN TOKENS  (identical to TripTab / VehicleDetail)
───────────────────────────────────────────────────────────── */
const T = {
    navy: '#0f1629',
    navyMid: '#1e2a45',
    navyLight: '#2d3f5f',
    blue: '#2563eb',
    blueLight: '#eff6ff',
    blueMid: '#bfdbfe',
    amber: '#d97706',
    amberLight: '#fffbeb',
    amberMid: '#fde68a',
    slate: '#64748b',
    slateLight: '#f8fafc',
    border: '#e2e8f0',
    borderHover: '#cbd5e1',
    white: '#ffffff',
    textPrimary: '#0f172a',
    textSecond: '#475569',
    textMuted: '#94a3b8',
    danger: '#dc2626',
    dangerLight: '#fef2f2',
    dangerBorder: '#fecaca',
    success: '#16a34a',
    successLight: '#f0fdf4',
    warn: '#ea580c',
    warnLight: '#fff7ed',
    violet: '#7c3aed',
    violetLight: '#f5f3ff',
}

/* ─────────────────────────────────────────────────────────────
   SVG ICONS
───────────────────────────────────────────────────────────── */
const Icon = ({ name, size = 16, color = 'currentColor', style: sx }) => {
    const paths = {
        back: 'M19 12H5M12 19l-7-7 7-7',
        plus: 'M12 5v14M5 12h14',
        trash: 'M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6',
        pencil: 'M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4z',
        close: 'M18 6L6 18M6 6l12 12',
        check: 'M20 6L9 17l-5-5',
        alert: 'M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0zM12 9v4m0 4h.01',
        pin: 'M12 21s7-6.1 7-11.5A7 7 0 0 0 5 9.5C5 14.9 12 21 12 21zm0-9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
        phone: 'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.1-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.3 1.8.6 2.7a2 2 0 0 1-.5 2.1L8 9.7a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.5c.9.3 1.8.5 2.7.6a2 2 0 0 1 1.7 2.1z',
        mail: 'M4 4h16v16H4zM22 6l-10 7L2 6',
        doc: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M9 13h6M9 17h6',
        hash: 'M4 9h16M4 15h16M10 3L8 21M16 3l-2 18',
        rupee: 'M6 3h12M6 8h12M15 21L9 8m0 0h1.5a4.5 4.5 0 0 1 0 9H9l6 4',
        stack: 'M12 2 2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5',
        info: 'M12 2a10 10 0 1 0 0 20A10 10 0 0 0 12 2zm0 9v5m0-9h.01',
        truck: 'M1 3h11v9H1zm11 3h3l2 2v4h-5zM4 15a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm11 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z',
        wallet: 'M20 12V8H6a2 2 0 0 1 0-4h12v4M4 6v12a2 2 0 0 0 2 2h14v-4M18 12a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
    }
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
            stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"
            style={{ flexShrink: 0, ...sx }}>
            <path d={paths[name] || paths.info} />
        </svg>
    )
}

/* ─────────────────────────────────────────────────────────────
   STATUS CONFIG
───────────────────────────────────────────────────────────── */
const STATUS = {
    pending: { bg: T.amberLight, color: T.amber, border: T.amberMid },
    partial: { bg: T.blueLight, color: T.blue, border: T.blueMid },
    paid: { bg: T.successLight, color: T.success, border: '#bbf7d0' },
}

const EMPTY_FORM = {
    vehicleNumber: '',
    amount: '',
    date: '',
    pendingAmount: '',
    pendingVia: '',
    notes: '',
    status: 'pending',
}

const fmt = (n) =>
    n != null ? `₹${Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '—'

/* ─────────────────────────────────────────────────────────────
   REUSABLE PRIMITIVES  (same shapes as TripTab)
───────────────────────────────────────────────────────────── */
const Field = ({ label, required, children, hint }) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
        <label style={{ fontSize: 11, fontWeight: 700, color: T.textSecond, letterSpacing: '0.04em' }}>
            {label}{required && <span style={{ color: T.danger, marginLeft: 2 }}>*</span>}
        </label>
        {children}
        {hint && <span style={{ fontSize: 10, color: T.textMuted }}>{hint}</span>}
    </div>
)

const inputStyle = (readOnly) => ({
    width: '100%', padding: '8px 11px', borderRadius: 7,
    border: `1px solid ${T.border}`, fontSize: 13, color: readOnly ? T.textMuted : T.textPrimary,
    background: readOnly ? T.slateLight : T.white,
    outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box',
    transition: 'border-color 0.12s',
})

const StatPill = ({ icon, label, value, accent, style: sx }) => (
    <div style={{
        display: 'flex', alignItems: 'center', gap: 8,
        padding: '10px 16px', borderRadius: 8, background: accent + '12',
        border: `1px solid ${accent}30`, ...sx,
    }}>
        <Icon name={icon} size={14} color={accent} />
        <span style={{ fontSize: 12, color: T.textMuted }}>{label}</span>
        <span style={{ fontSize: 13, fontWeight: 700, color: T.textPrimary }}>{value}</span>
    </div>
)

const Btn = ({ onClick, disabled, variant = 'primary', size = 'md', children, style: sx, type }) => {
    const base = {
        display: 'inline-flex', alignItems: 'center', gap: 6,
        padding: size === 'sm' ? '5px 12px' : '8px 18px',
        borderRadius: 7, fontSize: size === 'sm' ? 12 : 13,
        fontWeight: 600, cursor: disabled ? 'not-allowed' : 'pointer',
        border: '1px solid transparent', transition: 'all 0.12s',
        fontFamily: 'inherit', opacity: disabled ? 0.6 : 1, ...sx,
    }
    const variants = {
        primary: { background: T.navy, color: T.white, borderColor: T.navy },
        secondary: { background: T.white, color: T.textSecond, borderColor: T.border },
        danger: { background: T.dangerLight, color: T.danger, borderColor: T.dangerBorder },
        dangerSolid: { background: T.danger, color: T.white, borderColor: T.danger },
    }
    return (
        <button type={type || 'button'} style={{ ...base, ...variants[variant] }} onClick={onClick} disabled={disabled}
            onMouseEnter={e => { if (!disabled) e.currentTarget.style.opacity = '0.85' }}
            onMouseLeave={e => { e.currentTarget.style.opacity = '1' }}>
            {children}
        </button>
    )
}

const Modal = ({ visible, onClose, title, children, footer }) => {
    if (!visible) return null
    return (
        <div style={{
            position: 'fixed', inset: 0, zIndex: 1000,
            background: 'rgba(15,22,41,0.55)', backdropFilter: 'blur(3px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24,
        }}
            onClick={e => { if (e.target === e.currentTarget) onClose() }}>
            <div style={{
                background: T.white, borderRadius: 14, width: '100%', maxWidth: 640,
                boxShadow: '0 20px 60px rgba(15,22,41,0.2)',
                display: 'flex', flexDirection: 'column', maxHeight: '90vh',
            }}>
                <div style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '18px 22px', borderBottom: `1px solid ${T.border}`
                }}>
                    <span style={{ fontSize: 15, fontWeight: 800, color: T.textPrimary }}>{title}</span>
                    <button onClick={onClose} style={{
                        background: 'none', border: 'none', cursor: 'pointer',
                        padding: 4, borderRadius: 5, display: 'flex',
                        color: T.textMuted, transition: 'color 0.12s'
                    }}
                        onMouseEnter={e => e.currentTarget.style.color = T.textPrimary}
                        onMouseLeave={e => e.currentTarget.style.color = T.textMuted}>
                        <Icon name="close" size={16} />
                    </button>
                </div>
                <div style={{ padding: '22px 22px 4px', overflowY: 'auto', flex: 1 }}>
                    {children}
                </div>
                <div style={{
                    display: 'flex', justifyContent: 'flex-end', gap: 10,
                    padding: '16px 22px', borderTop: `1px solid ${T.border}`
                }}>
                    {footer}
                </div>
            </div>
        </div>
    )
}

const th = {
    padding: '6px 10px', fontSize: 11, fontWeight: 700, color: T.slate,
    textTransform: 'uppercase', letterSpacing: '0.06em',
    background: T.slateLight, borderBottom: `1px solid ${T.border}`,
    whiteSpace: 'nowrap', lineHeight: 1.2,
}
const td = (muted) => ({
    padding: '5px 10px', fontSize: 12.5,
    color: muted ? T.textMuted : T.textPrimary,
    borderBottom: `1px solid ${T.border}`, verticalAlign: 'middle',
    lineHeight: 1.3,
})

/* ─────────────────────────────────────────────────────────────
   PARTY PROFILE
───────────────────────────────────────────────────────────── */
export default function PartyProfile() {
    const { id } = useParams()
    const navigate = useNavigate()

    const [party, setParty] = useState(null)
    const [commitments, setCommitments] = useState([])
    const [summary, setSummary] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const [modal, setModal] = useState(false)
    const [editingId, setEditingId] = useState(null)
    const [form, setForm] = useState(EMPTY_FORM)
    const [saving, setSaving] = useState(false)
    const [delId, setDelId] = useState(null)

    const fetchAll = async () => {
        setLoading(true)
        try {
            const [p, c, s] = await Promise.all([
                getParty(id),
                getCommitments(id),
                getCommitmentSummary(id),
            ])
            setParty(p)
            setCommitments(c)
            setSummary(s)
        } catch {
            setError('Failed to load party details.')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => { fetchAll() }, [id])

    const field = (k) => ({
        value: form[k],
        onChange: e => setForm(prev => ({ ...prev, [k]: e.target.value })),
    })

    const openCreate = () => {
        setForm(EMPTY_FORM)
        setEditingId(null)
        setModal(true)
    }

    const openEdit = (c) => {
        setForm({
            vehicleNumber: c.vehicleNumber ?? '',
            amount: c.amount,
            date: c.date,
            pendingAmount: c.pendingAmount ?? '',
            pendingVia: c.pendingVia ?? '',
            notes: c.notes ?? '',
            status: c.status,
        })
        setEditingId(c.id)
        setModal(true)
    }

    const handleSubmit = async () => {
        setSaving(true)
        try {
            const dto = {
                ...form,
                amount: Number(form.amount),
                pendingAmount: form.pendingAmount ? Number(form.pendingAmount) : 0,
            }
            if (editingId) {
                await updateCommitment(id, editingId, dto)
                toast.success('Commitment updated', { icon: <Icon name="check" size={16} color={T.success} /> })
            } else {
                await createCommitment(id, dto)
                toast.success('Commitment added', { icon: <Icon name="check" size={16} color={T.success} /> })
            }
            setModal(false)
            fetchAll()
        } catch (e) {
            const msg = e?.response?.data?.message || 'Failed to save commitment.'
            setError(msg)
            toast.error('Something went wrong', { description: msg, icon: <Icon name="alert" size={16} color={T.danger} /> })
        } finally {
            setSaving(false)
        }
    }

    const handleDelete = async (cid) => {
        try {
            await deleteCommitment(id, cid)
            toast.success('Commitment deleted', { icon: <Icon name="trash" size={16} color={T.danger} /> })
            fetchAll()
        } catch {
            setError('Failed to delete commitment.')
            toast.error('Failed to delete commitment.')
        } finally {
            setDelId(null)
        }
    }

    if (loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}>
                <div style={{
                    width: 28, height: 28, border: `2.5px solid ${T.border}`,
                    borderTopColor: T.blue, borderRadius: '50%',
                    animation: 'spin 0.7s linear infinite'
                }} />
                <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
            </div>
        )
    }
    if (!party) return <div style={{ textAlign: 'center', padding: 60, color: T.textMuted }}>Party not found</div>

    return (
        <div style={{
            fontFamily: "'Geist', 'DM Sans', system-ui, sans-serif",
            padding: '24px', maxWidth: 1200, margin: '0 auto',
        }}>
            <Toaster
                position="bottom-right"
                toastOptions={{
                    style: {
                        background: T.white, border: `1px solid ${T.border}`, borderRadius: 10,
                        boxShadow: '0 12px 32px rgba(15,22,41,0.14)',
                        fontFamily: "'Geist', 'DM Sans', system-ui, sans-serif",
                        fontSize: 13, color: T.textPrimary, padding: '14px 16px',
                    },
                }}
            />
            <style>{`
        @keyframes spin { to { transform: rotate(360deg) } }
        input:focus, select:focus, textarea:focus { border-color: #2563eb !important; box-shadow: 0 0 0 3px rgba(37,99,235,0.1) }
      `}</style>

            {/* ── back ── */}
            <button onClick={() => navigate(-1)} style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                background: 'none', border: 'none', cursor: 'pointer',
                color: T.textSecond, fontSize: 13, fontWeight: 600, padding: 0, marginBottom: 18,
            }}>
                <Icon name="back" size={14} /> Back
            </button>

            {/* ── error banner ── */}
            {error && (
                <div style={{
                    display: 'flex', alignItems: 'center', gap: 10, padding: '11px 14px',
                    background: T.dangerLight, border: `1px solid ${T.dangerBorder}`,
                    borderRadius: 8, marginBottom: 16
                }}>
                    <Icon name="alert" size={15} color={T.danger} />
                    <span style={{ flex: 1, fontSize: 13, color: T.danger }}>{error}</span>
                    <button onClick={() => setError('')} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', padding: 2 }}>
                        <Icon name="close" size={13} color={T.danger} />
                    </button>
                </div>
            )}

            {/* ── party header card ── */}
            <div style={{
                display: 'flex', alignItems: 'center', gap: 18,
                background: T.navy, borderRadius: 14, padding: '22px 26px', marginBottom: 18,
                boxShadow: '0 12px 32px rgba(15,22,41,0.18)',
            }}>
                <div style={{
                    width: 52, height: 52, borderRadius: 12, background: 'rgba(255,255,255,0.08)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                    border: '1px solid rgba(255,255,255,0.12)',
                }}>
                    <span style={{ fontSize: 20, fontWeight: 800, color: T.white }}>
                        {party.name?.charAt(0)?.toUpperCase() || '?'}
                    </span>
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                    <h2 style={{ margin: 0, fontSize: 19, fontWeight: 800, color: T.white }}>{party.name}</h2>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, marginTop: 8 }}>
                        {party.location && (
                            <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12.5, color: 'rgba(255,255,255,0.7)' }}>
                                <Icon name="pin" size={13} color="rgba(255,255,255,0.55)" /> {party.location}
                            </span>
                        )}
                        {party.phone && (
                            <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12.5, color: 'rgba(255,255,255,0.7)' }}>
                                <Icon name="phone" size={13} color="rgba(255,255,255,0.55)" /> {party.phone}
                            </span>
                        )}
                        {party.email && (
                            <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12.5, color: 'rgba(255,255,255,0.7)' }}>
                                <Icon name="mail" size={13} color="rgba(255,255,255,0.55)" /> {party.email}
                            </span>
                        )}
                        {party.gstNumber && (
                            <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12.5, color: 'rgba(255,255,255,0.7)' }}>
                                <Icon name="doc" size={13} color="rgba(255,255,255,0.55)" /> GST {party.gstNumber}
                            </span>
                        )}
                    </div>
                    {party.notes && (
                        <p style={{ margin: '10px 0 0', fontSize: 12.5, color: 'rgba(255,255,255,0.5)' }}>{party.notes}</p>
                    )}
                </div>
            </div>

            {/* ── summary strip ── */}
            {summary && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 20 }}>
                    <StatPill icon="stack" label="Commitments" value={summary.count} accent={T.blue} />
                    <StatPill icon="rupee" label="Total Amount" value={fmt(summary.totalAmount)} accent={T.slate} />
                    <StatPill
                        icon="wallet"
                        label="Total Pending"
                        value={fmt(summary.totalPending)}
                        accent={Number(summary.totalPending) > 0 ? T.danger : T.success}
                        style={{ marginLeft: 'auto' }}
                    />
                </div>
            )}

            {/* ── section header ── */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Icon name="hash" size={14} color={T.textMuted} />
                    <span style={{ fontSize: 13, color: T.textMuted }}>
                        <strong style={{ color: T.textPrimary }}>{commitments.length}</strong>
                        {' '}commitment{commitments.length !== 1 ? 's' : ''}
                    </span>
                </div>
                <Btn onClick={openCreate}><Icon name="plus" size={13} color={T.white} /> Add Commitment</Btn>
            </div>

            {/* ── table ── */}
            <div style={{ border: `1px solid ${T.border}`, borderRadius: 10, overflow: 'hidden' }}>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr>
                                <th style={th}>Date</th>
                                <th style={th}>Vehicle</th>
                                <th style={{ ...th, textAlign: 'right' }}>Amount</th>
                                <th style={{ ...th, textAlign: 'right' }}>Pending</th>
                                <th style={th}>Pending Via</th>
                                <th style={th}>Status</th>
                                <th style={th}>Notes</th>
                                <th style={{ ...th, width: 80, textAlign: 'center' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {commitments.length === 0 ? (
                                <tr>
                                    <td colSpan={8} style={{ padding: '40px 20px', textAlign: 'center' }}>
                                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                                            <Icon name="stack" size={28} color={T.border} />
                                            <span style={{ fontSize: 13, color: T.textMuted }}>No commitments yet</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : commitments.map((c, i) => (
                                <tr key={c.id}
                                    style={{ background: i % 2 === 0 ? T.white : T.slateLight + '80' }}
                                    onMouseEnter={e => e.currentTarget.style.background = T.blueLight}
                                    onMouseLeave={e => e.currentTarget.style.background = i % 2 === 0 ? T.white : T.slateLight + '80'}>
                                    <td style={td()}>
                                        {c.date ? new Date(c.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: '2-digit' }) : '—'}
                                    </td>
                                    <td style={td(true)}>{c.vehicleNumber || '—'}</td>
                                    <td style={{ ...td(), textAlign: 'right', fontWeight: 700 }}>{fmt(c.amount)}</td>
                                    <td style={{
                                        ...td(), textAlign: 'right', fontWeight: 700,
                                        color: Number(c.pendingAmount) > 0 ? T.danger : T.success,
                                    }}>
                                        {fmt(c.pendingAmount)}
                                    </td>
                                    <td style={td(true)}>{c.pendingVia || '—'}</td>
                                    <td style={td()}>
                                        <span style={{
                                            display: 'inline-flex', padding: '3px 9px', borderRadius: 20,
                                            fontSize: 11, fontWeight: 600, textTransform: 'capitalize',
                                            background: STATUS[c.status]?.bg, color: STATUS[c.status]?.color,
                                            border: `1px solid ${STATUS[c.status]?.border}`,
                                        }}>
                                            {c.status}
                                        </span>
                                    </td>
                                    <td style={{ ...td(true), maxWidth: 200, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                        {c.notes || '—'}
                                    </td>
                                    <td style={{ ...td(), textAlign: 'center' }}>
                                        <span style={{ display: 'flex', gap: 4, justifyContent: 'center' }}>
                                            {delId === c.id ? (
                                                <>
                                                    <Btn size="sm" variant="dangerSolid" onClick={() => handleDelete(c.id)}>Yes</Btn>
                                                    <Btn size="sm" variant="secondary" onClick={() => setDelId(null)}>No</Btn>
                                                </>
                                            ) : (
                                                <>
                                                    <button onClick={() => openEdit(c)} style={{
                                                        background: 'none', border: 'none', cursor: 'pointer',
                                                        padding: '4px 6px', borderRadius: 6, color: T.textMuted,
                                                    }}
                                                        onMouseEnter={e => e.currentTarget.style.color = T.blue}
                                                        onMouseLeave={e => e.currentTarget.style.color = T.textMuted}>
                                                        <Icon name="pencil" size={14} />
                                                    </button>
                                                    <button onClick={() => setDelId(c.id)} style={{
                                                        background: 'none', border: 'none', cursor: 'pointer',
                                                        padding: '4px 6px', borderRadius: 6, color: T.textMuted,
                                                    }}
                                                        onMouseEnter={e => e.currentTarget.style.color = T.danger}
                                                        onMouseLeave={e => e.currentTarget.style.color = T.textMuted}>
                                                        <Icon name="trash" size={14} />
                                                    </button>
                                                </>
                                            )}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* ── add / edit modal ── */}
            <Modal
                visible={modal}
                onClose={() => { setModal(false); setEditingId(null) }}
                title={editingId ? 'Edit Commitment' : 'New Commitment'}
                footer={<>
                    <Btn variant="secondary" onClick={() => { setModal(false); setEditingId(null) }}>Cancel</Btn>
                    <Btn onClick={handleSubmit} disabled={saving || !form.amount || !form.date}>
                        {saving
                            ? <><div style={{
                                width: 12, height: 12, border: '2px solid rgba(255,255,255,0.4)',
                                borderTopColor: T.white, borderRadius: '50%',
                                animation: 'spin 0.7s linear infinite'
                            }} /> Saving…</>
                            : <><Icon name="check" size={13} color={T.white} /> {editingId ? 'Save Changes' : 'Create'}</>
                        }
                    </Btn>
                </>}
            >
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, paddingBottom: 20 }}>
                    <Field label="Vehicle No">
                        <input placeholder="e.g. KL01AB1234" style={inputStyle(false)} {...field('vehicleNumber')} />
                    </Field>
                    <Field label="Amount" required>
                        <input type="number" style={inputStyle(false)} {...field('amount')} />
                    </Field>
                    <Field label="Date" required>
                        <input type="date" style={inputStyle(false)} {...field('date')} />
                    </Field>
                    <Field label="Pending Amount">
                        <input type="number" style={inputStyle(false)} {...field('pendingAmount')} />
                    </Field>
                    <Field label="Pending Via" hint="cash / cheque / UPI">
                        <input style={inputStyle(false)} {...field('pendingVia')} />
                    </Field>
                    <Field label="Status">
                        <select style={{ ...inputStyle(false), cursor: 'pointer' }} {...field('status')}>
                            <option value="pending">Pending</option>
                            <option value="partial">Partial</option>
                            <option value="paid">Paid</option>
                        </select>
                    </Field>
                    <div style={{ gridColumn: '1 / -1' }}>
                        <Field label="Notes">
                            <textarea style={{ ...inputStyle(false), height: 60, resize: 'vertical' }} {...field('notes')} />
                        </Field>
                    </div>
                </div>
            </Modal>
        </div>
    )
}