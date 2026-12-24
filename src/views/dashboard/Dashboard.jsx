import React, { useState, useEffect } from 'react'

import { CProgress } from '@coreui/react'

import WidgetsDropdown from '../widgets/WidgetsDropdown'
import MainChart from './MainChart'
import { getMonthlyTrend } from '../../services/Vehicleservice'
import './Dashboard.scss'

const fmt = (n) =>
  n != null ? `₹${Number(n).toLocaleString('en-IN', { maximumFractionDigits: 0 })}` : '—'

const Dashboard = () => {
  const [selectedMonth, setSelectedMonth] = useState(
    new Date().toISOString().slice(0, 7)
  )
  const [trend, setTrend] = useState([])
  const [trendError, setTrendError] = useState('')

  useEffect(() => {
    getMonthlyTrend(6)
      .then(setTrend)
      .catch(() => setTrendError('Failed to load trend data'))
  }, [])

  const latest = trend[trend.length - 1] || {}
  const rangeLabel = trend.length
    ? `${trend[0].label} - ${trend[trend.length - 1].label}`
    : ''

  const footerStats = latest.totalIncome != null
    ? [
        { title: 'Income', value: fmt(latest.totalIncome), percent: 100, color: 'success' },
        {
          title: 'Expense',
          value: fmt(latest.totalExpense),
          percent: latest.totalIncome ? Math.round((latest.totalExpense / latest.totalIncome) * 100) : 0,
          color: 'info',
        },
        {
          title: 'Net Profit',
          value: fmt(latest.netProfit),
          percent: latest.totalIncome ? Math.round((latest.netProfit / latest.totalIncome) * 100) : 0,
          color: latest.netProfit >= 0 ? 'warning' : 'danger',
        },
      ]
    : []

  return (
    <div className="ui-page st-dashboard">
      <div className="ui-page-header">
        <div>
          <span className="ui-eyebrow">Overview</span>
          <h1 className="ui-page-header__title">Dashboard</h1>
          <p className="ui-page-header__subtitle">Fleet performance, income and expenses at a glance</p>
        </div>
        <div className="ui-page-header__actions">
          <label className="st-month">
            <span>Reporting month</span>
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="ui-input"
            />
          </label>
        </div>
      </div>

      <WidgetsDropdown month={selectedMonth} />

      <section className="ui-card st-trend">
        <header className="ui-card__header">
          <div>
            <h2 className="ui-section-title">Income &amp; Expense</h2>
            <div className="ui-muted st-trend__range">{rangeLabel ? `Last 6 months · ${rangeLabel}` : 'Last 6 months'}</div>
          </div>
        </header>

        <div className="ui-card__body">
          {trendError ? (
            <div className="ui-alert tone-danger"><span>{trendError}</span></div>
          ) : (
            <MainChart data={trend} />
          )}
        </div>

        {footerStats.length > 0 && (
          <footer className="st-trend__stats">
            {footerStats.map((item, index) => (
              <div key={index} className="st-stat">
                <div className="st-stat__label">{item.title} <span className="ui-muted">· this month</span></div>
                <div className="st-stat__value">
                  {item.value} <span className="st-stat__pct">{item.percent}%</span>
                </div>
                <CProgress
                  thin
                  className="mt-2"
                  color={item.color}
                  value={Math.min(Math.abs(item.percent), 100)}
                />
              </div>
            ))}
          </footer>
        )}
      </section>
    </div>
  )
}

export default Dashboard