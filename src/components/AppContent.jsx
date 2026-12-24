import React, { Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { CContainer } from '@coreui/react'

import PageLoader from './PageLoader'
import { routes } from '../routes'

const AppContent = () => (
  <CContainer className="app-content px-3 px-md-4" fluid>
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {routes.map(
          (route) =>
            route.element && (
              <Route key={route.path} path={route.path} element={<route.element />} />
            ),
        )}
        <Route path="/" element={<Navigate to="dashboard" replace />} />
      </Routes>
    </Suspense>
  </CContainer>
)

export default React.memo(AppContent)
