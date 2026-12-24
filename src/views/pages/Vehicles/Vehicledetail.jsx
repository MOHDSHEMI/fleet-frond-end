import React, { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getVehicle, getVehicleSummary } from '../../../services/Vehicleservice'
import TripTab        from './Triptab'
import PaymentTab     from './Paymenttab'
import FuelTab        from './Fueltab'
import MaintenanceTab from './Maintenancetab'
import SummaryTab     from './Summarytab'
import DocumentsTab   from './DcoumentTab'
import TyreTab       from './TyreTab'
import { T, alpha } from '../../../theme/tokens'
import './Vehicledetail.scss'

/* ─────────────────────────────────────────────────────────────
   SVG ICONS  (identical to VehicleList)
───────────────────────────────────────────────────────────── */
const Icon = ({ name, size = 16, color = 'currentColor', style: sx }) => {
  const paths = {
    truck:       'M1 3h11v9H1zm11 3h3l2 2v4h-5zM4 15a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm11 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z',
    excavator:   'M3 17L3 9l4-4h3l1 1v5l3 1 1 3H3zm9-11l2-2 3 3-2 2z',
    plus:        'M12 5v14M5 12h14',
    search:      'M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z',
    trash:       'M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6',
    eye:         'M1 12S5 5 12 5s11 7 11 7-4 7-11 7S1 12 1 12zm11 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
    edit:        'M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z',
    alert:       'M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0zM12 9v4m0 4h.01',
    check:       'M20 6L9 17l-5-5',
    calendar:    'M3 4h18v18H3zM16 2v4M8 2v4M3 10h18',
    fuel:        'M3 22V6l4-4h8l4 4v16M10 22v-6h4v6M3 10h18',
    shield:      'M12 2L3 7v5c0 5.25 3.75 10.17 9 11.25C17.25 22.17 21 17.25 21 12V7z',
    tag:         'M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82zM7 7h.01',
    settings:    'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm0 0v6M12 3v3M4.22 4.22l2.12 2.12M1 12H4m14.66-7.78l-2.12 2.12M23 12h-3m-2.34 7.78l-2.12-2.12M4.22 19.78l2.12-2.12',
    user:        'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
    hash:        'M4 9h16M4 15h16M10 3L8 21M16 3l-2 18',
    info:        'M12 2a10 10 0 1 0 0 20A10 10 0 0 0 12 2zm0 9v5m0-9h.01',
    close:       'M18 6L6 18M6 6l12 12',
    car:         'M5 17H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l4 6v8a2 2 0 0 1-2 2h-2M14 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM7 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0z',
    back:        'M19 12H5M12 5l-7 7 7 7',
    rupee:       'M6 3h12M6 8h12M15 21L9 8m0 0h1.5a4.5 4.5 0 0 1 0 9H9l6 4',
    trending:    'M23 6l-9.5 9.5-5-5L1 18M17 6h6v6',
    maintenance: 'M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z',
    payment:     'M3 10h18M3 6h18M3 14h6m4 0h5M3 18h3m4 0h7',
    summary:     'M9 17V7m0 10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2m0 10a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 7a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2m0 10V7m0 10a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2',
    permit:      'M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2m-6 9l2 2 4-4',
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
   HELPERS
───────────────────────────────────────────────────────────── */
const fmt    = (n) => n != null ? `₹${Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '—'
const daysUntil = (d) => d ? Math.ceil((new Date(d) - new Date()) / 86400000) : null

const TYPE_CFG = {
  lorry:   { label: 'Lorry',   icon: 'truck',     tone: 'primary' },
  hitachi: { label: 'Hitachi', icon: 'excavator', tone: 'teal' },
}

/* ─────────────────────────────────────────────────────────────
   EXPIRY TAG
───────────────────────────────────────────────────────────── */
const ExpiryTag = ({ label, dateStr }) => {
  const days    = daysUntil(dateStr)
  if (days === null) return null
  const expired = days < 0
  const warn    = !expired && days <= 30
  if (!expired && !warn) return null
  return (
    <span className={`ui-badge ui-badge--dot ${expired ? 'tone-danger' : 'tone-warn'}`}>
      {label} · {expired ? 'Expired' : `${days}d left`}
    </span>
  )
}

/* ─────────────────────────────────────────────────────────────
   STAT CARD  (same as VehicleList StatCard)
───────────────────────────────────────────────────────────── */
const StatCard = ({ icon, label, value, sub, tone }) => (
  <div className={`ui-card ui-kpi tone-${tone}`}>
    <div className="ui-kpi__top">
      <span className="ui-kpi__label">{label}</span>
      <span className="ui-icon-tile ui-icon-tile--sm"><Icon name={icon} size={16} /></span>
    </div>
    <div className="ui-kpi__value">{value}</div>
    {sub && <div className="ui-kpi__foot">{sub}</div>}
  </div>
)

/* ─────────────────────────────────────────────────────────────
   INFO ROW  — label + value pair used in the vehicle info panel
───────────────────────────────────────────────────────────── */
const InfoRow = ({ icon, label, value }) => (
  <div className="vd-row">
    <span className="vd-row__label"><Icon name={icon} size={14} />{label}</span>
    <span className={`vd-row__value${value ? '' : ' is-empty'}`} title={value || undefined}>{value || '—'}</span>
  </div>
)

/* Status badge for a document date: Expired / Nd left / Valid */
const DateStatus = ({ dateStr }) => {
  const days = daysUntil(dateStr)
  if (days === null) return null
  if (days < 0)   return <span className="ui-badge ui-badge--dot tone-danger">Expired</span>
  if (days <= 30) return <span className="ui-badge ui-badge--dot tone-warn">{days}d left</span>
  return <span className="ui-badge ui-badge--dot tone-success">Valid</span>
}

/* Document / warranty row: date plus its status badge */
const DateRow = ({ icon, label, date }) => (
  <div className="vd-row">
    <span className="vd-row__label"><Icon name={icon} size={14} />{label}</span>
    {date
      ? <span className="vd-row__value vd-row__date">
          <span>{new Date(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
          <DateStatus dateStr={date} />
        </span>
      : <span className="vd-row__value is-empty">—</span>}
  </div>
)

/* ─────────────────────────────────────────────────────────────
   TAB CONFIG
───────────────────────────────────────────────────────────── */
const TABS = [
  { key: 'trips',       label: 'Trips',       icon: 'car'         },
  { key: 'payments',    label: 'Payments',     icon: 'payment'     },
  { key: 'summary',     label: 'Summary',      icon: 'summary'     },
  { key: 'fuel',        label: 'Fuel Logs',    icon: 'fuel'        },
  { key: 'maintenance', label: 'Maintenance',  icon: 'maintenance' },
  { key: 'tyres',       label: 'Tyres',        icon: 'tyres'       },
  { key: 'documents',    label: 'Documents',     icon: 'documents'    },
]

/* ─────────────────────────────────────────────────────────────
   MAIN COMPONENT
───────────────────────────────────────────────────────────── */
const VehicleDetail = () => {
  const { id }  = useParams()
  const navigate = useNavigate()

  const [vehicle, setVehicle] = useState(null)
  const [summary, setSummary] = useState(null)
  const [tab,     setTab]     = useState('trips')
  const [month,   setMonth]   = useState(() => new Date().toISOString().slice(0, 7))
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState('')

  /* ── Full load: used on mount and whenever id/month changes.
        Shows the page-level spinner. ── */
  const load = async () => {
    try {
      setLoading(true); setError('')
      const [v, s] = await Promise.all([getVehicle(id), getVehicleSummary(id, month)])
      setVehicle(v); setSummary(s)
    } catch { setError('Failed to load vehicle data.') }
    finally   { setLoading(false) }
  }

  useEffect(() => { load() }, [id, month])

  /* ── Silent refresh: re-fetches vehicle + summary WITHOUT the
        full-page spinner, so the stat cards / doc alerts stay in
        sync whenever a tab below adds, edits, or deletes a record.
        Passed down to every tab as `onDataChange`. ── */
  const refreshSummary = useCallback(async () => {
    try {
      const [v, s] = await Promise.all([getVehicle(id), getVehicleSummary(id, month)])
      setVehicle(v); setSummary(s)
    } catch {
      // Silent refresh — don't surface an error banner for a background sync.
    }
  }, [id, month])

  /* ── Loading ── */
  if (loading) return (
    <div className="vd-state">
      <div>
        <span className="ui-spinner ui-spinner--lg" />
        <p style={{ margin: '12px 0 0', fontSize: 14 }}>Loading vehicle data…</p>
      </div>
    </div>
  )

  if (!vehicle) return (
    <div className="vd-state">
      <div className="ui-alert tone-danger">
        <Icon name="alert" size={16} /><span>Vehicle not found.</span>
      </div>
    </div>
  )

  const cfg = TYPE_CFG[vehicle.type] || TYPE_CFG.lorry

  const docAlerts = [
    { label: 'Insurance', d: vehicle.insuranceRenewalDate },
    { label: 'Tax',       d: vehicle.taxExpiryDate },
    { label: 'Permit',    d: vehicle.permitExpiryDate },
    { label: 'Battery',   d: vehicle.batteryWarrantyExpiryDate ?? vehicle.batteryWarrantyDate },
    { label: 'Tyre',      d: vehicle.tyreWarrantyExpiryDate    ?? vehicle.tyreWarrantyDate },
  ].filter(a => { const d = daysUntil(a.d); return d !== null && d <= 30 })

  const metricLabel = vehicle.type === 'lorry' ? 'Total KM' : 'Total Hours'
  const metricValue = vehicle.type === 'lorry'
    ? `${Number(vehicle.totalKm || 0).toLocaleString('en-IN')} km`
    : `${Number(vehicle.totalHours || 0).toLocaleString('en-IN')} hrs`

  return (
    <div className="ui-page vd-page">

      {/* ── HERO ── */}
      <div className={`ui-card vd-hero tone-${cfg.tone}`}>
        <div className="vd-hero__main">
          <button type="button" className="ui-btn ui-btn--ghost ui-btn--sm" onClick={() => navigate('/vehicles')}>
            <Icon name="back" size={14} /> <span className="vd-back-label">Back</span>
          </button>
          <span className="ui-icon-tile ui-icon-tile--lg"><Icon name={cfg.icon} size={22} /></span>
          <div style={{ minWidth: 0 }}>
            <h1 className="vd-hero__title">
              {vehicle.name}
              <span className={`ui-badge ui-badge--upper tone-${cfg.tone}`}>{cfg.label}</span>
            </h1>
            <div className="vd-hero__meta">
              {vehicle.type === 'hitachi'
                ? <span><Icon name="excavator" size={13} />Earthmoving machine</span>
                : <span className="ui-plate">{vehicle.registrationNumber}</span>}
              {vehicle.model && <span><Icon name="car" size={13} />{vehicle.model}</span>}
              {vehicle.driverName && <span><Icon name="user" size={13} />{vehicle.driverName}</span>}
            </div>
          </div>
        </div>

        <div className="vd-hero__aside">
          <label className="vd-month">
            <span>Reporting month</span>
            <input
              type="month"
              value={month}
              onChange={e => setMonth(e.target.value)}
              className="ui-input"
            />
          </label>
        </div>
      </div>

      {/* ── ERROR BANNER ── */}
      {error && (
        <div className="ui-alert tone-danger">
          <Icon name="alert" size={16} />
          <span>{error}</span>
          <button type="button" className="ui-btn ui-btn--ghost ui-btn--icon ui-btn--sm" onClick={() => setError('')} aria-label="Dismiss">
            <Icon name="close" size={14} />
          </button>
        </div>
      )}

      {/* ── DOCUMENT ALERTS ── */}
      {docAlerts.length > 0 && (
        <div className="ui-alert tone-warn vd-alerts">
          <Icon name="alert" size={16} />
          <strong>Documents requiring attention</strong>
          {docAlerts.map(a => <ExpiryTag key={a.label} label={a.label} dateStr={a.d} />)}
        </div>
      )}

      {/* ── STAT CARDS ── */}
      <div className="ui-kpi-grid">
        <StatCard
          icon={vehicle.type === 'lorry' ? 'trending' : 'settings'}
          label={metricLabel}
          value={metricValue}
          sub="Lifetime usage"
          tone={cfg.tone}
        />
        <StatCard
          icon="rupee"
          label="Total Income"
          value={fmt(summary?.tripSummary?.totalIncome)}
          sub="Trips this month"
          tone="success"
        />
        <StatCard
          icon="trending"
          label="Gross Balance"
          value={fmt(summary?.tripSummary?.grossBalance)}
          sub="Income less trip expenses"
          tone="warn"
        />
        <StatCard
          icon="payment"
          label="Final Balance"
          value={fmt(summary?.payments?.finalBalance)}
          sub="After all deductions"
          tone="violet"
        />
      </div>

      {/* ── MAIN CONTENT: tabs + vehicle info panel ── */}
      <div className="vd-layout">

        {/* ── Tabs ── */}
        <div className="ui-card vd-tabs-panel">
          <div className="ui-tabs" role="tablist">
            {TABS.map(t => {
              const active = tab === t.key
              return (
                <button
                  key={t.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(t.key)}>
                  <Icon name={t.icon} size={15} />
                  <span className="vd-tab-label">{t.label}</span>
                </button>
              )
            })}
          </div>

          {/* Tab content
              Every tab receives `onDataChange` — a silent refresh of the
              vehicle + summary stats above (Total KM/Hrs, Income, Gross
              Balance, Final Balance, document alerts). Each tab should
              call `onDataChange?.()` right after any successful create,
              update, or delete so the header stats never go stale. */}
          <div className="vd-tab-content">
            {tab === 'trips'       && <TripTab        vehicleId={id} vehicleType={vehicle.type} month={month} onDataChange={refreshSummary} />}
            {tab === 'payments'    && <PaymentTab     vehicleId={id} onDataChange={refreshSummary} />}
            {tab === 'summary'     && <SummaryTab     summary={summary} vehicleType={vehicle.type} />}
            {tab === 'fuel'        && <FuelTab        vehicleId={id} vehicleType={vehicle.type} onDataChange={refreshSummary} />}
            {tab === 'maintenance' && <MaintenanceTab vehicleId={id} vehicleType={vehicle.type} month={month} onDataChange={refreshSummary} />}
            {tab === 'tyres'       && <TyreTab        vehicleId={id} vehicleType={vehicle.type} onDataChange={refreshSummary} />}
            {tab === 'documents'   && <DocumentsTab   vehicleId={id} onDataChange={refreshSummary} />}
          </div>
        </div>

        {/* ── Vehicle Info Panel ── */}
        <aside className="ui-card vd-info">
          <div className="vd-info__section">
            <h3 className="vd-info__heading">Vehicle info</h3>
            <InfoRow icon="hash"    label={vehicle.type === 'hitachi' ? 'Machine ID' : 'Registration'} value={vehicle.registrationNumber} />
            <InfoRow icon="car"     label="Model"         value={vehicle.model} />
            <InfoRow icon="user"    label="Driver"        value={vehicle.driverName} />
            <InfoRow icon="hash"    label="Chassis No."   value={vehicle.chassisNumber} />
            <InfoRow icon="fuel"    label="Fuel Type"     value="Diesel" />
            <InfoRow icon="tag"     label="Purchase Date" value={vehicle.purchaseDate} />
            <InfoRow icon="rupee"   label="Purchase Cost" value={vehicle.purchaseCost ? `₹${Number(vehicle.purchaseCost).toLocaleString('en-IN')}` : null} />
          </div>

          <div className="vd-info__section">
            <h3 className="vd-info__heading">Documents</h3>
            <DateRow icon="shield" label="Insurance" date={vehicle.insuranceRenewalDate} />
            <DateRow icon="tag"    label="Road Tax"  date={vehicle.taxExpiryDate} />
            <DateRow icon="permit" label="Permit"    date={vehicle.permitExpiryDate} />
          </div>

          <div className="vd-info__section">
            <h3 className="vd-info__heading">Warranty</h3>
            <DateRow icon="settings" label="Battery" date={vehicle.batteryWarrantyExpiryDate ?? vehicle.batteryWarrantyDate} />
          </div>

          {vehicle.notes && (
            <div className="vd-info__section">
              <h3 className="vd-info__heading">Notes</h3>
              <p className="vd-info__notes">{vehicle.notes}</p>
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}

export default VehicleDetail