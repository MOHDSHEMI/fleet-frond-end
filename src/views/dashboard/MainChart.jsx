import React, { useEffect, useMemo, useState } from 'react'
import PropTypes from 'prop-types'
import { CChartLine } from '@coreui/react-chartjs'
import { getStyle } from '@coreui/utils'

// Same colours as the dashboard footer progress bars.
const COLORS = {
  income: '#2563eb',
  expense: '#0891b2',
  profit: '#059669',
}

const inr = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`

const inrCompact = (n) => {
  const abs = Math.abs(n)
  if (abs >= 1e7) return `₹${(n / 1e7).toFixed(1)}Cr`
  if (abs >= 1e5) return `₹${(n / 1e5).toFixed(1)}L`
  if (abs >= 1e3) return `₹${(n / 1e3).toFixed(0)}K`
  return `₹${n}`
}

const axisColors = () => ({
  grid: getStyle('--cui-border-color-translucent'),
  ticks: getStyle('--cui-secondary-color'),
})

const DARK_QUERY = '(prefers-color-scheme: dark)'

const readThemeKey = () =>
  `${document.documentElement.getAttribute('data-coreui-theme')}|${window.matchMedia(DARK_QUERY).matches}`

// Current light/dark theme as a string; changes however the theme changes.
const useThemeKey = () => {
  const [themeKey, setThemeKey] = useState(readThemeKey)
  useEffect(() => {
    const root = document.documentElement
    const sync = () => setThemeKey(readThemeKey()) // no re-render if unchanged
    const observer = new MutationObserver(sync)
    observer.observe(root, { attributes: true, attributeFilter: ['data-coreui-theme'] })
    root.addEventListener('ColorSchemeChange', sync)
    // In "auto" mode the OS can switch theme without touching the attribute.
    const media = window.matchMedia(DARK_QUERY)
    media.addEventListener('change', sync)
    // The theme can be applied after this component rendered but before the
    // observer above was attached — resync once on the next frame to catch that.
    const frame = requestAnimationFrame(sync)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      root.removeEventListener('ColorSchemeChange', sync)
      media.removeEventListener('change', sync)
    }
  }, [])
  return themeKey
}

const MainChart = ({ data = [] }) => {
  const themeKey = useThemeKey()

  const chartData = useMemo(
    () => ({
      labels: data.map((d) => d.label),
      datasets: [
        {
          label: 'Income',
          data: data.map((d) => d.totalIncome ?? 0),
          borderColor: COLORS.income,
          backgroundColor: 'rgba(37, 99, 235, .08)',
          pointBackgroundColor: COLORS.income,
          borderWidth: 2.5,
          fill: true,
        },
        {
          label: 'Expense',
          data: data.map((d) => d.totalExpense ?? 0),
          borderColor: COLORS.expense,
          backgroundColor: 'transparent',
          pointBackgroundColor: COLORS.expense,
          borderWidth: 2,
        },
        {
          label: 'Net Profit',
          data: data.map((d) => d.netProfit ?? 0),
          borderColor: COLORS.profit,
          backgroundColor: 'transparent',
          pointBackgroundColor: COLORS.profit,
          borderWidth: 2,
          borderDash: [6, 4],
        },
      ],
    }),
    [data],
  )

  const options = useMemo(() => {
    const { grid, ticks } = axisColors()
    return {
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: {
          display: true,
          position: 'top',
          align: 'end',
          labels: {
            color: ticks,
            usePointStyle: true,
            pointStyle: 'circle',
            boxWidth: 8,
            boxHeight: 8,
            padding: 16,
          },
        },
        tooltip: {
          padding: 10,
          callbacks: { label: (ctx) => ` ${ctx.dataset.label}: ${inr(ctx.parsed.y)}` },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: ticks },
        },
        y: {
          beginAtZero: true,
          border: { display: false },
          grid: { color: grid },
          ticks: { color: ticks, maxTicksLimit: 5, callback: (v) => inrCompact(v) },
        },
      },
      elements: {
        line: { tension: 0.4 },
        point: { radius: 3, hitRadius: 12, hoverRadius: 5, hoverBorderWidth: 2 },
      },
    }
  }, [themeKey]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <CChartLine
      // CChart only re-applies options when data changes, so rebuild on theme change.
      key={themeKey}
      style={{ height: '300px', marginTop: '24px' }}
      data={chartData}
      options={options}
    />
  )
}

MainChart.propTypes = {
  data: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string,
      totalIncome: PropTypes.number,
      totalExpense: PropTypes.number,
      netProfit: PropTypes.number,
    }),
  ),
}

export default MainChart
