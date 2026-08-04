import type { ReactNode } from "react";
import { X } from "lucide-react";

type ManagerModalProps = {
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  size?: "sm" | "md" | "lg";
};

export default function ManagerModal({
  title,
  onClose,
  children,
  footer,
  size = "md"
}: ManagerModalProps) {
  return (
    <div className="m-modal-overlay" onClick={onClose}>
      <div
        className={`m-modal m-modal--${size}`}
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <header className="m-modal-header">
          <h3 className="m-modal-title">{title}</h3>
          <button type="button" className="m-icon-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </header>
        <div className="m-modal-body">{children}</div>
        {footer && <footer className="m-modal-footer">{footer}</footer>}
      </div>
    </div>
  );
}
