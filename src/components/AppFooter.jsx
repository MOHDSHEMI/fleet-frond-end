import React from 'react'
import { CFooter } from '@coreui/react'

const AppFooter = () => (
  <CFooter className="app-footer px-3 px-md-4">
    <span>&copy; 2026 Astron Labs.</span>
    <span className="ms-auto d-none d-sm-inline">Sinan Trading &middot; Fleet Management</span>
  </CFooter>
)

export default React.memo(AppFooter)
