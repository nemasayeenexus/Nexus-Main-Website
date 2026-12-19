"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  type MouseEvent,
  type ReactNode,
} from "react";
import EnquiryForm, { type EnquiryFormHandle } from "./EnquiryForm";

interface EnquiryContextValue {
  openEnquiry: (options?: {
    service?: string;
    opener?: HTMLElement | null;
  }) => void;
  closeEnquiry: () => void;
}

const EnquiryContext = createContext<EnquiryContextValue | null>(null);

export function useEnquiryModal(): EnquiryContextValue {
  const ctx = useContext(EnquiryContext);
  if (!ctx) {
    throw new Error("useEnquiryModal must be used inside EnquiryProvider");
  }
  return ctx;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function EnquiryProvider({ children }: { children: ReactNode }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const formHandleRef = useRef<EnquiryFormHandle>(null);

  const syncScrollLock = useCallback(() => {
    if (!document.querySelector("dialog[open]")) {
      document.body.classList.remove("dialog-open");
    }
  }, []);

  const closeEnquiry = useCallback(() => {
    const dialog = dialogRef.current;
    if (dialog && dialog.open) {
      dialog.close();
    }
  }, []);

  const openEnquiry = useCallback(
    (options?: { service?: string; opener?: HTMLElement | null }) => {
      openerRef.current =
        options?.opener ??
        (document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null);

      if (options?.service) {
        formHandleRef.current?.selectService(options.service);
      }

      const dialog = dialogRef.current;
      if (dialog && !dialog.open) {
        dialog.showModal();
        document.body.classList.add("dialog-open");
      }
    },
    []
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      syncScrollLock();
      openerRef.current?.focus({ preventScroll: true });
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Tab" || !dialog.open) return;

      const focusable = Array.from(
        dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
      ).filter((el) => !el.closest("[hidden]") && el.offsetParent !== null);

      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    dialog.addEventListener("close", handleClose);
    dialog.addEventListener("keydown", handleKeyDown);
    return () => {
      dialog.removeEventListener("close", handleClose);
      dialog.removeEventListener("keydown", handleKeyDown);
      syncScrollLock();
    };
  }, [syncScrollLock]);

  const handleBackdropClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === dialogRef.current) {
      closeEnquiry();
    }
  };

  return (
    <EnquiryContext.Provider value={{ openEnquiry, closeEnquiry }}>
      {children}

      <dialog
        ref={dialogRef}
        id="enquiry-modal"
        aria-labelledby="enquiry-modal-title"
        onClick={handleBackdropClick}
      >
        <div className="bg-surface text-on-surface rounded-xl border border-outline shadow-2xl w-full max-w-2xl p-6 sm:p-8 relative">
          <div className="flex items-start justify-between gap-4 mb-6">
            <div>
              <p className="font-label text-label-sm font-bold text-primary mb-1">
                Strategy call
              </p>
              <h2
                id="enquiry-modal-title"
                className="font-headline text-headline-md font-bold text-on-surface"
              >
                Request a strategy call
              </h2>
              <p className="font-body text-body-sm font-medium text-on-surface-variant mt-1">
                Tell us about your business and campaign goals so we can tailor
                the conversation.
              </p>
            </div>
            <button
              type="button"
              data-close-dialog
              onClick={closeEnquiry}
              aria-label="Close strategy call form"
              className="inline-flex items-center justify-center w-11 h-11 rounded-md border border-outline text-on-surface hover:bg-background transition-colors shrink-0"
            >
              <span className="ui-icon text-title-md" aria-hidden="true">
                ×
              </span>
            </button>
          </div>

          <EnquiryForm
            variant="modal"
            formHandleRef={formHandleRef}
            onCancel={closeEnquiry}
          />
        </div>
      </dialog>
    </EnquiryContext.Provider>
  );
}
