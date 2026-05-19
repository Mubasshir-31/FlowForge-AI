function ConfirmModal({
  title = 'Confirm action',
  message,
  confirmText = 'Delete',
  isLoading = false,
  onCancel,
  onConfirm,
}) {
  return (
    <div className="modal-backdrop">
      <section className="modal confirm-modal">
        <div className="modal-header">
          <h2>{title}</h2>
          <button
            type="button"
            className="icon-button"
            onClick={onCancel}
            disabled={isLoading}
            aria-label="Close modal"
          >
            x
          </button>
        </div>

        <p className="modal-copy">{message}</p>

        <div className="modal-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={onCancel}
            disabled={isLoading}
          >
            Cancel
          </button>
          <button
            type="button"
            className="danger-button"
            onClick={onConfirm}
            disabled={isLoading}
          >
            {isLoading ? 'Deleting...' : confirmText}
          </button>
        </div>
      </section>
    </div>
  )
}

export default ConfirmModal
