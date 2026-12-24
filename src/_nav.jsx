import React from 'react'
import CIcon from '@coreui/icons-react'
import { cilGraph, cilTruck, cilPeople, cilPaperPlane } from '@coreui/icons'
import { CNavItem, CNavTitle } from '@coreui/react'

const _nav = [
  { component: CNavTitle, name: 'Overview' },
  {
    component: CNavItem,
    name: 'Dashboard',
    to: '/dashboard',
    icon: <CIcon icon={cilGraph} customClassName="nav-icon" />,
  },
  { component: CNavTitle, name: 'Fleet' },
  {
    component: CNavItem,
    name: 'Vehicles',
    to: '/vehicles',
    icon: <CIcon icon={cilTruck} customClassName="nav-icon" />,
  },
  {
    component: CNavItem,
    name: 'Parties',
    to: '/parties',
    icon: <CIcon icon={cilPeople} customClassName="nav-icon" />,
  },
  {
    component: CNavItem,
    name: 'Trips',
    to: '/all-trips',
    icon: <CIcon icon={cilPaperPlane} customClassName="nav-icon" />,
  },
]

export default _nav
