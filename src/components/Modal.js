import React, { useEffect, useRef } from 'react';

const Modal = ({ open, title, children, onClose }) => {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!open) return;
    dialog.showModal();
    return () => dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className="modal"
      aria-label={title}
      onCancel={onClose}
      onClick={event => { if (event.target === event.currentTarget) onClose(); }}
    >
      <div className="modal__dialog">
        <div className="modal__head">
          <h2 className="modal__title">{title}</h2>
          <button className="button button--small button--ghost" type="button" onClick={onClose}>
            Close
          </button>
        </div>
        <div className="modal__body">{children}</div>
      </div>
    </dialog>
  );
};

export default Modal;
