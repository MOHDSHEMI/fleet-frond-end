import React from 'react'
import PropTypes from 'prop-types'

// Full-screen status page (404 / 500) built on the ui kit.
const ErrorState = ({ code, title, text, tone = 'primary' }) => (
  <div className="ui-error-page">
    <div className={`ui-error-page__card tone-${tone}`}>
      <div className="ui-error-page__code">{code}</div>
      <h1 className="ui-error-page__title">{title}</h1>
      <p className="ui-error-page__text">{text}</p>
      <div className="ui-error-page__actions">
        <a className="ui-btn ui-btn--primary" href="#/dashboard">Go to dashboard</a>
        <button type="button" className="ui-btn ui-btn--ghost" onClick={() => window.history.back()}>
          Go back
        </button>
      </div>
    </div>
  </div>
)

ErrorState.propTypes = {
  code: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  text: PropTypes.string.isRequired,
  tone: PropTypes.string,
}

export default ErrorState
