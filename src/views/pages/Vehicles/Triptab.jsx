import React, { useState, useEffect } from 'react'
import { getTrips, addTrip, deleteTrip, updateTrip } from '../../../services/Vehicleservice'
import { PartyIcon } from '../Parties/PartiesModal'
import { getParties } from '../../../services/Parties.Service'
import { saveAs } from 'file-saver'
import { Toaster, toast } from 'sonner'
import { T, alpha } from '../../../theme/tokens'

const loadExcelJS = () => import('exceljs').then((m) => m.default)


/* ─────────────────────────────────────────────────────────────
   CFT CONFIG — must match backend PRICE_PER_100_CFT
───────────────────────────────────────────────────────────── */
const PRICE_PER_100_CFT = false

/* ── Trip basis: exactly ONE per lorry trip ── */
const BASES = [
  { key: 'km',      label: 'KM basis',      sub: 'Distance × rate per km',   tone: 'primary' },
  { key: 'tonnage', label: 'Tonnage basis', sub: 'Weight × rate per ton',    tone: 'warn' },
  { key: 'cft',     label: 'CFT basis',     sub: 'Cubic feet × price per cft', tone: 'violet' },
]
// fields belonging to the OTHER bases — cleared when a basis is picked
const BASIS_CLEAR = {
  km:      { tonnage: '', rentPerTonnage: '', cubicFeet: '', materialPricePerCft: '', materialName: '' },
  tonnage: { kmDriven: '', rentPerKm: '', cubicFeet: '', materialPricePerCft: '', materialName: '' },
  cft:     { kmDriven: '', rentPerKm: '', tonnage: '', rentPerTonnage: '' },
}
const BASIS_LABEL = { km: 'KM', tonnage: 'Tonnage', cft: 'CFT' }
// suggestions for the optional Material field (free text is allowed too)
const MATERIALS = ['M-Sand', 'P-Sand', 'Quarry Dust', 'Metal 6mm', 'Metal 12mm', 'Metal 20mm', 'Metal 40mm', 'GSB', 'WMM', 'Boulder', 'Laterite Stone', 'Soil']
const basisOf = (t) => t.rateType || (t.cubicFeet && !t.kmDriven && !t.tonnage ? 'cft' : t.tonnage ? 'tonnage' : 'km')
const basisQty  = (t) => ({ km: t.kmDriven, tonnage: t.tonnage, cft: t.cubicFeet })[basisOf(t)]
const basisRate = (t) => ({ km: t.rentPerKm, tonnage: t.rentPerTonnage, cft: t.materialPricePerCft })[basisOf(t)]

/* ─────────────────────────────────────────────────────────────
   SVG ICONS  (identical to VehicleDetail + copy icon)
───────────────────────────────────────────────────────────── */
const Icon = ({ name, size = 16, color = 'currentColor', style: sx }) => {
  const paths = {
    truck: 'M1 3h11v9H1zm11 3h3l2 2v4h-5zM4 15a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm11 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z',
    excavator: 'M3 17L3 9l4-4h3l1 1v5l3 1 1 3H3zm9-11l2-2 3 3-2 2z',
    plus: 'M12 5v14M5 12h14',
    trash: 'M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6',
    alert: 'M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0zM12 9v4m0 4h.01',
    check: 'M20 6L9 17l-5-5',
    calendar: 'M3 4h18v18H3zM16 2v4M8 2v4M3 10h18',
    fuel: 'M3 22V6l4-4h8l4 4v16M10 22v-6h4v6M3 10h18',
    close: 'M18 6L6 18M6 6l12 12',
    car: 'M5 17H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l4 6v8a2 2 0 0 1-2 2h-2M14 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM7 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0z',
    rupee: 'M6 3h12M6 8h12M15 21L9 8m0 0h1.5a4.5 4.5 0 0 1 0 9H9l6 4',
    trending: 'M23 6l-9.5 9.5-5-5L1 18M17 6h6v6',
    settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm0 0v6M12 3v3M4.22 4.22l2.12 2.12M1 12H4m14.66-7.78l-2.12 2.12M23 12h-3m-2.34 7.78l-2.12-2.12M4.22 19.78l2.12-2.12',
    hash: 'M4 9h16M4 15h16M10 3L8 21M16 3l-2 18',
    info: 'M12 2a10 10 0 1 0 0 20A10 10 0 0 0 12 2zm0 9v5m0-9h.01',
    road: 'M3 17l3-12h12l3 12H3zM9 17V9m6 8V9',
    pencil: 'M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4z',
    copy: 'M20 9h-9a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2z M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1',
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
const fmt = (n) =>
  n != null ? `₹${Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '—'

const EMPTY_LORRY = {
  tripDate: '', slipNo: '', leadKm: '',
  rateType: 'km', kmDriven: '', rentPerKm: '',
  tonnage: '', rentPerTonnage: '', bata: '', diesel: '',
  otherExpense: '', notes: '', partyId: '', site: '',
  // CFT basis
  cubicFeet: '', materialPricePerCft: '', materialName: '',
}
const EMPTY_HITACHI = {
  tripDate: '', workType: 'bucket', startingHours: '',
  closingHours: '', income: '', bata: '1500', diesel: '', notes: '', partyId: '', site: '',
}

// Build the lorry form from an existing trip (used by edit + duplicate)
const lorryFormFromTrip = (t) => ({
  tripDate: t.tripDate?.slice(0, 10) || '',
  slipNo: t.slipNo || '',
  leadKm: t.leadKm ?? '',
  rateType: basisOf(t),
  kmDriven: t.kmDriven ?? '',
  rentPerKm: t.rentPerKm ?? '',
  tonnage: t.tonnage ?? '',
  rentPerTonnage: t.rentPerTonnage ?? '',
  bata: t.bata ?? '',
  diesel: t.diesel ?? '',
  otherExpense: t.otherExpense ?? '',
  notes: t.notes || '',
  partyId: t.partyId || t.party?.id || '',
  site: t.site || '',
  cubicFeet: t.cubicFeet ?? '',
  materialPricePerCft: t.materialPricePerCft ?? '',
  materialName: t.materialName || '',
})

/* ─────────────────────────────────────────────────────────────
   FORM FIELD  — reusable labeled input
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

/* ─────────────────────────────────────────────────────────────
   STAT PILL  — summary totals at the bottom
───────────────────────────────────────────────────────────── */
const StatPill = ({ icon, label, value, accent, style: sx }) => (
  <div style={{
    display: 'flex', alignItems: 'center', gap: 8,
    padding: '10px 16px', borderRadius: 8, background: alpha(accent, '12'),
    border: `1px solid ${alpha(accent, '30')}`, ...sx,
  }}>
    <Icon name={icon} size={14} color={accent} />
    <span style={{ fontSize: 12, color: T.textMuted }}>{label}</span>
    <span style={{ fontSize: 13, fontWeight: 700, color: T.textPrimary }}>{value}</span>
  </div>
)

/* ─────────────────────────────────────────────────────────────
   BADGE  — work type pill
───────────────────────────────────────────────────────────── */
const Badge = ({ type }) => {
  const isBucket = type === 'bucket'
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      padding: '3px 9px', borderRadius: 20, fontSize: 11, fontWeight: 600,
      background: isBucket ? T.blueLight : T.amberLight,
      color: isBucket ? T.blue : T.amber,
      border: `1px solid ${isBucket ? T.blueMid : T.amberMid}`,
      textTransform: 'capitalize',
    }}>
      {type}
    </span>
  )
}

/* ─────────────────────────────────────────────────────────────
   MODAL  — shared container
───────────────────────────────────────────────────────────── */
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
        background: T.white, borderRadius: 14, width: '100%', maxWidth: 680,
        boxShadow: '0 20px 60px rgba(15,22,41,0.2)',
        display: 'flex', flexDirection: 'column', maxHeight: '90vh',
      }}>
        {/* Header */}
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
        {/* Body */}
        <div style={{ padding: '22px 22px 4px', overflowY: 'auto', flex: 1 }}>
          {children}
        </div>
        {/* Footer */}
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

/* ─────────────────────────────────────────────────────────────
   BUTTONS
───────────────────────────────────────────────────────────── */
const Btn = ({ onClick, disabled, variant = 'primary', size = 'md', children, style: sx }) => {
  const base = {
    display: 'inline-flex', alignItems: 'center', gap: 6,
    padding: size === 'sm' ? '5px 12px' : '8px 18px',
    borderRadius: 7, fontSize: size === 'sm' ? 12 : 13,
    fontWeight: 600, cursor: disabled ? 'not-allowed' : 'pointer',
    border: '1px solid transparent', transition: 'all 0.12s',
    fontFamily: 'inherit', opacity: disabled ? 0.6 : 1, ...sx,
  }
  const variants = {
    primary: { background: T.navy, color: '#fff', borderColor: T.navy },
    secondary: { background: T.white, color: T.textSecond, borderColor: T.border },
    danger: { background: T.dangerLight, color: T.danger, borderColor: T.dangerBorder },
    dangerSolid: { background: T.danger, color: '#fff', borderColor: T.danger },
  }
  return (
    <button style={{ ...base, ...variants[variant] }} onClick={onClick} disabled={disabled}
      onMouseEnter={e => { if (!disabled) e.currentTarget.style.opacity = '0.85' }}
      onMouseLeave={e => { e.currentTarget.style.opacity = '1' }}>
      {children}
    </button>
  )
}

/* ─────────────────────────────────────────────────────────────
   TABLE CELL STYLES
───────────────────────────────────────────────────────────── */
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
  whiteSpace: 'nowrap', lineHeight: 1.3,
})

/* ─────────────────────────────────────────────────────────────
   TRIP TAB
───────────────────────────────────────────────────────────── */
const TripTab = ({ vehicleId, vehicleType, month, onDataChange }) => {
  const [trips, setTrips] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [modal, setModal] = useState(false)
  const [saving, setSaving] = useState(false)
  const [delId, setDelId] = useState(null)
  const [parties, setParties] = useState([])
  const [form, setForm] = useState(vehicleType === 'lorry' ? EMPTY_LORRY : EMPTY_HITACHI)
  const [editId, setEditId] = useState(null)

  const isLorry = vehicleType === 'lorry'

  useEffect(() => {
    getParties().then(setParties).catch(() => { })
  }, [])

  const load = async () => {
    try { setLoading(true); setTrips(await getTrips(vehicleId, month)) }
    catch { setError('Failed to load trips.') }
    finally { setLoading(false) }
  }
  useEffect(() => { load() }, [vehicleId, month])

  const field = (k) => ({
    value: form[k],
    onChange: e => setForm(prev => ({ ...prev, [k]: e.target.value })),
  })

  // Pick the trip basis — clears the fields of the other two bases
  const setBasis = (rateType) => setForm(prev => ({ ...prev, rateType, ...BASIS_CLEAR[rateType] }))

  const openEdit = (t) => {
    setEditId(t.id)
    if (isLorry) {
      setForm(lorryFormFromTrip(t))
    } else {
      setForm({
        tripDate: t.tripDate?.slice(0, 10) || '',
        workType: t.workType || 'bucket',
        startingHours: t.startingHours ?? '',
        closingHours: t.closingHours ?? '',
        income: t.income ?? '',
        bata: t.bata ?? '',
        diesel: t.diesel ?? '',
        notes: t.notes || '',
        partyId: t.partyId || t.party?.id || '',
        site: t.site || '',
      })
    }
    setModal(true)
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const payload = {}
      Object.entries(form).forEach(([k, v]) => {
        if (v !== '')
          payload[k] = isNaN(v) || (typeof v === 'string' && v.includes('-')) ? v : Number(v)
      })
      if (payload.materialName != null) payload.materialName = String(form.materialName).trim()
      if (isLorry && form.rateType === 'cft' && !String(form.materialName || '').trim()) payload.materialName = null
      if (editId) {
        await updateTrip(editId, payload)
        toast.success('Trip updated', {
          description: 'Your changes have been saved.',
          icon: <Icon name="check" size={16} color={T.success} />,
        })
      } else {
        await addTrip(vehicleId, payload)
        toast.success('Trip added', {
          description: `${isLorry ? 'Lorry' : 'Hitachi'} trip recorded successfully.`,
          icon: <Icon name="check" size={16} color={T.success} />,
        })
      }
      setModal(false)
      setEditId(null)
      setForm(isLorry ? EMPTY_LORRY : EMPTY_HITACHI)
      load()
      onDataChange?.()
    } catch (e) {
      const msg = e.response?.data?.message || `Failed to ${editId ? 'update' : 'add'} trip.`
      setError(msg)
      toast.error('Something went wrong', {
        description: msg,
        icon: <Icon name="alert" size={16} color={T.danger} />,
      })
    } finally { setSaving(false) }
  }

  const handleExport = async () => {
    if (!trips.length) return

    const ExcelJS = await loadExcelJS()
    const wb = new ExcelJS.Workbook()
    const ws = wb.addWorksheet(isLorry ? 'Lorry Trips' : 'Hitachi Trips')

    const columns = isLorry
      ? ['DATE', 'PARTY', 'SITE', 'SLIP NO', 'LEAD KM', 'BASIS', 'QTY', 'RATE', 'CFT', 'CFT RATE', 'RENT', 'BATA', 'DIESEL', 'OTHER EXP', 'NOTES', 'MATERIAL']
      : ['DATE', 'PARTY', 'SITE', 'WORK TYPE', 'START HR', 'CLOSE HR', 'HOURS', 'INCOME', 'BATA', 'DIESEL', 'NOTES']

    // Title row
    ws.mergeCells(1, 1, 1, columns.length)
    const titleCell = ws.getCell(1, 1)
    titleCell.value = `TRIP REGISTER — ${isLorry ? 'LORRY' : 'HITACHI'}`
    titleCell.font = { bold: true, size: 12 }
    titleCell.alignment = { horizontal: 'center' }

    // Header row
    const headerRow = ws.addRow(columns)
    headerRow.eachCell(c => {
      c.font = { bold: true }
      c.alignment = { horizontal: 'center' }
    })

    const moneyFmt = '_ * #,##0.00_ ;_ * -#,##0.00_ ;_ * "-"??_ ;_ @_ '
    const startDataRow = 3

    // Lorry money columns: RENT(11) BATA(12) DIESEL(13) OTHER EXP(14)
    // Hitachi money columns: INCOME(8) BATA(9) DIESEL(10)
    trips.forEach(t => {
      const row = isLorry
        ? [
          new Date(t.tripDate), t.party?.name || '', t.site || '', t.slipNo || '',
          t.leadKm ?? '', BASIS_LABEL[basisOf(t)],
          basisQty(t) ?? '',
          basisRate(t) ?? '',
          t.cubicFeet ?? '', t.materialPricePerCft ?? '',
          t.income ?? (t.rateType === 'tonnage'
            ? (t.tonnage && t.rentPerTonnage ? Number(t.tonnage) * Number(t.rentPerTonnage) : '')
            : (t.kmDriven && t.rentPerKm ? Number(t.kmDriven) * Number(t.rentPerKm) : '')),
          t.bata ?? '', t.diesel ?? '', t.otherExpense ?? '', t.notes || '', t.materialName || '',
        ]
        : [
          new Date(t.tripDate), t.party?.name || '', t.site || '', t.workType || '',
          t.startingHours ?? '', t.closingHours ?? '', t.hoursWorked ?? '',
          t.income ?? '', t.bata ?? '', t.diesel ?? '', t.notes || '',
        ]
      const r = ws.addRow(row)
      r.getCell(1).numFmt = 'mm-dd-yy'
      const moneyCols = isLorry ? [11, 12, 13, 14] : [8, 9, 10]
      moneyCols.forEach(ci => { r.getCell(ci).numFmt = moneyFmt })
    })

    const lastDataRow = startDataRow + trips.length - 1

    // Blank spacer row
    ws.addRow([])

    const sumCol = (colIdx) =>
      `=SUM(${ws.getColumn(colIdx).letter}${startDataRow}:${ws.getColumn(colIdx).letter}${lastDataRow})`

    if (isLorry) {
      // RENT(11) BATA(12) DIESEL(13) OTHER EXP(14), TOTAL label in col 15
      const totalsRow = ws.addRow([
        '', '', '', '', '', '', '', '', '', '',
        { formula: sumCol(11) },
        { formula: sumCol(12) },
        { formula: sumCol(13) },
        { formula: sumCol(14) },
        'TOTAL',
      ])
      totalsRow.eachCell(c => { c.font = { bold: true }; c.numFmt = moneyFmt })

      // BALANCE = RENT total - (BATA + DIESEL + OTHER EXPENSE totals)
      const rentCell = `${ws.getColumn(11).letter}${totalsRow.number}`
      const bataCell = `${ws.getColumn(12).letter}${totalsRow.number}`
      const dieselCell = `${ws.getColumn(13).letter}${totalsRow.number}`
      const expCell = `${ws.getColumn(14).letter}${totalsRow.number}`
      const balRow = ws.addRow([
        '', '', '', '', '', '', '', '', '', '', '', '', 'BALANCE',
        { formula: `=${rentCell}-(${bataCell}+${dieselCell}+${expCell})` },
      ])
      balRow.getCell(14).font = { bold: true }
      balRow.getCell(14).numFmt = moneyFmt
      balRow.getCell(13).font = { bold: true }
    } else {
      const totalsRow = ws.addRow(['', '', '', '', '', '', '', { formula: sumCol(8) }, { formula: sumCol(9) }, { formula: sumCol(10) }, 'TOTAL'])
      totalsRow.eachCell(c => { c.font = { bold: true }; c.numFmt = moneyFmt })

      const incomeCell = `${ws.getColumn(8).letter}${totalsRow.number}`
      const bataCell = `${ws.getColumn(9).letter}${totalsRow.number}`
      const dieselCell = `${ws.getColumn(10).letter}${totalsRow.number}`
      const balRow = ws.addRow(['', '', '', '', '', '', 'BALANCE', { formula: `=${incomeCell}-(${bataCell}+${dieselCell})` }])
      balRow.getCell(8).font = { bold: true }
      balRow.getCell(8).numFmt = moneyFmt
      balRow.getCell(7).font = { bold: true }
    }

    ws.columns.forEach((col, i) => { col.width = i === 0 ? 12 : 11 })

    const monthLabel = month || new Date().toISOString().slice(0, 7)
    const buf = await wb.xlsx.writeBuffer()
    saveAs(new Blob([buf]), `trips_${monthLabel}.xlsx`)
  }

  const handleDelete = async (id) => {
    try {
      await deleteTrip(id); load()
      onDataChange?.()
      toast.success('Trip deleted', { icon: <Icon name="trash" size={16} color={T.danger} /> })
    }
    catch {
      setError('Failed to delete trip.')
      toast.error('Failed to delete trip.')
    }
    finally { setDelId(null) }
  }

  // ── Copy a row: opens Add Trip pre-filled with that row's values ──
  const handleCopyRow = (t) => {
    setEditId(null) // duplicate = new trip, not an edit of the original
    if (isLorry) {
      setForm(lorryFormFromTrip(t))
    } else {
      setForm({
        tripDate: t.tripDate?.slice(0, 10) || '',
        workType: t.workType || 'bucket',
        startingHours: t.startingHours ?? '',
        closingHours: t.closingHours ?? '',
        income: t.income ?? '',
        bata: t.bata ?? '',
        diesel: t.diesel ?? '',
        notes: t.notes || '',
        partyId: t.partyId || t.party?.id || '',
        site: t.site || '',
      })
    }
    setModal(true)
    toast.success('Row duplicated', {
      description: 'Review the details and save to add it as a new trip.',
      icon: <Icon name="copy" size={16} color={T.blue} />,
    })
  }

  // ── Auto-preview values (mirrors backend: freight + material − bata) ──
  const cftValue = form.rateType === 'cft' && Number(form.cubicFeet) > 0 ? Number(form.cubicFeet) : 0

  const materialAmount = (() => {
    if (!isLorry || !(cftValue > 0) || !Number(form.materialPricePerCft)) return 0
    const raw = cftValue * Number(form.materialPricePerCft)
    return Number((PRICE_PER_100_CFT ? raw / 100 : raw).toFixed(2))
  })()

  const freightAmount = !isLorry ? 0 :
    form.rateType === 'tonnage' ? Number(form.tonnage || 0) * Number(form.rentPerTonnage || 0)
    : form.rateType === 'cft'   ? 0
    : Number(form.kmDriven || 0) * Number(form.rentPerKm || 0)

  const previewIncome = !isLorry ? null :
    (freightAmount > 0 || materialAmount > 0)
      ? `₹${(freightAmount + materialAmount - Number(form.bata || 0)).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`
      : null

  const previewHours = isLorry ? null :
    (form.startingHours && form.closingHours
      ? (Number(form.closingHours) - Number(form.startingHours)).toFixed(2)
      : null)

  // Totals
  const totalIncome = trips.reduce((s, t) => s + Number(t.income || 0), 0)
  const totalKm = trips.reduce((s, t) => s + Number(t.kmDriven || 0), 0)
  const totalHours = trips.reduce((s, t) => s + Number(t.hoursWorked || 0), 0)
  const totalBata = trips.reduce((s, t) => s + Number(t.bata || 0), 0)
  const totalDiesel = trips.reduce((s, t) => s + Number(t.diesel || 0), 0)
  const totalCft = trips.reduce((s, t) => s + Number(t.cubicFeet || 0), 0)
  const totalMaterial = trips.reduce((s, t) => s + Number(t.materialAmount || 0), 0)

  return (
    <div style={{ }}>
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: T.white,
            border: `1px solid ${T.border}`,
            borderRadius: 10,
            boxShadow: '0 12px 32px rgba(15,22,41,0.14)',
            fontSize: 13,
            color: T.textPrimary,
            padding: '14px 16px',
          },
        }}
      />
      <style>{`
        @keyframes spin { to { transform: rotate(360deg) } }
        input:focus, select:focus { border-color: #2563eb !important; box-shadow: 0 0 0 3px rgba(37,99,235,0.1) }
      `}</style>

      {/* ── Error banner ── */}
      {error && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10, padding: '11px 14px',
          background: T.dangerLight, border: `1px solid ${T.dangerBorder}`,
          borderRadius: 8, marginBottom: 16
        }}>
          <Icon name="alert" size={15} color={T.danger} />
          <span style={{ flex: 1, fontSize: 13, color: T.danger }}>{error}</span>
          <button onClick={() => setError('')} style={{
            background: 'none', border: 'none',
            cursor: 'pointer', display: 'flex', padding: 2
          }}>
            <Icon name="close" size={13} color={T.danger} />
          </button>
        </div>
      )}

      {/* ── Toolbar ── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Icon name={isLorry ? 'truck' : 'excavator'} size={14} color={T.textMuted} />
          <span style={{ fontSize: 13, color: T.textMuted }}>
            <strong style={{ color: T.textPrimary }}>{trips.length}</strong>
            {' '}trip{trips.length !== 1 ? 's' : ''} this month
          </span>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Btn variant="secondary" onClick={handleExport} disabled={!trips.length}>
            <Icon name="trending" size={13} color={T.textSecond} /> Export Excel
          </Btn>
          <Btn onClick={() => { setEditId(null); setForm(isLorry ? EMPTY_LORRY : EMPTY_HITACHI); setModal(true) }}>
            <Icon name="plus" size={13} color="#fff" /> Add Trip
          </Btn>
        </div>
      </div>

      {/* ── Loading spinner ── */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '40px 0' }}>
          <div style={{
            width: 28, height: 28, border: `2.5px solid ${T.border}`,
            borderTopColor: T.blue, borderRadius: '50%',
            animation: 'spin 0.7s linear infinite'
          }} />
        </div>
      ) : (
        <>
          {/* ── Table ── */}
          <div style={{ border: `1px solid ${T.border}`, borderRadius: 10, overflow: 'hidden' }}>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    <th style={{ ...th, width: 40 }}></th>
                    <th style={th}>Date</th>
                    <th style={th}>Party</th>
                    {!isLorry && <>
                      <th style={th}>Type</th>
                      <th style={th}>Start Hr</th>
                      <th style={th}>Close Hr</th>
                      <th style={th}>Hours</th>
                      <th style={th}>Bata</th>
                      <th style={th}>Diesel</th>
                    </>}
                    {isLorry && <>
                      <th style={th}>Slip No</th>
                      <th style={th}>Lead KM</th>
                      <th style={th}>Basis</th>
                      <th style={th}>Qty</th>
                      <th style={th}>Rate</th>
                      <th style={th}>CFT</th>
                      <th style={th}>Material</th>
                      <th style={th}>Bata</th>
                      <th style={th}>Diesel</th>
                    </>}
                    <th style={{ ...th, textAlign: 'right' }}>Income</th>
                    <th style={th}>SITE</th>
                    <th style={{ ...th, width: 80 }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {trips.length === 0 ? (
                    <tr>
                      <td colSpan={isLorry ? 15 : 12} style={{ padding: '40px 20px', textAlign: 'center' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                          <Icon name={isLorry ? 'truck' : 'excavator'} size={28} color={T.border} />
                          <span style={{ fontSize: 13, color: T.textMuted }}>No trips recorded for this month</span>
                        </div>
                      </td>
                    </tr>
                  ) : trips.map((t, i) => (
                    <tr key={t.id}
                      style={{ background: i % 2 === 0 ? T.white : alpha(T.slateLight, '80') }}
                      onMouseEnter={e => e.currentTarget.style.background = T.blueLight}
                      onMouseLeave={e => e.currentTarget.style.background = i % 2 === 0 ? T.white : alpha(T.slateLight, '80')}>
                      <td style={{ ...td(), textAlign: 'center' }}>
                        <button onClick={() => handleCopyRow(t)}
                          title="Duplicate row"
                          style={{
                            background: 'none', border: 'none', cursor: 'pointer',
                            padding: '4px 6px', borderRadius: 6, color: T.textMuted,
                            display: 'inline-flex',
                          }}
                          onMouseEnter={e => e.currentTarget.style.color = T.blue}
                          onMouseLeave={e => e.currentTarget.style.color = T.textMuted}>
                          <Icon name="copy" size={13} />
                        </button>
                      </td>
                      <td style={td()}>
                        {new Date(t.tripDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: '2-digit' })}
                      </td>
                      <td style={td(true)}>{t.party?.name || '—'}</td>
                      {!isLorry && <>
                        <td style={td()}><Badge type={t.workType} /></td>
                        <td style={td(true)}>{t.startingHours}</td>
                        <td style={td(true)}>{t.closingHours}</td>
                        <td style={td()}><strong>{t.hoursWorked}</strong></td>
                        <td style={td()}>{fmt(t.bata)}</td>
                        <td style={td(true)}>{t.diesel ? fmt(t.diesel) : '—'}</td>
                      </>}
                      {isLorry && <>
                        <td style={td(true)}>{t.slipNo || '—'}</td>
                        <td style={td(true)}>{t.leadKm ?? '—'}</td>
                        <td style={td()}>
                          <span style={{
                            display: 'inline-flex', padding: '3px 9px', borderRadius: 20,
                            fontSize: 11, fontWeight: 600, textTransform: 'capitalize',
                            background: { km: T.blueLight, tonnage: T.amberLight, cft: T.violetLight }[basisOf(t)],
                            color: { km: T.blue, tonnage: T.amber, cft: T.violet }[basisOf(t)],
                            border: `1px solid ${{ km: T.blueMid, tonnage: T.amberMid, cft: alpha(T.violet, '40') }[basisOf(t)]}`,
                          }}>
                            {BASIS_LABEL[basisOf(t)]}
                          </span>
                        </td>
                        <td style={td()}><strong>{basisQty(t) ?? '—'}</strong></td>
                        <td style={td(true)}>{fmt(basisRate(t))}</td>
                        <td style={td(!t.cubicFeet)}>
                          {t.cubicFeet ? <strong>{t.cubicFeet}</strong> : '—'}
                          {t.materialName && (
                            <div style={{ fontSize: 11, color: T.violet, marginTop: 2, whiteSpace: 'nowrap' }}>{t.materialName}</div>
                          )}
                        </td>
                        <td style={td(!t.materialAmount)}>
                          {t.materialAmount ? fmt(t.materialAmount) : '—'}
                        </td>
                        <td style={td()}>{t.bata ? fmt(t.bata) : '—'}</td>
                        <td style={td(true)}>{t.diesel ? fmt(t.diesel) : '—'}</td>
                      </>}
                      <td style={{ ...td(), textAlign: 'right', fontWeight: 700, color: T.success }}>
                        {fmt(t.income)}
                      </td>
                      <td style={td(true)}>{t.site || '—'}</td>

                      <td style={{ ...td(), textAlign: 'center' }}>
                        <span style={{ display: 'flex', gap: 4, justifyContent: 'center' }}>
                          {delId === t.id ? (
                            <>
                              <Btn size="sm" variant="dangerSolid" onClick={() => handleDelete(t.id)}>Yes</Btn>
                              <Btn size="sm" variant="secondary" onClick={() => setDelId(null)}>No</Btn>
                            </>
                          ) : (
                            <>
                              <button onClick={() => openEdit(t)}
                                style={{
                                  background: 'none', border: 'none', cursor: 'pointer',
                                  padding: '4px 6px', borderRadius: 6, color: T.textMuted,
                                }}
                                onMouseEnter={e => e.currentTarget.style.color = T.blue}
                                onMouseLeave={e => e.currentTarget.style.color = T.textMuted}>
                                <Icon name="pencil" size={14} />
                              </button>
                              <button onClick={() => setDelId(t.id)}
                                style={{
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

          {/* ── Totals strip ── */}
          {trips.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 14 }}>
              {isLorry
                ? <>
                    <StatPill icon="road" label="Total KM" value={`${totalKm.toFixed(2)} km`} accent={T.blue} />
                    {totalCft > 0 && (
                      <StatPill icon="hash" label="Total CFT" value={`${totalCft.toFixed(2)} cft`} accent={T.violet} />
                    )}
                    {totalMaterial > 0 && (
                      <StatPill icon="rupee" label="Material" value={fmt(totalMaterial)} accent={T.violet} />
                    )}
                    <StatPill icon="rupee" label="Bata" value={fmt(totalBata)} accent={T.amber} />
                    <StatPill icon="fuel" label="Diesel" value={fmt(totalDiesel)} accent={T.warn} />
                  </>
                : <>
                    <StatPill icon="settings" label="Total Hours" value={`${totalHours.toFixed(2)} hrs`} accent={T.blue} />
                    <StatPill icon="rupee" label="Bata" value={fmt(totalBata)} accent={T.amber} />
                    <StatPill icon="fuel" label="Diesel" value={fmt(totalDiesel)} accent={T.warn} />
                  </>
              }
              <StatPill icon="rupee" label="Total Income" value={fmt(totalIncome)} accent={T.success}
                style={{ marginLeft: 'auto' }} />
            </div>
          )}
        </>
      )}

      {/* ── Add  and update Trip Modal ── */}
      <Modal
        visible={modal}
        onClose={() => { setModal(false); setEditId(null) }}
        title={editId ? `Edit Trip — ${isLorry ? 'Lorry' : 'Hitachi'}` : `Add Trip — ${isLorry ? 'Lorry' : 'Hitachi'}`}
        footer={<>
          <Btn variant="secondary" onClick={() => { setModal(false); setEditId(null) }}>Cancel</Btn>
          <Btn onClick={handleSave} disabled={saving || !form.tripDate}>
            {saving
              ? <><div style={{
                width: 12, height: 12, border: `2px solid rgba(255,255,255,0.4)`,
                borderTopColor: '#fff', borderRadius: '50%',
                animation: 'spin 0.7s linear infinite'
              }} /> Saving…</>
              : <><Icon name="plus" size={13} color="#fff" /> {editId ? 'Save Changes' : 'Add Trip'}</>
            }
          </Btn>
        </>}
      >
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, paddingBottom: 20 }}>

          {/* ── Shared: Date ── */}
          <Field label="Date" required>
            <input type="date" style={inputStyle(false)} {...field('tripDate')} />
          </Field>

          <Field label="Party" hint="Optional">
            <select style={{ ...inputStyle(false), cursor: 'pointer' }} {...field('partyId')}>
              <option value="">— None —</option>
              {parties.map(p => (
                <option key={p.id} value={p.id}>{p.name}{p.location ? ` — ${p.location}` : ''}</option>
              ))}
            </select>
          </Field>

          <Field label="Site" hint="Optional">
            <input placeholder="e.g. Kochi Bypass" style={inputStyle(false)} {...field('site')} />
          </Field>

          {/* ── Hitachi fields ── */}
          {!isLorry && <>
            <Field label="Work Type">
              <select style={{ ...inputStyle(false), cursor: 'pointer' }} {...field('workType')}>
                <option value="bucket">Bucket</option>
                <option value="breaker">Breaker</option>
              </select>
            </Field>
            <div /> {/* spacer */}

            <Field label="Starting Hours" required>
              <input type="number" step="0.1" placeholder="e.g. 5020.4"
                style={inputStyle(false)} {...field('startingHours')} />
            </Field>
            <Field label="Closing Hours" required>
              <input type="number" step="0.1" placeholder="e.g. 5027.0"
                style={inputStyle(false)} {...field('closingHours')} />
            </Field>
            <Field label="Hours Worked" hint="Auto-calculated">
              <input readOnly style={inputStyle(true)} value={previewHours ?? '—'} />
            </Field>

            <Field label="Income (₹)" required>
              <input type="number" placeholder="e.g. 13200"
                style={inputStyle(false)} {...field('income')} />
            </Field>
            <Field label="Bata (₹)">
              <input type="number" style={inputStyle(false)} {...field('bata')} />
            </Field>
            <Field label="Diesel (₹)">
              <input type="number" placeholder="e.g. 19096"
                style={inputStyle(false)} {...field('diesel')} />
            </Field>
          </>}

          {/* ── Lorry fields ── */}
          {isLorry && <>
            <Field label="Slip No">
              <input placeholder="e.g. 44265" style={inputStyle(false)} {...field('slipNo')} />
            </Field>
            <Field label="Lead KM" hint="Optional">
              <input type="number" step="0.01" placeholder="e.g. 21.40"
                style={inputStyle(false)} {...field('leadKm')} />
            </Field>
            <div className="basis-field">
              <span className="basis-field__label">Trip basis <em>— choose one</em></span>
              <div className="basis-picker" role="radiogroup" aria-label="Trip basis">
                {BASES.map(b => (
                  <button key={b.key} type="button" role="radio" aria-checked={form.rateType === b.key}
                    className={`basis-picker__opt tone-${b.tone}`} onClick={() => setBasis(b.key)}>
                    <span className="basis-picker__dot" />
                    <span className="basis-picker__title">{b.label}</span>
                    <span className="basis-picker__sub">{b.sub}</span>
                  </button>
                ))}
              </div>
            </div>

            {form.rateType === 'cft' ? (
              <>
                <Field label="Material" hint="Optional — e.g. M-Sand, Metal 20mm">
                  <input list="cft-materials" placeholder="Which material?" autoComplete="off"
                    style={inputStyle(false)} {...field('materialName')} />
                  <datalist id="cft-materials">
                    {MATERIALS.map(m => <option key={m} value={m} />)}
                  </datalist>
                </Field>
                <Field label="Cubic Feet (cft)" required>
                  <input type="number" step="0.01" placeholder="e.g. 240"
                    style={inputStyle(false)} {...field('cubicFeet')} />
                </Field>
                <Field label={PRICE_PER_100_CFT ? 'Price per 100 cft (₹)' : 'Price per cft (₹)'}>
                  <input type="number" step="0.01" placeholder="e.g. 55"
                    style={inputStyle(false)} {...field('materialPricePerCft')} />
                </Field>
                <Field label="Income (₹)" hint="Auto: CFT × Price − Bata">
                  <input readOnly style={inputStyle(true)} value={previewIncome ?? '—'} />
                </Field>
              </>
            ) : form.rateType === 'tonnage' ? (
              <>
                <Field label="Tonnage" required>
                  <input type="number" step="0.01" placeholder="e.g. 12.5"
                    style={inputStyle(false)} {...field('tonnage')} />
                </Field>
                <Field label="Rent per Tonnage (₹)">
                  <input type="number" step="0.01" placeholder="e.g. 450"
                    style={inputStyle(false)} {...field('rentPerTonnage')} />
                </Field>
                <Field label="Income (₹)" hint="Auto: Tonnage × Rate − Bata">
                  <input readOnly style={inputStyle(true)} value={previewIncome ?? '—'} />
                </Field>
              </>
            ) : (
              <>
                <Field label="KM Driven" required>
                  <input type="number" step="0.01" placeholder="e.g. 53.30"
                    style={inputStyle(false)} {...field('kmDriven')} />
                </Field>
                <Field label="Rent per KM (₹)">
                  <input type="number" step="0.01" placeholder="e.g. 175"
                    style={inputStyle(false)} {...field('rentPerKm')} />
                </Field>
                <Field label="Income (₹)" hint="Auto: KM × Rate − Bata">
                  <input readOnly style={inputStyle(true)} value={previewIncome ?? '—'} />
                </Field>
              </>
            )}

            <Field label="Bata (₹)">
              <input type="number" style={inputStyle(false)} {...field('bata')} />
            </Field>
            <Field label="Diesel (₹)">
              <input type="number" placeholder="e.g. 19096"
                style={inputStyle(false)} {...field('diesel')} />
            </Field>
            <Field label="Other Expense (₹)">
              <input type="number" placeholder="Tolls etc."
                style={inputStyle(false)} {...field('otherExpense')} />
            </Field>

          </>}

          {/* ── Shared: Notes ── */}
          <div style={{ gridColumn: '1 / -1' }}>
            <Field label="Notes">
              <input placeholder="Optional" style={inputStyle(false)} {...field('notes')} />
            </Field>
          </div>
        </div>
      </Modal>
    </div>
  )
}

export default TripTab