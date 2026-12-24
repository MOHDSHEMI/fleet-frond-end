import React, { useEffect, useRef } from 'react'
import { NavLink } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import {
  CContainer,
  CDropdown,
  CDropdownItem,
  CDropdownMenu,
  CDropdownToggle,
  CHeader,
  CHeaderNav,
  CHeaderToggler,
  CNavLink,
  CNavItem,
  useColorModes,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilContrast, cilMenu, cilMoon, cilSun } from '@coreui/icons'

import AppBreadcrumb from './AppBreadcrumb'
import AppHeaderDropdown from './header/AppHeaderDropdown'

const NAV_LINKS = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/vehicles', label: 'Vehicles' },
  { to: '/parties', label: 'Parties' },
]

const COLOR_MODES = [
  { mode: 'light', label: 'Light', icon: cilSun },
  { mode: 'dark', label: 'Dark', icon: cilMoon },
  { mode: 'auto', label: 'Auto', icon: cilContrast },
]

const AppHeader = () => {
  const headerRef = useRef(null)
  const { colorMode, setColorMode } = useColorModes('coreui-free-react-admin-template-theme')
  const dispatch = useDispatch()
  const sidebarShow = useSelector((state) => state.sidebarShow)

  useEffect(() => {
    const handleScroll = () => {
      headerRef.current?.classList.toggle('is-scrolled', document.documentElement.scrollTop > 0)
    }
    document.addEventListener('scroll', handleScroll, { passive: true })
    return () => document.removeEventListener('scroll', handleScroll)
  }, [])

  const activeMode = COLOR_MODES.find((m) => m.mode === colorMode) || COLOR_MODES[0]

  return (
    <CHeader position="sticky" className="app-header p-0" ref={headerRef}>
      <CContainer className="app-header__bar px-3 px-md-4" fluid>
        <CHeaderToggler
          className="app-header__icon-btn"
          aria-label="Toggle sidebar"
          onClick={() => dispatch({ type: 'set', sidebarShow: !sidebarShow })}
        >
          <CIcon icon={cilMenu} size="lg" />
        </CHeaderToggler>

        <div className="app-header__crumbs">
          <AppBreadcrumb />
        </div>

        <CHeaderNav className="app-header__nav d-none d-xl-flex">
          {NAV_LINKS.map(({ to, label }) => (
            <CNavItem key={to}>
              <CNavLink to={to} as={NavLink}>
                {label}
              </CNavLink>
            </CNavItem>
          ))}
        </CHeaderNav>

        <CHeaderNav className="app-header__actions">
          <CDropdown variant="nav-item" placement="bottom-end">
            <CDropdownToggle caret={false} className="app-header__icon-btn" aria-label="Theme">
              <CIcon icon={activeMode.icon} size="lg" />
            </CDropdownToggle>
            <CDropdownMenu>
              {COLOR_MODES.map(({ mode, label, icon }) => (
                <CDropdownItem
                  key={mode}
                  active={colorMode === mode}
                  className="d-flex align-items-center"
                  as="button"
                  type="button"
                  onClick={() => setColorMode(mode)}
                >
                  <CIcon className="me-2" icon={icon} size="lg" /> {label}
                </CDropdownItem>
              ))}
            </CDropdownMenu>
          </CDropdown>
          <li className="app-header__divider" aria-hidden="true" />
          <AppHeaderDropdown />
        </CHeaderNav>
      </CContainer>
    </CHeader>
  )
}

export default AppHeader
