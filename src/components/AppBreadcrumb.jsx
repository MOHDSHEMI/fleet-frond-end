import React, { useMemo } from 'react'
import { useLocation } from 'react-router-dom'
import { CBreadcrumb, CBreadcrumbItem } from '@coreui/react'

import { routes } from '../routes'

const routeNames = new Map(routes.map((route) => [route.path, route.name]))

const getBreadcrumbs = (location) => {
  const breadcrumbs = []
  location.split('/').reduce((prev, curr, index, array) => {
    const pathname = `${prev}/${curr}`
    const name = routeNames.get(pathname)
    if (name) {
      breadcrumbs.push({ pathname, name, active: index + 1 === array.length })
    }
    return pathname
  })
  return breadcrumbs
}

const AppBreadcrumb = () => {
  const { pathname } = useLocation()
  const breadcrumbs = useMemo(() => getBreadcrumbs(pathname), [pathname])

  return (
    <CBreadcrumb className="app-breadcrumb my-0">
      <CBreadcrumbItem>Home</CBreadcrumbItem>
      {breadcrumbs.map((breadcrumb) => (
        <CBreadcrumbItem
          key={breadcrumb.pathname}
          {...(breadcrumb.active ? { active: true } : { href: `#${breadcrumb.pathname}` })}
        >
          {breadcrumb.name}
        </CBreadcrumbItem>
      ))}
    </CBreadcrumb>
  )
}

export default React.memo(AppBreadcrumb)
