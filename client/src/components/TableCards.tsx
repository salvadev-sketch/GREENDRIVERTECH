import { ReactNode, useEffect, useRef } from "react";

/** Copies each column heading onto its cells, so the CSS can show table rows as cards on phones. */
export default function TableCards({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const label = () => root.querySelectorAll("table.qtable").forEach((t) => {
      const heads = Array.from(t.querySelectorAll("thead th")).map((th) => th.textContent ?? "");
      t.querySelectorAll("tbody tr").forEach((tr) => Array.from(tr.children).forEach((td, i) => td.setAttribute("data-label", heads[i] ?? "")));
    });
    label();
    const watch = new MutationObserver(label);
    watch.observe(root, { childList: true, subtree: true });
    return () => watch.disconnect();
  }, []);
  return <div className="dash" ref={ref}>{children}</div>;
}
