import React from 'react'
import ErrorState from '../../../components/ErrorState'

const Page404 = () => (
  <ErrorState
    code="404"
    title="Page not found"
    text="The page you are looking for doesn't exist or has been moved."
  />
)

export default Page404
