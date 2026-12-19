"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface NavLink {
  href: string;
  label: string;
}

interface MobileNavProps {
  navLinks: readonly NavLink[];
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function MobileNav({ navLinks }: MobileNavProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const pendingTargetIdRef = useRef<string | null>(null);

  const syncScrollLock = useCallback(() => {
    if (!document.querySelector("dialog[open]")) {
      document.body.classList.remove("dialog-open");
    }
  }, []);

  const openMenu = () => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    pendingTargetIdRef.current = null;
    setIsOpen(true);
    dialog.showModal();
    document.body.classList.add("dialog-open");
  };

  const closeMenu = useCallback(() => {
    const dialog = dialogRef.current;
    if (dialog && dialog.open) {
      dialog.close();
    }
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      setIsOpen(false);
      syncScrollLock();

      const targetId = pendingTargetIdRef.current;
      pendingTargetIdRef.current = null;

      if (targetId) {
        const destination = document.getElementById(targetId);
        if (destination) {
          // Ensure section reveal does not strand destination in a waiting state.
          destination
            .querySelectorAll(".motion-waiting")
            .forEach((el) => el.classList.remove("motion-waiting", "motion-enter"));
          if (!destination.hasAttribute("tabindex")) {
            destination.setAttribute("tabindex", "-1");
          }
          requestAnimationFrame(() => {
            destination.scrollIntoView({
              behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
                ? "auto"
                : "smooth",
              block: "start",
            });
            destination.focus({ preventScroll: true });
          });
          return;
        }
      }

      triggerRef.current?.focus({ preventScroll: true });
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

    const desktopMedia = window.matchMedia("(min-width: 1024px)");
    const handleMediaChange = (event: MediaQueryListEvent) => {
      if (event.matches && dialog.open) {
        dialog.close();
      }
    };

    dialog.addEventListener("close", handleClose);
    dialog.addEventListener("keydown", handleKeyDown);
    desktopMedia.addEventListener("change", handleMediaChange);

    return () => {
      dialog.removeEventListener("close", handleClose);
      dialog.removeEventListener("keydown", handleKeyDown);
      desktopMedia.removeEventListener("change", handleMediaChange);
      syncScrollLock();
    };
  }, [syncScrollLock]);

  const handleLinkClick = (href: string) => {
    if (href.startsWith("#")) {
      pendingTargetIdRef.current = href.slice(1);
    }
    closeMenu();
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        id="menu-trigger"
        aria-haspopup="dialog"
        aria-controls="mobile-menu"
        aria-expanded={isOpen}
        onClick={openMenu}
        className="secondary-btn lg:hidden min-h-[44px] px-4 rounded border border-outline font-bold"
      >
        Menu
      </button>

      <dialog
        ref={dialogRef}
        id="mobile-menu"
        aria-labelledby="mobile-menu-title"
      >
        <div className="flex items-center justify-between gap-4 mb-6">
          <h2 id="mobile-menu-title" className="font-headline text-headline-sm">
            Navigation
          </h2>
          <button
            type="button"
            data-close-dialog
            onClick={closeMenu}
            className="secondary-btn min-h-[44px] px-4 rounded border border-outline"
          >
            Close
          </button>
        </div>
        <nav aria-label="Mobile navigation" className="flex flex-col gap-2">
          {navLinks.map((link) => (
            <a
              key={link.href}
              className="menu-link"
              href={link.href}
              onClick={() => handleLinkClick(link.href)}
            >
              {link.label}
            </a>
          ))}
          <a
            className="menu-link rounded-md bg-primary text-on-primary mt-3"
            href="#enquiry"
            onClick={() => handleLinkClick("#enquiry")}
          >
            Request a strategy call
          </a>
        </nav>
      </dialog>
    </>
  );
}
