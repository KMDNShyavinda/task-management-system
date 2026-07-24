interface Props {
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  isProcessing?: boolean;
}

const ConfirmDialog = ({ title, message, onConfirm, onCancel, isProcessing }: Props) => {
  return (
    <div className="modal-overlay" role="alertdialog" aria-modal="true">
      <div className="modal modal-sm">
        <div className="modal-header">
          <h2>{title}</h2>
        </div>
        <p className="confirm-message">{message}</p>
        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={onCancel} disabled={isProcessing}>
            Cancel
          </button>
          <button className="btn btn-danger" onClick={onConfirm} disabled={isProcessing}>
            {isProcessing ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
