"use client";

import { ChevronDown, Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { mainMenu } from "@/config/site";
import { cn } from "@/lib/utils";

function subscribe(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

const topLink =
  "flex items-center gap-1.5 rounded-full px-3 py-1.5 transition-colors duration-200 hover:bg-stage-foreground/10";

/** Clear over the hero; a liquid glass capsule once the page moves. */
export function SiteHeader() {
  const scrolled = useSyncExternalStore(
    subscribe,
    () => window.scrollY > 24,
    () => false,
  );
  const [open, setOpen] = useState(false);
  /** Label of the open desktop dropdown. */
  const [menu, setMenu] = useState<string | null>(null);
  const header = useRef<HTMLElement>(null);
  const glass = scrolled || open || menu !== null;

  const closeAll = () => {
    setOpen(false);
    setMenu(null);
  };

  useEffect(() => {
    const outside = (event: PointerEvent) => {
      if (!header.current?.contains(event.target as Node)) {
        setOpen(false);
        setMenu(null);
      }
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, []);

  return (
    <header
      ref={header}
      className="on-stage fixed inset-x-0 top-0 z-50 text-stage-foreground"
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        // Put focus back on the button that opened the dropdown.
        header.current
          ?.querySelector<HTMLButtonElement>("nav button[aria-expanded=true]")
          ?.focus();
        closeAll();
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setMenu(null);
      }}
      onPointerMove={(event) => {
        const box = event.currentTarget.getBoundingClientRect();
        const x = ((event.clientX - box.left) / box.width) * 100;
        event.currentTarget.style.setProperty("--glass-x", `${x}%`);
      }}
    >
      {/* Bends what is behind the glass. Only Chromium draws it. */}
      <svg aria-hidden="true" className="absolute size-0">
        <filter id="liquid-glass">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.008 0.03"
            numOctaves="2"
            seed="7"
            result="noise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="38"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </svg>

      <div className="relative mx-auto w-full max-w-7xl px-3 pt-3">
        <div className="relative flex h-16 items-center justify-between gap-3 px-4">
          <div
            aria-hidden="true"
            className={cn(
              "absolute inset-0 transition-[opacity,scale] duration-300 ease-out",
              glass ? "scale-100 opacity-100" : "scale-x-105 opacity-0",
            )}
          >
            <div className="liquid-refract absolute inset-0 rounded-full" />
            <div className="liquid-glass absolute inset-0 rounded-full" />
          </div>

          <Link href="/" className="relative rounded-sm" onClick={closeAll}>
            <Logo variant="compact" onDark className="h-11 w-auto" />
          </Link>

          <nav
            aria-label="Main"
            className="relative flex h-full items-center max-lg:hidden"
          >
            <ul className="flex h-full items-center gap-1 text-sm font-semibold">
              {mainMenu.map((item) => (
                <li
                  key={item.label}
                  className="relative flex h-full items-center"
                >
                  {item.groups ? (
                    <>
                      <button
                        type="button"
                        aria-expanded={menu === item.label}
                        aria-controls={`menu-${item.label}`}
                        onClick={() =>
                          setMenu(menu === item.label ? null : item.label)
                        }
                        className={cn(
                          topLink,
                          menu === item.label &&
                            "bg-stage-foreground/15 text-stage-foreground",
                        )}
                      >
                        {item.label}
                        <ChevronDown
                          aria-hidden="true"
                          className={cn(
                            "size-4 transition-transform duration-200",
                            menu === item.label && "rotate-180",
                          )}
                        />
                      </button>
                      <div
                        id={`menu-${item.label}`}
                        hidden={menu !== item.label}
                        className={cn(
                          "absolute top-full mt-2 rounded-2xl border border-stage-foreground/15 bg-stage/95 p-5 shadow-2xl backdrop-blur-xl",
                          item.groups.length > 1
                            ? "left-0 min-w-[34rem]"
                            : "left-1/2 w-64 -translate-x-1/2",
                        )}
                      >
                        <div
                          className={cn(
                            "grid gap-5",
                            item.groups.length > 1
                              ? "grid-cols-4"
                              : "grid-cols-1",
                          )}
                        >
                          {item.groups.map((group) => (
                            <div key={group.title}>
                              <p className="mb-2 px-2.5 text-[11px] font-bold tracking-[0.2em] text-stage-muted-foreground uppercase">
                                {group.title}
                              </p>
                              <ul className="space-y-0.5">
                                {group.links.map((link) => (
                                  <li key={link.href}>
                                    <Link
                                      href={link.href}
                                      onClick={closeAll}
                                      className="block rounded-lg px-2.5 py-1.5 text-sm font-medium whitespace-nowrap text-stage-foreground transition-colors duration-200 hover:bg-stage-foreground/10"
                                    >
                                      {link.label}
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                        {item.groups.length > 1 && (
                          <div className="mt-4 flex items-center justify-between border-t border-stage-foreground/10 pt-3 text-xs text-stage-muted-foreground">
                            <span>All sports at ABG Sports City</span>
                            <Link
                              href="/book"
                              onClick={closeAll}
                              className="font-semibold text-stage-foreground underline-offset-4 hover:underline"
                            >
                              Book a court online
                            </Link>
                          </div>
                        )}
                      </div>
                    </>
                  ) : (
                    <Link
                      href={item.href}
                      onClick={closeAll}
                      className={topLink}
                    >
                      {item.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <div className="relative flex items-center gap-2">
            <ThemeToggle onStage />
            <Link
              href="/book"
              onClick={closeAll}
              className="inline-flex h-10 items-center rounded-full bg-stage-foreground px-5 text-sm font-semibold text-stage hover:bg-stage-foreground/85 max-sm:hidden"
            >
              Book online
            </Link>
            <button
              type="button"
              aria-label="Menu"
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen(!open)}
              className="grid size-11 place-items-center rounded-full lg:hidden"
            >
              {open ? (
                <X aria-hidden="true" className="size-5" />
              ) : (
                <Menu aria-hidden="true" className="size-5" />
              )}
            </button>
          </div>
        </div>

        <nav
          id="mobile-menu"
          aria-label="Mobile"
          hidden={!open}
          className="mt-2 max-h-[calc(100svh-6rem)] overflow-y-auto rounded-3xl border border-stage-foreground/15 bg-stage p-4 lg:hidden"
        >
          <Link
            href="/book"
            onClick={closeAll}
            className="block rounded-full bg-electric px-4 py-3 text-center font-semibold text-electric-foreground"
          >
            Book online
          </Link>
          <ul className="mt-2 flex flex-col">
            {mainMenu.map((item) => (
              <li key={item.label}>
                {item.groups ? (
                  <details className="group">
                    <summary className="flex cursor-pointer list-none items-center justify-between rounded-xl px-4 py-3 font-semibold hover:bg-stage-foreground/10">
                      {item.label}
                      <ChevronDown
                        aria-hidden="true"
                        className="size-4 transition-transform group-open:rotate-180"
                      />
                    </summary>
                    <ul className="grid grid-cols-2 gap-x-2 pl-4">
                      {item.groups
                        .flatMap((group) => group.links)
                        .map((link) => (
                          <li key={link.href}>
                            <Link
                              href={link.href}
                              onClick={closeAll}
                              className="block rounded-xl px-3 py-2.5 text-stage-muted-foreground hover:bg-stage-foreground/10"
                            >
                              {link.label}
                            </Link>
                          </li>
                        ))}
                    </ul>
                  </details>
                ) : (
                  <Link
                    href={item.href}
                    onClick={closeAll}
                    className="block rounded-xl px-4 py-3 font-semibold hover:bg-stage-foreground/10"
                  >
                    {item.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
