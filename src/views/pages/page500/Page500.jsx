import React from 'react'
import ErrorState from '../../../components/ErrorState'

const Page500 = () => (
  <ErrorState
    code="500"
    title="Something went wrong"
    text="We hit an unexpected problem on our side. Please try again in a moment."
    tone="danger"
  />
)

export default Page500
