import React, { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

interface LightDismissDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidthClass?: string;
  children: React.ReactNode;
}

/**
 * Native <dialog> modal implementing `light-dismiss-a-dialog` from modern-web-guidance:
 * - Uses declarative `closedby="any"` attribute
 * - Opens via `dialog.showModal()`
 * - Includes mandatory bounding-rect fallback for browsers without `closedBy` support
 */
export const LightDismissDialog: React.FC<LightDismissDialogProps> = ({
  open,
  onClose,
  title,
  subtitle,
  maxWidthClass = 'max-w-2xl',
  children,
}) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      onClose();
    };
    dialog.addEventListener('close', handleClose);

    // Fallback for browsers without closedby support (per modern-web-guidance `light-dismiss-a-dialog`)
    const handleBackdropClick = (event: MouseEvent) => {
      if ('closedBy' in HTMLDialogElement.prototype) return;
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const isDialogContent =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (isDialogContent) return;
      dialog.close();
    };

    dialog.addEventListener('click', handleBackdropClick);
    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('click', handleBackdropClick);
    };
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as any)}
      aria-labelledby={titleId}
      className={`w-[94vw] ${maxWidthClass} rounded-3xl bg-cream-50 p-0 text-charcoal-900 shadow-2xl border border-cream-200 open:animate-in open:fade-in open:zoom-in-95`}
    >
      <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-cream-200 bg-cream-50/95 px-6 py-4 backdrop-blur-md">
        <div>
          <h2 id={titleId} className="text-xl font-bold text-charcoal-900">
            {title}
          </h2>
          {subtitle && <p className="text-xs text-charcoal-600 mt-0.5">{subtitle}</p>}
        </div>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close dialog"
          className="rounded-full p-2 text-charcoal-600 hover:bg-cream-200 hover:text-charcoal-900 transition"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="max-h-[80vh] overflow-y-auto p-6">{children}</div>
    </dialog>
  );
};
