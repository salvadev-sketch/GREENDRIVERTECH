import { ReactNode, useState } from "react";
import "../dashboard.css";

export interface DashItem { id: string; label: string }
interface Props { title: string; items: DashItem[]; current: string; onSelect: (id: string) => void; onSignOut: () => void; children: ReactNode }

/** Dashboard frame: menu on the left (behind a Menu button on phones), content on the right. */
export default function DashShell({ title, items, current, onSelect, onSignOut, children }: Props) {
  const [open, setOpen] = useState(false);
  const pick = (id: string) => { onSelect(id); setOpen(false); };
  return (
    <main className="container dash-shell">
      <div className="dash-head">
        <h1>{title}</h1>
        <button type="button" className="btn btn-outline dash-toggle" aria-expanded={open} aria-controls="dash-menu" onClick={() => setOpen(!open)}>
          {open ? "Close" : "Menu"}
        </button>
      </div>
      <aside id="dash-menu" className={`dash-side${open ? " open" : ""}`}>
        <nav aria-label={title}>
          {items.map((i) => (
            <button type="button" key={i.id} className="dash-item" aria-current={current === i.id ? "page" : undefined} onClick={() => pick(i.id)}>{i.label}</button>
          ))}
        </nav>
        <button type="button" className="dash-item dash-out" onClick={onSignOut}>Sign out</button>
      </aside>
      <div className="dash-body">{children}</div>
    </main>
  );
}
