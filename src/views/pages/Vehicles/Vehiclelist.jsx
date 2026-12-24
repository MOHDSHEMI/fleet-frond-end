import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  createVehicle,
  deleteVehicle,
  getVehicles,
  updateVehicle,
} from '../../../services/Vehicleservice'
import './Vehiclelist.scss'

/* ─────────────────────────────────────────────────────────────
   SVG ICONS
───────────────────────────────────────────────────────────── */
const Icon = ({ name, size = 16, color = 'currentColor', style: sx, className }) => {
  const paths = {
    user:      'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
    truck:     'M1 3h11v9H1zm11 3h3l2 2v4h-5zM4 15a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm11 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z',
    excavator: 'M3 17L3 9l4-4h3l1 1v5l3 1 1 3H3zm9-11l2-2 3 3-2 2z',
    plus:      'M12 5v14M5 12h14',
    search:    'M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z',
    trash:     'M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6',
    eye:       'M1 12S5 5 12 5s11 7 11 7-4 7-11 7S1 12 1 12zm11 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
    edit:      'M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z',
    alert:     'M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0zM12 9v4m0 4h.01',
    check:     'M20 6L9 17l-5-5',
    fuel:      'M3 22V6l4-4h8l4 4v16M10 22v-6h4v6M3 10h18',
    shield:    'M12 2L3 7v5c0 5.25 3.75 10.17 9 11.25C17.25 22.17 21 17.25 21 12V7z',
    shieldOk:  'M12 2L3 7v5c0 5.25 3.75 10.17 9 11.25C17.25 22.17 21 17.25 21 12V7zM9 12l2 2 4-4',
    tag:       'M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82zM7 7h.01',
    settings:  'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm0 0v6M12 3v3M4.22 4.22l2.12 2.12M1 12H4m14.66-7.78l-2.12 2.12M23 12h-3m-2.34 7.78l-2.12-2.12M4.22 19.78l2.12-2.12',
    hash:      'M4 9h16M4 15h16M10 3L8 21M16 3l-2 18',
    info:      'M12 2a10 10 0 1 0 0 20A10 10 0 0 0 12 2zm0 9v5m0-9h.01',
    close:     'M18 6L6 18M6 6l12 12',
    car:       'M5 17H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l4 6v8a2 2 0 0 1-2 2h-2M14 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM7 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0z',
    permit:    'M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2m-6 9l2 2 4-4',
    battery:   'M23 7H1v10h22zM23 10v4',
    arrowRight:'M5 12h14M13 6l6 6-6 6',
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"
      style={{ flexShrink: 0, ...sx }} className={className} aria-hidden="true">
      <path d={paths[name] || paths.info} />
    </svg>
  )
}

/* ─────────────────────────────────────────────────────────────
   FORM SHAPE
───────────────────────────────────────────────────────────── */
const EMPTY_FORM = {
  name: '', registrationNumber: '', type: 'lorry',
  model: '', driverName: '', chassisNumber: '',
  fuelType: 'diesel',
  insuranceStartDate: '', insuranceRenewalDate: '', insurancePremium: '',
  taxStartDate: '', taxExpiryDate: '',
  permitStartDate: '', permitExpiryDate: '',
  batteryPurchaseDate: '', batteryWarrantyDate: '',
  tyrePurchaseDate: '', tyreWarrantyDate: '',
  purchaseDate: '', purchaseCost: '',
  notes: '',
}

/* Map vehicle API response → form fields */
const vehicleToForm = (v) => ({
  name:                 v.name                 ?? '',
  registrationNumber:   v.registrationNumber   ?? '',
  type:                 v.type                 ?? 'lorry',
  model:                v.model                ?? '',
  driverName:           v.driverName           ?? '',
  chassisNumber:        v.chassisNumber        ?? '',
  fuelType:             'diesel',
  insuranceStartDate:   v.insuranceStartDate   ?? '',
  insuranceRenewalDate: v.insuranceRenewalDate ?? '',
  insurancePremium:     v.insurancePremium != null ? String(v.insurancePremium) : '',
  taxStartDate:         v.taxStartDate         ?? '',
  taxExpiryDate:        v.taxExpiryDate        ?? '',
  permitStartDate:      v.permitStartDate      ?? '',
  permitExpiryDate:     v.permitExpiryDate     ?? '',
  batteryPurchaseDate:  v.batteryPurchaseDate  ?? '',
  batteryWarrantyDate:  v.batteryWarrantyExpiryDate ?? v.batteryWarrantyDate ?? '',
  tyrePurchaseDate:     v.tyrePurchaseDate     ?? '',
  tyreWarrantyDate:     v.tyreWarrantyExpiryDate ?? v.tyreWarrantyDate ?? '',
  purchaseDate:         v.purchaseDate         ?? '',
  purchaseCost:         v.purchaseCost != null ? String(v.purchaseCost) : '',
  notes:                v.notes                ?? '',
})

const STEPS = [
  { label: 'Identity',     icon: 'hash'    },
  { label: 'Purchase',     icon: 'tag'     },
  { label: 'Insurance',    icon: 'shield'  },
  { label: 'Tax & Permit', icon: 'permit'  },
  { label: 'Warranty',     icon: 'settings'},
  { label: 'Notes',        icon: 'info'    },
]

const TYPE_CFG = {
  lorry:   { label: 'Lorry',   icon: 'truck',     tone: 'primary', metric: 'Total KM',    unit: 'km',  hasPlate: true  },
  hitachi: { label: 'Hitachi', icon: 'excavator', tone: 'teal',    metric: 'Total Hours', unit: 'hrs', hasPlate: false },
}

/* ─────────────────────────────────────────────────────────────
   HELPERS
───────────────────────────────────────────────────────────── */
const daysUntil = (d) => d ? Math.ceil((new Date(d) - new Date()) / 86400000) : null

const initials = (name = '') =>
  name.trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() ?? '').join('') || '?'

const ExpiryTag = ({ label, dateStr }) => {
  const days = daysUntil(dateStr)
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
   FORM PRIMITIVES
───────────────────────────────────────────────────────────── */
const Label = ({ children, required }) => (
  <label className="ui-label">
    {children}{required && <span className="req">*</span>}
  </label>
)

const Inp = ({ label, required, readOnly, prefix, half, hint, className = '', ...props }) => {
  const input = <input {...props} readOnly={readOnly} className={`ui-input ${className}`} />
  return (
    <div className="ui-field" style={half ? { gridColumn: 'span 2' } : undefined}>
      {label && <Label required={required}>{label}</Label>}
      {prefix ? (
        <div className="ui-input-affix">
          <span className="ui-input-affix__prefix">{prefix}</span>
          {input}
        </div>
      ) : input}
      {hint && <span className="ui-hint">{hint}</span>}
    </div>
  )
}

const Sel = ({ label, required, children, ...props }) => (
  <div className="ui-field">
    {label && <Label required={required}>{label}</Label>}
    <select {...props} className="ui-select">{children}</select>
  </div>
)

const Row = ({ cols = 2, children, style: sx }) => (
  <div className="ui-form-grid" style={{ '--cols': cols, ...sx }}>
    {children}
  </div>
)

const Divider = ({ icon, label }) => (
  <div className="ui-divider">
    <Icon name={icon} size={14} />
    <span className="ui-eyebrow">{label}</span>
  </div>
)

/* Read-only fuel field */
const FuelField = () => (
  <div className="ui-field">
    <Label>Fuel Type</Label>
    <div className="vform-readonly">
      <Icon name="fuel" size={14} />
      <span>Diesel</span>
      <span className="ui-badge ui-badge--upper tone-neutral">Read only</span>
    </div>
  </div>
)

/* ─────────────────────────────────────────────────────────────
   STEPPER
───────────────────────────────────────────────────────────── */
const StepBar = ({ current }) => (
  <div className="ui-stepper">
    {STEPS.map((s, i) => {
      const done   = i < current
      const active = i === current
      return (
        <div key={s.label} title={s.label} className={`ui-stepper__step${done ? ' is-done' : ''}${active ? ' is-active' : ''}`}>
          <span className="ui-stepper__dot">
            <Icon name={done ? 'check' : s.icon} size={12} />
          </span>
          <span>{s.label}</span>
        </div>
      )
    })}
  </div>
)

/* ─────────────────────────────────────────────────────────────
   STEP CONTENT
───────────────────────────────────────────────────────────── */
const StepContent = ({ step, form, set, isEdit = false }) => {
  switch (step) {
    case 0: return (
      <>
        <Row cols={2}>
          <Inp label="Vehicle Name" required placeholder="e.g. HYUNDAI-1" value={form.name} onChange={set('name')} />
          {form.type === 'hitachi' ? (
            <Inp label="Machine ID" required placeholder="e.g. serial no. ZX210-0042" value={form.registrationNumber} onChange={set('registrationNumber')}
              className="ui-mono" hint="Hitachi machines have no number plate — use any unique ID, such as the serial number." />
          ) : (
            <Inp label="Registration Number" required placeholder="e.g. KL-52-S-5470" value={form.registrationNumber} onChange={set('registrationNumber')}
              className="ui-mono" />
          )}
        </Row>
        <Row cols={isEdit ? 2 : 3} style={{ marginTop: 16 }}>
          {!isEdit && (
            <Sel label="Vehicle Type" required value={form.type} onChange={set('type')}>
              <option value="lorry">Lorry</option>
              <option value="hitachi">Hitachi</option>
            </Sel>
          )}
          <Inp label="Model" placeholder="e.g. Hyundai 210" value={form.model} onChange={set('model')} />
          <Inp label="Chassis Number" placeholder="MA3FJEB1S00123456" value={form.chassisNumber} onChange={set('chassisNumber')}
            className="ui-mono" />
        </Row>
        <Row cols={2} style={{ marginTop: 16 }}>
          <Inp label="Driver Name" placeholder="Full name" value={form.driverName} onChange={set('driverName')} />
          <FuelField />
        </Row>
        {isEdit && (
          <div className="ui-alert tone-primary" style={{ marginTop: 16 }}>
            <Icon name="info" size={16} />
            <span>
              Vehicle type (<strong>{TYPE_CFG[form.type]?.label}</strong>) cannot be changed after registration.
            </span>
          </div>
        )}
      </>
    )
    case 1: return (
      <Row cols={2}>
        <Inp label="Purchase Date" type="date" value={form.purchaseDate} onChange={set('purchaseDate')} />
        <Inp label="Purchase Cost" type="number" placeholder="0.00" prefix="₹" value={form.purchaseCost} onChange={set('purchaseCost')} />
      </Row>
    )
    case 2: return (
      <Row cols={3}>
        <Inp label="Start Date"          type="date"   value={form.insuranceStartDate}   onChange={set('insuranceStartDate')} />
        <Inp label="Renewal / Expiry"    type="date"   value={form.insuranceRenewalDate} onChange={set('insuranceRenewalDate')} />
        <Inp label="Annual Premium" type="number" placeholder="0.00" prefix="₹" value={form.insurancePremium} onChange={set('insurancePremium')} />
      </Row>
    )
    case 3: return (
      <>
        <Divider icon="tag"    label="Road Tax" />
        <Row cols={2}>
          <Inp label="Tax Start Date"   type="date" value={form.taxStartDate}   onChange={set('taxStartDate')} />
          <Inp label="Tax Expiry Date"  type="date" value={form.taxExpiryDate}  onChange={set('taxExpiryDate')} />
        </Row>
        <Divider icon="permit" label="Permit" />
        <Row cols={2}>
          <Inp label="Permit Start Date"  type="date" value={form.permitStartDate}  onChange={set('permitStartDate')} />
          <Inp label="Permit Expiry Date" type="date" value={form.permitExpiryDate} onChange={set('permitExpiryDate')} />
        </Row>
      </>
    )
    case 4: return (
      <>
        <Divider icon="battery" label="Battery" />
        <Row cols={2}>
          <Inp label="Battery Purchase Date"   type="date" value={form.batteryPurchaseDate} onChange={set('batteryPurchaseDate')} />
          <Inp label="Battery Warranty Expiry" type="date" value={form.batteryWarrantyDate} onChange={set('batteryWarrantyDate')} />
        </Row>
      </>
    )
    case 5: return (
      <div className="ui-field">
        <Label>Additional Notes</Label>
        <textarea rows={5} className="ui-textarea"
          placeholder="Any additional details, remarks, or maintenance notes about this vehicle…"
          value={form.notes} onChange={set('notes')} />
        <span className="ui-subtle" style={{ fontSize: 12 }}>Optional — visible only internally.</span>
      </div>
    )
    default: return null
  }
}

/* ─────────────────────────────────────────────────────────────
   MODAL SHELL
───────────────────────────────────────────────────────────── */
const VehicleModal = ({
  visible, onClose, title, subtitle,
  step, setStep, form, set, canNext0,
  onSubmit, saving, isEdit = false,
}) => {
  if (!visible) return null
  const nextDisabled = step === 0 && !canNext0

  return (
    <div
      className={`ui-modal-overlay ${isEdit ? 'tone-violet' : 'tone-primary'}`}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="ui-modal" role="dialog" aria-modal="true" aria-label={title}>

        <div className="ui-modal__header">
          <span className="ui-icon-tile">
            <Icon name={isEdit ? 'edit' : 'plus'} size={18} />
          </span>
          <div style={{ minWidth: 0, flex: 1 }}>
            <h2 className="ui-modal__title">{title}</h2>
            <p className="ui-modal__subtitle">{subtitle}</p>
          </div>
          <button className="ui-btn ui-btn--ghost ui-btn--icon ui-btn--sm" onClick={onClose} aria-label="Close">
            <Icon name="close" size={16} />
          </button>
        </div>

        <StepBar current={step} />

        <div className="ui-modal__body">
          <StepContent step={step} form={form} set={set} isEdit={isEdit} />
        </div>

        <div className="ui-modal__footer">
          <button className="ui-btn" onClick={() => step > 0 ? setStep(s => s - 1) : onClose()}>
            {step === 0 ? 'Cancel' : 'Back'}
          </button>

          <span className="ui-subtle" style={{ fontSize: 13 }}>
            Step {step + 1} of {STEPS.length}
          </span>

          {step < STEPS.length - 1 ? (
            <button
              className="ui-btn ui-btn--primary"
              style={isEdit && !nextDisabled ? { background: 'var(--ui-violet)', borderColor: 'var(--ui-violet)' } : undefined}
              onClick={() => setStep(s => s + 1)}
              disabled={nextDisabled}>
              Continue <Icon name="arrowRight" size={15} />
            </button>
          ) : (
            <button
              className="ui-btn ui-btn--primary"
              style={isEdit ? { background: 'var(--ui-violet)', borderColor: 'var(--ui-violet)' } : undefined}
              onClick={onSubmit}
              disabled={saving || !canNext0}>
              {saving ? (
                <><span className="ui-spinner" /> Saving…</>
              ) : (
                <><Icon name="check" size={15} /> {isEdit ? 'Save changes' : 'Register vehicle'}</>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────
   KPI CARD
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
   VEHICLE CARD
───────────────────────────────────────────────────────────── */
const DOCS = [
  { label: 'Insurance', get: (v) => v.insuranceRenewalDate },
  { label: 'Tax',       get: (v) => v.taxExpiryDate },
  { label: 'Permit',    get: (v) => v.permitExpiryDate },
  { label: 'Battery',   get: (v) => v.batteryWarrantyExpiryDate ?? v.batteryWarrantyDate },
]

const docStatus = (d) => {
  const days = daysUntil(d)
  if (days === null) return { key: 'none',    text: 'Not set' }
  if (days < 0)      return { key: 'danger',  text: 'Expired' }
  if (days <= 30)    return { key: 'warn',    text: `${days}d left` }
  return               { key: 'success', text: 'Valid' }
}

const VehicleCard = ({ v, onView, onEdit, onDelete }) => {
  const cfg = TYPE_CFG[v.type] || TYPE_CFG.lorry

  const docs    = DOCS.map((d) => ({ label: d.label, date: d.get(v), ...docStatus(d.get(v)) }))
  const expired = docs.filter((d) => d.key === 'danger').length
  const soon    = docs.filter((d) => d.key === 'warn').length
  const health  = expired ? { tone: 'danger',  icon: 'alert',    text: `${expired} expired` }
                : soon    ? { tone: 'warn',    icon: 'alert',    text: 'Expiring soon' }
                : docs.every((d) => d.key === 'none')
                          ? { tone: 'neutral', icon: 'info',     text: 'No documents' }
                          : { tone: 'success', icon: 'shieldOk', text: 'Compliant' }

  const metric = v.type === 'lorry' ? v.totalKm : v.totalHours

  return (
    <article className={`ui-card vcard tone-${cfg.tone}`}>
      {/* ── Hero ── */}
      <div className="vcard__hero" onClick={onView} role="button" tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter') onView() }}>
        <Icon name={cfg.icon} size={132} className="vcard__watermark" />

        <div className="vcard__top">
          <span className="vcard__type"><Icon name={cfg.icon} size={14} />{cfg.label}</span>
          <span className={`ui-badge ui-badge--pill tone-${health.tone}`}>
            <Icon name={health.icon} size={12} />{health.text}
          </span>
        </div>

        <h3 className="vcard__name" title={v.name}>{v.name}</h3>
        {cfg.hasPlate ? (
          <span className="vcard__plate">
            <span className="vcard__plate-ind">IND</span>
            <span className="vcard__plate-no">{v.registrationNumber}</span>
          </span>
        ) : (
          <span className="vcard__machine">Earthmoving machine · no number plate</span>
        )}
      </div>

      {/* ── Specs ── */}
      <div className="vcard__specs">
        <div>
          <span className="vcard__label">{cfg.metric}</span>
          <span className="vcard__metric">
            {Number(metric || 0).toLocaleString('en-IN')}<small>{cfg.unit}</small>
          </span>
        </div>
        <div>
          <span className="vcard__label">Model</span>
          <span className="vcard__value" title={v.model || ''}>{v.model || '—'}</span>
        </div>
      </div>

      {/* ── Documents ── */}
      <div className="vcard__docs">
        {docs.map((d) => (
          <div key={d.label} className={`vcard__doc is-${d.key}`}
            title={`${d.label}: ${d.date ? new Date(d.date).toLocaleDateString('en-IN') : 'not set'}`}>
            <span className="vcard__doc-bar" />
            <span className="vcard__doc-label">{d.label}</span>
            <span className="vcard__doc-state">{d.text}</span>
          </div>
        ))}
      </div>

      {/* ── Footer ── */}
      <footer className="vcard__footer">
        <div className="vcard__driver" title={v.driverName || 'No driver assigned'}>
          <span className={`ui-avatar ${v.driverName ? '' : 'is-empty'}`}>
            {v.driverName ? initials(v.driverName) : <Icon name="user" size={14} />}
          </span>
          <div style={{ minWidth: 0 }}>
            <div className="vcard__driver-name">{v.driverName || 'Unassigned'}</div>
            <div className="vcard__driver-role">Driver</div>
          </div>
        </div>

        <div className="vcard__actions">
          <button className="ui-btn ui-btn--ghost ui-btn--icon ui-btn--sm" onClick={onEdit}
            aria-label={`Edit ${v.name}`} title="Edit">
            <Icon name="edit" size={15} />
          </button>
          <button className="ui-btn ui-btn--danger-ghost ui-btn--icon ui-btn--sm" onClick={onDelete}
            aria-label={`Delete ${v.name}`} title="Delete">
            <Icon name="trash" size={15} />
          </button>
          <button className="ui-btn ui-btn--sm vcard__view" onClick={onView}>
            View <Icon name="arrowRight" size={14} />
          </button>
        </div>
      </footer>
    </article>
  )
}

const CardSkeleton = () => (
  <div className="ui-card vcard-skeleton" aria-hidden="true">
    <div className="ui-skeleton" style={{ height: 128, borderRadius: 0 }} />
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: '1rem 1.25rem 1.25rem' }}>
      <div className="ui-skeleton" style={{ height: 52, borderRadius: 10 }} />
      <div className="ui-skeleton" style={{ height: 52, borderRadius: 10 }} />
      <div className="ui-skeleton" style={{ width: '60%', height: 32 }} />
    </div>
  </div>
)

/* ─────────────────────────────────────────────────────────────
   MAIN COMPONENT
───────────────────────────────────────────────────────────── */
const VehicleList = () => {
  const navigate = useNavigate()

  const [vehicles,  setVehicles]  = useState([])
  const [loading,   setLoading]   = useState(true)
  const [error,     setError]     = useState('')
  const [search,    setSearch]    = useState('')
  const [filter,    setFilter]    = useState('all')

  const [addModal,  setAddModal]  = useState(false)
  const [addForm,   setAddForm]   = useState(EMPTY_FORM)
  const [addStep,   setAddStep]   = useState(0)
  const [addSaving, setAddSaving] = useState(false)

  const [editModal,  setEditModal]  = useState(false)
  const [editTarget, setEditTarget] = useState(null)
  const [editForm,   setEditForm]   = useState(EMPTY_FORM)
  const [editStep,   setEditStep]   = useState(0)
  const [editSaving, setEditSaving] = useState(false)

  const [delModal,  setDelModal]  = useState(false)
  const [delTarget, setDelTarget] = useState(null)

  const setAdd  = (field) => (e) => setAddForm(f  => ({ ...f,  [field]: e.target.value }))
  const setEdit = (field) => (e) => setEditForm(f => ({ ...f, [field]: e.target.value }))

  const load = async () => {
    try { setLoading(true); setError(''); setVehicles(await getVehicles()) }
    catch { setError('Failed to load vehicles. Please try again.') }
    finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  const openAdd = () => { setAddForm(EMPTY_FORM); setAddStep(0); setAddModal(true) }
  const handleAdd = async () => {
    setAddSaving(true)
    try {
      await createVehicle({
        name:                 addForm.name,
        registrationNumber:   addForm.registrationNumber,
        type:                 addForm.type,
        model:                addForm.model             || undefined,
        driverName:           addForm.driverName        || undefined,
        chassisNumber:        addForm.chassisNumber     || undefined,
        fuelType:             'diesel',
        insuranceStartDate:   addForm.insuranceStartDate   || undefined,
        insuranceRenewalDate: addForm.insuranceRenewalDate || undefined,
        insurancePremium:     addForm.insurancePremium  ? Number(addForm.insurancePremium)  : undefined,
        taxStartDate:         addForm.taxStartDate      || undefined,
        taxExpiryDate:        addForm.taxExpiryDate     || undefined,
        permitStartDate:      addForm.permitStartDate   || undefined,
        permitExpiryDate:     addForm.permitExpiryDate  || undefined,
        batteryPurchaseDate:  addForm.batteryPurchaseDate || undefined,
        batteryWarrantyDate:  addForm.batteryWarrantyDate || undefined,
        tyrePurchaseDate:     addForm.tyrePurchaseDate  || undefined,
        tyreWarrantyDate:     addForm.tyreWarrantyDate  || undefined,
        purchaseDate:         addForm.purchaseDate      || undefined,
        purchaseCost:         addForm.purchaseCost      ? Number(addForm.purchaseCost)      : undefined,
        notes:                addForm.notes             || undefined,
      })
      setAddModal(false); setAddForm(EMPTY_FORM); setAddStep(0); load()
    } catch { setError('Failed to create vehicle. Please try again.') }
    finally { setAddSaving(false) }
  }

  const openEdit = (v) => {
    setEditTarget(v)
    setEditForm(vehicleToForm(v))
    setEditStep(0)
    setEditModal(true)
  }
  const handleEdit = async () => {
    if (!editTarget) return
    setEditSaving(true)
    try {
      await updateVehicle(editTarget.id, {
        name:                       editForm.name             || undefined,
        registrationNumber:         editForm.registrationNumber || undefined,
        model:                      editForm.model            || undefined,
        driverName:                 editForm.driverName       || undefined,
        chassisNumber:              editForm.chassisNumber    || undefined,
        fuelType:                   'diesel',
        insuranceStartDate:         editForm.insuranceStartDate   || undefined,
        insuranceRenewalDate:       editForm.insuranceRenewalDate || undefined,
        insurancePremium:           editForm.insurancePremium  ? Number(editForm.insurancePremium)  : undefined,
        taxStartDate:               editForm.taxStartDate     || undefined,
        taxExpiryDate:              editForm.taxExpiryDate    || undefined,
        permitStartDate:            editForm.permitStartDate  || undefined,
        permitExpiryDate:           editForm.permitExpiryDate || undefined,
        batteryPurchaseDate:        editForm.batteryPurchaseDate || undefined,
        batteryWarrantyExpiryDate:  editForm.batteryWarrantyDate || undefined,
        tyrePurchaseDate:           editForm.tyrePurchaseDate || undefined,
        tyreWarrantyExpiryDate:     editForm.tyreWarrantyDate || undefined,
        purchaseDate:               editForm.purchaseDate     || undefined,
        purchaseCost:               editForm.purchaseCost     ? Number(editForm.purchaseCost) : undefined,
        notes:                      editForm.notes            || undefined,
      })
      setEditModal(false); setEditTarget(null); load()
    } catch { setError('Failed to update vehicle. Please try again.') }
    finally { setEditSaving(false) }
  }

  const handleDelete = async () => {
    try { await deleteVehicle(delTarget.id); setDelModal(false); setDelTarget(null); load() }
    catch { setError('Failed to delete vehicle. Please try again.') }
  }

  const canNextAdd  = addForm.name.trim()  && addForm.registrationNumber.trim()
  const canNextEdit = editForm.name.trim() && editForm.registrationNumber.trim()

  const displayed = vehicles
    .filter(v => filter === 'all' || v.type === filter)
    .filter(v => !search
      || v.name.toLowerCase().includes(search.toLowerCase())
      || v.registrationNumber.toLowerCase().includes(search.toLowerCase()))

  const expiring = vehicles.filter(v =>
    [v.insuranceRenewalDate, v.taxExpiryDate, v.permitExpiryDate].some(d => {
      const days = daysUntil(d); return days !== null && days <= 30
    })).length

  const lorryCount   = vehicles.filter(v => v.type === 'lorry').length
  const hitachiCount = vehicles.filter(v => v.type === 'hitachi').length
  const counts = { all: vehicles.length, lorry: lorryCount, hitachi: hitachiCount }

  return (
    <div className="ui-page">

      {/* ── PAGE HEADER ── */}
      <header className="ui-page-header">
        <div>
          <h1 className="ui-page-header__title">Fleet</h1>
          <p className="ui-page-header__subtitle">
            {vehicles.length} vehicle{vehicles.length !== 1 ? 's' : ''} registered · registrations, compliance and usage
          </p>
        </div>
        <div className="ui-page-header__actions">
          <button className="ui-btn ui-btn--primary" onClick={openAdd}>
            <Icon name="plus" size={16} /> Register vehicle
          </button>
        </div>
      </header>

      {/* ── ERROR BANNER ── */}
      {error && (
        <div className="ui-alert tone-danger" role="alert">
          <Icon name="alert" size={16} />
          <span>{error}</span>
          <button className="ui-btn ui-btn--ghost ui-btn--icon ui-btn--sm" onClick={() => setError('')} aria-label="Dismiss">
            <Icon name="close" size={14} />
          </button>
        </div>
      )}

      {/* ── KPI ROW ── */}
      <div className="ui-kpi-grid">
        <StatCard icon="car"       label="Total fleet"   value={vehicles.length} sub="Active vehicles" tone="violet" />
        <StatCard icon="truck"     label="Lorries"       value={lorryCount}   sub="Tracked by kilometres" tone="primary" />
        <StatCard icon="excavator" label="Hitachi"       value={hitachiCount} sub="Tracked by engine hours" tone="teal" />
        <StatCard icon="alert"     label="Documents expiring" value={expiring}
          sub={expiring > 0 ? 'Within 30 days — needs attention' : 'All documents valid'}
          tone={expiring > 0 ? 'danger' : 'success'} />
      </div>

      {/* ── TOOLBAR ── */}
      <div className="ui-toolbar">
        <div className="ui-search">
          <Icon name="search" size={16} />
          <input className="ui-input" placeholder="Search by name or registration…" value={search}
            onChange={e => setSearch(e.target.value)} aria-label="Search vehicles" />
        </div>
        <div className="ui-segmented" role="group" aria-label="Filter by type">
          {[['all','All','car'],['lorry','Lorry','truck'],['hitachi','Hitachi','excavator']].map(([val, lbl, ico]) => (
            <button key={val} onClick={() => setFilter(val)} aria-pressed={filter === val}>
              <Icon name={ico} size={14} />
              {lbl}
              <span className="ui-segmented__count">{counts[val]}</span>
            </button>
          ))}
        </div>
      </div>

      {!loading && vehicles.length > 0 && (
        <p className="vlist-meta">
          Showing <strong>{displayed.length}</strong> of <strong>{vehicles.length}</strong> vehicles
        </p>
      )}

      {/* ── GRID ── */}
      {loading ? (
        <div className="vlist-grid">
          {[0, 1, 2, 3, 4, 5].map(i => <CardSkeleton key={i} />)}
        </div>
      ) : displayed.length === 0 ? (
        <div className="ui-card ui-empty">
          <div className="ui-empty__icon"><Icon name="truck" size={24} /></div>
          <p className="ui-empty__title">No vehicles found</p>
          <p className="ui-empty__text">
            {search ? 'Try a different search term or filter.' : 'Register your first vehicle to start tracking trips, fuel and compliance.'}
          </p>
          {!search && (
            <button className="ui-btn ui-btn--primary" onClick={openAdd}>
              <Icon name="plus" size={16} /> Register vehicle
            </button>
          )}
        </div>
      ) : (
        <div className="vlist-grid">
          {displayed.map(v => (
            <VehicleCard key={v.id} v={v}
              onView={() => navigate(`/vehicles/${v.id}`)}
              onEdit={() => openEdit(v)}
              onDelete={() => { setDelTarget(v); setDelModal(true) }} />
          ))}
        </div>
      )}

      {/* ══ CREATE MODAL ══ */}
      <VehicleModal
        visible={addModal}
        onClose={() => setAddModal(false)}
        title="Register new vehicle"
        subtitle={STEPS[addStep].label}
        step={addStep} setStep={setAddStep}
        form={addForm} set={setAdd}
        canNext0={canNextAdd}
        onSubmit={handleAdd}
        saving={addSaving}
        isEdit={false}
      />

      {/* ══ EDIT MODAL ══ */}
      <VehicleModal
        visible={editModal}
        onClose={() => setEditModal(false)}
        title={`Edit ${editTarget?.name ?? ''}`}
        subtitle={STEPS[editStep].label}
        step={editStep} setStep={setEditStep}
        form={editForm} set={setEdit}
        canNext0={canNextEdit}
        onSubmit={handleEdit}
        saving={editSaving}
        isEdit={true}
      />

      {/* ══ DELETE CONFIRM MODAL ══ */}
      {delModal && (
        <div className="ui-modal-overlay tone-danger">
          <div className="ui-modal ui-modal--sm" role="alertdialog" aria-modal="true" aria-label="Delete vehicle">
            <div className="ui-modal__body">
              <span className="ui-icon-tile ui-icon-tile--lg" style={{ marginBottom: 16 }}>
                <Icon name="trash" size={22} />
              </span>
              <h3 className="ui-modal__title" style={{ marginBottom: 8 }}>Delete vehicle</h3>
              <p className="ui-muted" style={{ margin: '0 0 6px', fontSize: 14, lineHeight: 1.6 }}>
                You are about to permanently delete <strong style={{ color: 'var(--ui-text)' }}>{delTarget?.name}</strong>.
              </p>
              <p className="ui-subtle" style={{ margin: 0, fontSize: 13, lineHeight: 1.6 }}>
                All associated trips, fuel logs, and maintenance records will also be deleted.
                This action cannot be undone.
              </p>
            </div>
            <div className="ui-modal__footer">
              <button className="ui-btn" style={{ flex: 1 }} onClick={() => setDelModal(false)}>Cancel</button>
              <button className="ui-btn ui-btn--danger" style={{ flex: 1 }} onClick={handleDelete}>Delete permanently</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default VehicleList
