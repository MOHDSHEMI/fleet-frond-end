import { lazy } from 'react'

const Dashboard = lazy(() => import('./views/dashboard/Dashboard'))
const Settings = lazy(() => import('./views/pages/settings/settings'))
const VehicleList = lazy(() => import('./views/pages/Vehicles/Vehiclelist'))
const VehicleDetail = lazy(() => import('./views/pages/Vehicles/Vehicledetail'))
const PartiesList = lazy(() => import('./views/pages/Parties/PartiesList'))
const PartyProfile = lazy(() => import('./views/pages/Parties/PartyProfile'))
const AllTrips = lazy(() => import('./views/pages/Trips/AllTrips'))
const Profile = lazy(() => import('./views/Profile/Profile'))

export const routes = [
  { path: '/', exact: true, name: 'Home' },
  { path: '/dashboard', name: 'Dashboard', element: Dashboard },
  { path: '/settings', name: 'Settings', element: Settings },
  { path: '/vehicles', name: 'Vehicles', element: VehicleList },
  { path: '/vehicles/:id', name: 'Vehicle Details', element: VehicleDetail },
  { path: '/parties', name: 'Parties', element: PartiesList },
  { path: '/parties/:id', name: 'PartyProfile', element: PartyProfile },
  { path: '/profile', name: 'Profile', element: Profile },
  { path: '/all-trips', name: 'All Trips', element: AllTrips },
]

export default routes
