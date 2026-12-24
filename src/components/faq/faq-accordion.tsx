"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import { FaqItem } from "@/core/data/faqs";
import { cn } from "@/lib/cn";

export function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  return (
    <ul className="border-t hairline">
      {items.map((item) => {
        const open = item.id === openId;
        const panelId = item.id + "-panel";
        return (
          <li key={item.id} className="border-b hairline">
            <h3>
              <button
                type="button"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setOpenId(open ? null : item.id)}
                className="flex w-full items-start justify-between gap-6 py-5 text-left sm:py-6"
              >
                <span className={cn("text-base font-medium transition-colors sm:text-lg", open ? "text-bone" : "text-bone/85")}>
                  {item.question}
                </span>
                <Plus
                  aria-hidden
                  className={cn(
                    "mt-1 size-5 shrink-0 transition-transform duration-300",
                    open ? "rotate-45 text-ember" : "text-smoke"
                  )}
                />
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {open ? (
                <motion.div
                  id={panelId}
                  key="panel"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden"
                >
                  <p className="max-w-2xl pr-8 pb-6 text-sm leading-relaxed text-fog sm:text-base">
                    {item.answer}
                  </p>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </li>
        );
      })}
    </ul>
  );
}
