// Small shared UI for the loading/error states every API-backed page needs.
// Kept deliberately generic (no Navbar/Footer) so each page still controls
// its own layout and only swaps this piece in for its body content.

export function LoadingState({ label = 'Loading...' }) {
  return <p className="gt-state">{label}</p>
}

export function ErrorState({ message = 'Something went wrong.', onRetry }) {
  return (
    <div className="gt-state gt-state-error">
      <p>{message}</p>
      {onRetry && (
        <button type="button" className="gt-state-retry" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  )
}
