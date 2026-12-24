import React, { useState, useEffect } from 'react'
import {
  CAvatar,
  CDropdown,
  CDropdownDivider,
  CDropdownHeader,
  CDropdownItem,
  CDropdownMenu,
  CDropdownToggle,
} from '@coreui/react'
import { cilLockLocked, cilSettings, cilUser } from '@coreui/icons'
import CIcon from '@coreui/icons-react'
import { useNavigate } from 'react-router-dom'
import avatar8 from './../../assets/images/avatars/8.jpg'
import { getProfile } from '../../services/Vehicleservice'

const AppHeaderDropdown = () => {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)

  useEffect(() => {
    getProfile()
      .then(setUser)
      .catch(() => setUser(null))
  }, [])

  const isAdmin = user?.role === 'admin'
  const displayName = user?.name || user?.email?.split('@')[0]

  const handleLogout = () => {
    localStorage.removeItem('token')
    navigate('/login')
  }

  return (
    <CDropdown variant="nav-item">
      <CDropdownToggle placement="bottom-end" className="app-user py-0 pe-0" caret={false}>
        <CAvatar src={avatar8} size="md" />
        {displayName && (
          <span className="app-user__meta d-none d-md-flex">
            <span className="app-user__name">{displayName}</span>
            {user?.role && <span className="app-user__role">{user.role}</span>}
          </span>
        )}
      </CDropdownToggle>
      <CDropdownMenu className="app-user__menu pt-0" placement="bottom-end">
        <CDropdownHeader className="app-user__header">
          <span className="fw-semibold">{displayName || 'Account'}</span>
          {user?.email && <small className="d-block text-body-secondary">{user.email}</small>}
        </CDropdownHeader>
        <CDropdownItem as="button" type="button" onClick={() => navigate('/profile')}>
          <CIcon icon={cilUser} className="me-2" />
          Profile
        </CDropdownItem>
        {isAdmin && (
          <CDropdownItem as="button" type="button" onClick={() => navigate('/settings')}>
            <CIcon icon={cilSettings} className="me-2" />
            Settings
          </CDropdownItem>
        )}
        <CDropdownDivider />
        <CDropdownItem as="button" type="button" className="text-danger" onClick={handleLogout}>
          <CIcon icon={cilLockLocked} className="me-2" />
          Logout
        </CDropdownItem>
      </CDropdownMenu>
    </CDropdown>
  )
}

export default AppHeaderDropdown
