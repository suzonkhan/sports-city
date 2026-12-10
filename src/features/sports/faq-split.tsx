"use client";

import { useState } from "react";

import { BlurText } from "@/components/motion/blur-text";
import type { Faq } from "@/data/padel-content";

/**
 * Big sticky "FAQ" on the left, a dashed list on the right. One answer is
 * open at a time and each opens with a height transition.
 */
export function FaqSplit({
  faqs,
  caption,
  children,
}: {
  faqs: Faq[];
  caption: string;
  children?: React.ReactNode;
}) {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section
      aria-label="Frequently asked questions"
      className="relative scroll-mt-28 bg-secondary py-20 sm:py-28"
    >
      <div className="mx-auto grid w-full max-w-7xl items-start gap-10 px-4 sm:px-8 lg:grid-cols-12 lg:gap-8">
        <div className="lg:sticky lg:top-28 lg:col-span-4">
          <BlurText
            as="h2"
            trigger="inView"
            text="FAQ"
            className="text-6xl leading-[0.94] font-extrabold uppercase sm:text-8xl"
          />
          <p className="mt-5 max-w-[24ch] text-lg text-muted-foreground">
            {caption}
          </p>
          {children && <div className="mt-6">{children}</div>}
        </div>

        <ul className="border-b border-dashed border-foreground/30 lg:col-span-7 lg:col-start-6">
          {faqs.map((faq, i) => {
            const isOpen = open === i;
            return (
              <li
                key={faq.question}
                className="border-t border-dashed border-foreground/30"
              >
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`faq-${i}`}
                    id={`faq-${i}-q`}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="group flex w-full items-center justify-between gap-6 py-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:py-5"
                  >
                    <span className="max-w-[44ch] text-base leading-tight font-semibold sm:text-lg">
                      {faq.question}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`relative size-9 shrink-0 bg-muted transition-transform duration-500 ease-out group-hover:bg-card motion-reduce:transition-none ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    >
                      <span
                        className={`absolute top-1/2 left-1/2 h-0.5 w-3.5 -translate-x-1/2 -translate-y-1/2 transition-colors ${
                          isOpen
                            ? "bg-stage dark:bg-stage-foreground"
                            : "bg-foreground"
                        }`}
                      />
                      <span
                        className={`absolute top-1/2 left-1/2 h-0.5 w-3.5 -translate-x-1/2 -translate-y-1/2 transition-[transform,background-color] duration-300 motion-reduce:transition-none ${
                          isOpen
                            ? "rotate-0 bg-stage dark:bg-stage-foreground"
                            : "rotate-90 bg-foreground"
                        }`}
                      />
                    </span>
                  </button>
                </h3>
                <div
                  id={`faq-${i}`}
                  role="region"
                  aria-labelledby={`faq-${i}-q`}
                  className={`grid transition-[grid-template-rows,visibility] duration-500 ease-out motion-reduce:transition-none ${
                    isOpen
                      ? "visible grid-rows-[1fr]"
                      : "invisible grid-rows-[0fr] [transition-delay:0s,0.5s]"
                  }`}
                >
                  <div className="min-h-0 overflow-hidden">
                    <p
                      className={`max-w-[54ch] pr-12 pb-5 text-muted-foreground transition-[opacity,transform] duration-300 motion-reduce:transition-none ${
                        isOpen
                          ? "translate-y-0 opacity-100 delay-150"
                          : "-translate-y-2 opacity-0"
                      }`}
                    >
                      {faq.answer}
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
