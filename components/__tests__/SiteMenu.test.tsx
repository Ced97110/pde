import { act, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { SiteMenu } from "../SiteMenu";

let pathname = "/fr";
let reducedMotion = false;

vi.mock("next/font/google", () => ({ Figtree: () => ({ variable: "" }) }));
vi.mock("next/navigation", () => ({ usePathname: () => pathname }));

beforeAll(() => {
  // jsdom has the element but none of the modal behaviour.
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.open = false;
    this.dispatchEvent(new Event("close"));
  };
});

beforeEach(() => {
  pathname = "/fr";
  reducedMotion = false;
  vi.useFakeTimers();
  vi.stubGlobal("matchMedia", () => ({ matches: reducedMotion }));
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const menu = () => (
  <SiteMenu
    entries={[{ title: "Sapotille", subtitle: "70 m² · 4 personnes", href: "/fr/gites/sapotille", photo: "/a.jpg" }]}
    links={[{ label: "Tarifs", href: "/fr/tarifs" }]}
    book={{ label: "Réserver", href: "/fr/contact" }}
    phone={{ label: "0690 50 34 58", href: "tel:+590690503458" }}
    address="Boulevard Georges Mandel, Sainte-Anne"
    labels={{ menu: "Menu", close: "Fermer" }}
  />
);

const setup = () => {
  const view = render(menu());
  const dialog = view.container.querySelector("dialog")!;
  const trigger = view.container.querySelector<HTMLButtonElement>(".menu-trigger")!;
  return { ...view, dialog, trigger };
};

// Longer than the fallback that stands in for transitionend, which jsdom never fires.
const finishSequence = () => act(() => vi.advanceTimersByTime(2000));
const escape = (dialog: HTMLDialogElement) => fireEvent(dialog, new Event("cancel", { cancelable: true }));

describe("SiteMenu", () => {
  it("opens as a modal, and renames its button from Menu to Fermer", () => {
    const { dialog, trigger } = setup();
    expect(dialog).toHaveAttribute("data-state", "closed");
    expect(trigger).toHaveAccessibleName("Menu");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveAttribute("aria-controls", dialog.id);

    fireEvent.click(trigger);
    expect(dialog.open).toBe(true);
    expect(dialog).toHaveAttribute("data-state", "opening");
    expect(trigger).toHaveAccessibleName("Fermer");
    expect(trigger).toHaveAttribute("aria-expanded", "true");

    finishSequence();
    expect(dialog).toHaveAttribute("data-state", "open");
  });

  it("plays the closing sequence on Escape, then closes and gives the focus back", () => {
    const { dialog, trigger } = setup();
    fireEvent.click(trigger);
    finishSequence();

    escape(dialog);
    expect(dialog.open).toBe(true);
    expect(dialog).toHaveAttribute("data-state", "closing");
    expect(trigger).toHaveAccessibleName("Menu");

    finishSequence();
    expect(dialog.open).toBe(false);
    expect(dialog).toHaveAttribute("data-state", "closed");
    expect(trigger).toHaveFocus();
  });

  it("turns back when its button is pressed while closing", () => {
    const { dialog, trigger } = setup();
    fireEvent.click(trigger);
    finishSequence();
    const button = dialog.querySelector<HTMLButtonElement>(".menu-close")!;
    fireEvent.click(button);
    expect(dialog).toHaveAttribute("data-state", "closing");

    fireEvent.click(button);
    expect(dialog).toHaveAttribute("data-state", "opening");
    finishSequence();
    expect(dialog.open).toBe(true);
  });

  it("closes when the page changes under it", () => {
    const { dialog, trigger, rerender } = setup();
    fireEvent.click(trigger);
    finishSequence();

    pathname = "/fr/tarifs";
    rerender(menu());
    expect(dialog).toHaveAttribute("data-state", "closing");
    finishSequence();
    expect(dialog.open).toBe(false);
  });

  it("opens and closes at once under reduced motion", () => {
    reducedMotion = true;
    const { dialog, trigger } = setup();
    fireEvent.click(trigger);
    expect(dialog).toHaveAttribute("data-state", "open");

    escape(dialog);
    expect(dialog.open).toBe(false);
    expect(dialog).toHaveAttribute("data-state", "closed");
  });
});
