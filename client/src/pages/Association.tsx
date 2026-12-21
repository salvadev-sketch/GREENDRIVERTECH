import { site } from "../siteInfo";

/** TODO(T3): placeholder. The association pages (about, activities, leadership, contact, join) are built in T3. */
export default function Association() {
  return (
    <main className="container" style={{ padding: "56px 24px 96px", maxWidth: 760 }}>
      <p className="eyebrow">Association</p>
      <h1 style={{ fontSize: 44, margin: "0 0 16px" }}>GREEN DRIVE TECH NETWORK ASSOCIATION</h1>
      <p className="muted" style={{ fontSize: 18 }}>This page is coming soon. Contact: {site.whatsappDisplay}, Kigali City, Rwanda.</p>
    </main>
  );
}
