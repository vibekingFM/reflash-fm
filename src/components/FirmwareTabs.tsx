"use client";

import { Tabs, TabsIndicator, TabsList, TabsPanel, TabsTab } from "@ui-sdk/react/tabs";
import { useEffect, useRef, useState, type ReactNode } from "react";

export type InfoTab = { /** also the address: /m-vave/fm-1/skiff#install */ value: string; label: string; panel: ReactNode };

/**
 * What there is to know about a firmware, one part at a time. A link to a part (`#install`) opens and shows it. Closed parts
 * stay in the page for search engines. (`hiddenUntilFound` would also let the browser's own search find them, but in this
 * version of the library a part closed that way does not open again.)
 */
export function FirmwareTabs({ name, tabs, initial }: { name: string; tabs: InfoTab[]; initial?: string }) {
  const [tab, setTab] = useState(initial ?? tabs[0].value);
  const box = useRef<HTMLDivElement>(null);
  const values = tabs.map((t) => t.value).join();

  useEffect(() => {
    const open = () => {
      const asked = location.hash.slice(1);
      if (!values.split(",").includes(asked)) return;
      setTab(asked);
      const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      requestAnimationFrame(() => box.current?.scrollIntoView({ behavior: calm ? "instant" : "smooth" }));
    };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, [values]);

  // The address follows, so that the same link works again after another part was opened.
  const choose = (value: string) => {
    setTab(value);
    if (location.hash) history.replaceState(history.state, "", `#${value}`);
  };

  if (tabs.length === 1) return <div className="mt-14 max-sm:mt-10">{tabs[0].panel}</div>;
  return (
    <Tabs ref={box} value={tab} onValueChange={(v) => typeof v === "string" && choose(v)} className="mt-14 scroll-mt-22 max-sm:mt-10">
      <TabsList aria-label={`About ${name}`} className="seg max-sm:flex">
        <TabsIndicator className="seg-slide is-tab" />
        {tabs.map((t) => (
          <TabsTab key={t.value} value={t.value} className="seg-item seg-big max-sm:flex-1">
            {t.label}
          </TabsTab>
        ))}
      </TabsList>
      {tabs.map((t) => (
        <TabsPanel key={t.value} value={t.value} keepMounted className="info-panel mt-7 max-sm:mt-5">
          {t.panel}
        </TabsPanel>
      ))}
    </Tabs>
  );
}
