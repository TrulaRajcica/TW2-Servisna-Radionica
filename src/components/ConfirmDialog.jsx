function ConfirmDialog({ message, confirmLabel, onConfirm, onCancel, busy }) {
  return (
    <div role="alertdialog" aria-label={message}>
      <p>{message}</p>

      <button type="button" className="btn-danger" onClick={onConfirm} disabled={busy}>
        {busy ? 'U tijeku…' : confirmLabel}
      </button>

      <button type="button" onClick={onCancel} disabled={busy}>
        Odustani
      </button>
    </div>
  )
}

export default ConfirmDialog