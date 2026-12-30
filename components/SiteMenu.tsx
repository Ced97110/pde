"use client";

import { Figtree } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type SyntheticEvent,
  type TransitionEvent,
} from "react";

// This face belongs to the menu alone: the rest of the site keeps its two families.
const textFont = Figtree({ subsets: ["latin"], weight: ["500", "600", "700", "800"], variable: "--font-menu-text" });

// Longer than the longest sequence: only matters if a transitionend never comes.
const FALLBACK_DELAY = 1600;

export interface MenuEntry {
  title: string;
  subtitle: string;
  href: string;
  photo: string;
}

export interface MenuLink {
  label: string;
  href: string;
  external?: boolean;
}

interface SiteMenuProps {
  entries: MenuEntry[];
  links: MenuLink[];
  book: MenuLink;
  phone: MenuLink;
  address: string;
  labels: { menu: string; close: string };
}

type MenuState = "closed" | "opening" | "open" | "closing";

const prefersReducedMotion = (): boolean => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const order = (index: number) => ({ "--i": index }) as CSSProperties;

function ButtonLines() {
  return (
    <span className="menu-disc-lines" aria-hidden="true">
      <span />
      <span />
    </span>
  );
}

export function SiteMenu({ entries, links, book, phone, address, labels }: SiteMenuProps) {
  const pathname = usePathname();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [state, setState] = useState<MenuState>("closed");
  // The handlers need the current state before React has rendered it.
  const stateRef = useRef<MenuState>("closed");
  const expanded = state === "opening" || state === "open";

  const go = useCallback((next: MenuState) => {
    stateRef.current = next;
    setState(next);
  }, []);

  const settleClosed = useCallback(() => {
    go("closed");
    // The page may have just navigated: focusing must not scroll it.
    triggerRef.current?.focus({ preventScroll: true });
  }, [go]);

  const finish = useCallback(() => {
    if (stateRef.current === "opening") go("open");
    if (stateRef.current !== "closing") return;
    dialogRef.current?.close();
    settleClosed();
  }, [go, settleClosed]);

  const open = () => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    if (prefersReducedMotion()) return go("open");
    // Computes the closed styles first, so the entrance has something to start from.
    void dialog.offsetWidth;
    go("opening");
  };

  const close = useCallback(() => {
    if (stateRef.current === "closed" || stateRef.current === "closing") return;
    go("closing");
    if (prefersReducedMotion()) finish();
  }, [go, finish]);

  // The layout keeps the menu mounted across pages: a navigation has to close it.
  const shownPath = useRef(pathname);
  useEffect(() => {
    if (shownPath.current === pathname) return;
    shownPath.current = pathname;
    close();
  }, [pathname, close]);

  useEffect(() => {
    if (state !== "opening" && state !== "closing") return;
    const timer = window.setTimeout(finish, FALLBACK_DELAY);
    return () => window.clearTimeout(timer);
  }, [state, finish]);

  // Next keeps a left layout in the document, hidden: a modal left open there would freeze the next one.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    return () => {
      if (!dialog?.open) return;
      dialog.close();
      go("closed");
    };
  }, [go]);

  // Escape plays the closing sequence instead of removing the menu at once.
  const onCancel = (event: SyntheticEvent) => {
    event.preventDefault();
    close();
  };

  // Browsers ignore preventDefault on a second Escape in a row and close the dialog themselves.
  const onNativeClose = () => {
    if (!dialogRef.current?.open && stateRef.current !== "closed") settleClosed();
  };

  // Each sequence ends on one element: the last subtitle coming in, the last column going out.
  const onTransitionEnd = (event: TransitionEvent) => {
    const target = event.target as HTMLElement;
    const last = stateRef.current === "opening" ? "opacity" : "transform";
    if (target.dataset.last === stateRef.current && event.propertyName === last) finish();
  };

  // The navigation starts at once and the menu leaves while it happens. A new-tab click keeps it.
  const onLinkClick = (event: MouseEvent) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    if ((event.target as Element).closest("a")) close();
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={`menu-disc menu-trigger ${textFont.variable}`}
        aria-label={expanded ? labels.close : labels.menu}
        aria-expanded={expanded}
        aria-controls="site-menu"
        onClick={open}
      >
        <ButtonLines />
      </button>

      <dialog
        ref={dialogRef}
        id="site-menu"
        className={`site-menu ${textFont.variable}`}
        aria-label={labels.menu}
        data-state={state}
        onCancel={onCancel}
        onClose={onNativeClose}
        onClick={onLinkClick}
        onTransitionEnd={onTransitionEnd}
      >
        {/* A modal dialog makes the header inert, so the cross is a button of its own, at the same place. */}
        <button
          type="button"
          className="menu-disc menu-close"
          aria-label={state === "closing" ? labels.menu : labels.close}
          aria-expanded={expanded}
          aria-controls="site-menu"
          onClick={state === "closing" ? open : close}
        >
          <ButtonLines />
        </button>

        <nav className="site-menu-columns">
          {entries.map((entry, index) => {
            const last = index === entries.length - 1;
            return (
              <Link
                key={entry.href}
                href={entry.href}
                className="site-menu-column"
                style={{ ...order(index), "--dir": index % 2 === 0 ? -1 : 1 } as CSSProperties}
                data-last={last ? "closing" : undefined}
              >
                <span className="site-menu-photo">
                  {/* Loaded ahead, or the columns would arrive empty. The height drives the crop of these landscape photos. */}
                  <Image
                    src={entry.photo}
                    alt=""
                    fill
                    sizes="(max-width: 767.98px) 100vw, max(52vw, 120vh)"
                    loading="eager"
                    fetchPriority="low"
                  />
                </span>
                <span className="site-menu-veil" />
                <span className="site-menu-text">
                  <span className="site-menu-title">{entry.title}</span>{" "}
                  <span className="site-menu-subtitle" data-last={last ? "opening" : undefined}>
                    {entry.subtitle}
                  </span>
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="site-menu-foot">
          <div className="site-menu-booking">
            <Link href={book.href} className="site-menu-book">
              {book.label}
              <span aria-hidden="true">
                <svg width="12" height="10" viewBox="0 0 12 10" fill="none">
                  <path d="M0 5h11M7 1l4 4-4 4" stroke="currentColor" strokeWidth="1.5" />
                </svg>
              </span>
            </Link>
            <a href={phone.href} className="site-menu-phone">
              {phone.label}
            </a>
          </div>
          <p className="site-menu-address">{address}</p>
          <ul className="site-menu-links">
            {links.map((link, index) => (
              <li key={link.href} style={order(index)}>
                {link.external ? (
                  <a href={link.href} target="_blank" rel="noopener noreferrer">
                    {link.label}
                  </a>
                ) : (
                  <Link href={link.href}>{link.label}</Link>
                )}
              </li>
            ))}
          </ul>
        </div>
      </dialog>
    </>
  );
}
