import { FormEvent, useState } from "react";
import { site } from "../../siteInfo";

const empty = { name: "", phone: "", email: "", about: "" };

export default function Join() {
  const [f, setF] = useState(empty);
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((p) => ({ ...p, [k]: e.target.value }));

  // No backend yet: opens the visitor's email app with the request filled in (same way as the Contact page).
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(`Join the association: ${f.name}`);
    const body = encodeURIComponent(`Name: ${f.name}\nPhone: ${f.phone}\nEmail: ${f.email}\n\n${f.about}`);
    window.location.href = `mailto:${site.email}?subject=${subject}&body=${body}`;
    setF(empty);
  };

  return (
    <>
      <h1>Join the association</h1>
      <p className="lead">Tell us about yourself and we will get back to you.</p>
      <form className="form-card" onSubmit={submit} style={{ maxWidth: 520 }}>
        <label className="field">Full name<input required value={f.name} onChange={set("name")} autoComplete="name" /></label>
        <label className="field">Phone<input required type="tel" value={f.phone} onChange={set("phone")} autoComplete="tel" /></label>
        <label className="field">Email (optional)<input type="email" value={f.email} onChange={set("email")} autoComplete="email" /></label>
        <label className="field">Why do you want to join?<textarea required rows={5} value={f.about} onChange={set("about")} /></label>
        <button className="btn btn-primary" type="submit">Send request</button>
      </form>
    </>
  );
}
