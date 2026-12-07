export type AuthorizationEndpointControlProps = {
  disabled: boolean
  feedback: string
  feedbackIsError: boolean
  pending: boolean
  onTest: () => void
}

export default function AuthorizationEndpointControl({
  disabled,
  feedback,
  feedbackIsError,
  pending,
  onTest,
}: AuthorizationEndpointControlProps) {
  return (
    <div className="authorization-endpoint-test">
      <button
        type="button"
        className="account-secondary-btn"
        disabled={disabled || pending}
        onClick={onTest}
      >
        {pending ? 'Testing endpoint…' : 'Test protected endpoint'}
      </button>
      <p
        className={`authorization-endpoint-feedback${feedbackIsError ? ' is-error' : ''}`}
        role="status"
        aria-live="polite"
      >
        {feedback}
      </p>
    </div>
  )
}
