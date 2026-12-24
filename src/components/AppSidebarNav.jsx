import React from 'react'
import { NavLink } from 'react-router-dom'
import PropTypes from 'prop-types'
import SimpleBar from 'simplebar-react'
import 'simplebar-react/dist/simplebar.min.css'
import { CBadge, CNavLink, CSidebarNav } from '@coreui/react'

const navLink = (name, icon, badge, indent = false) => (
  <>
    {icon ||
      (indent && (
        <span className="nav-icon">
          <span className="nav-icon-bullet"></span>
        </span>
      ))}
    {name}
    {badge && (
      <CBadge color={badge.color} className="ms-auto" size="sm">
        {badge.text}
      </CBadge>
    )}
  </>
)

const navItem = (item, index, indent = false) => {
  const { component: Component, name, badge, icon, ...rest } = item
  return (
    <Component as="div" key={index}>
      {rest.to || rest.href ? (
        <CNavLink
          {...(rest.to && { as: NavLink })}
          {...(rest.href && { target: '_blank', rel: 'noopener noreferrer' })}
          {...rest}
        >
          {navLink(name, icon, badge, indent)}
        </CNavLink>
      ) : (
        navLink(name, icon, badge, indent)
      )}
    </Component>
  )
}

const navGroup = (item, index) => {
  const { component: Component, name, icon, items, to, ...rest } = item
  return (
    <Component compact as="div" key={index} toggler={navLink(name, icon)} {...rest}>
      {items?.map((child, i) => (child.items ? navGroup(child, i) : navItem(child, i, true)))}
    </Component>
  )
}

export const AppSidebarNav = ({ items }) => (
  <CSidebarNav as={SimpleBar}>
    {items?.map((item, index) => (item.items ? navGroup(item, index) : navItem(item, index)))}
  </CSidebarNav>
)

AppSidebarNav.propTypes = {
  items: PropTypes.arrayOf(PropTypes.any).isRequired,
}
