import { FormEvent, useCallback, useEffect, useState } from "react";
import { AdminCtx } from "../../components/AdminGate";
import { api, ApiError } from "../../api";
import StaffCard from "../../components/StaffCard";
import { MIN_STAFF_PASSWORD, ASSIGNABLE_ROLES, ROLE_LABEL, rolesLabel, type StaffMember } from "../../../../shared/staff";

const blank = { fullName: "", phone: "", roles: [] as string[], password: "" };

/** Owner only: create staff, reset passwords and turn accounts off. Cards, so it fits a phone. */
export default function OwnerStaff({ admin }: { admin: AdminCtx }) {
  const [list, setList] = useState<StaffMember[]>([]);
  const [f, setF] = useState(blank);
  const [card, setCard] = useState<StaffMember | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const set = (k: keyof typeof blank) => (e: { target: { value: string } }) => setF((p) => ({ ...p, [k]: e.target.value }));
  const flip = (list: string[], r: string) => (list.includes(r) ? list.filter((x) => x !== r) : [...list, r]);
  const boxes = (chosen: string[], pick: (r: string) => void) => ASSIGNABLE_ROLES.map((r) => (
    <label className="check" key={r}><input type="checkbox" checked={chosen.includes(r)} onChange={() => pick(r)} /> {ROLE_LABEL[r]}</label>
  ));
  const [edit, setEdit] = useState<{ id: string; roles: string[] } | null>(null);
  const fail = (e: unknown) => setMsg({ ok: false, text: e instanceof ApiError ? e.message : "Something went wrong." });

  const load = useCallback(() => { api<StaffMember[]>("/admin/staff", { headers: admin.headers }).then(setList).catch(fail); }, [admin]);
  useEffect(() => { load(); }, [load]);

  const add = async (e: FormEvent) => {
    e.preventDefault(); setMsg(null);
    if (!f.roles.length) return setMsg({ ok: false, text: "Choose at least one role." });
    try {
      const s = await api<StaffMember>("/admin/staff", { method: "POST", headers: admin.headers, body: JSON.stringify(f) });
      setMsg({ ok: true, text: `Created. Staff ID: ${s.staffId}. Give it to ${s.fullName} with the temporary password.` });
      setF(blank); load();
    } catch (err) { fail(err); }
  };
  const patch = async (s: StaffMember, body: object, done: string) => {
    setMsg(null);
    try { await api(`/admin/staff/${s._id}`, { method: "PATCH", headers: admin.headers, body: JSON.stringify(body) }); setMsg({ ok: true, text: done }); load(); }
    catch (err) { fail(err); }
  };
  const showCard = async (s: StaffMember) => {
    setMsg(null);
    try { setCard(await api<StaffMember>(`/admin/staff/${s._id}/card`, { method: "POST", headers: admin.headers })); load(); }
    catch (err) { fail(err); }
  };
  const reset = (s: StaffMember) => {
    const password = window.prompt(`New temporary password for ${s.fullName} (at least ${MIN_STAFF_PASSWORD} characters):`);
    if (password) void patch(s, { password }, `Password reset for ${s.staffId}.`);
  };
  const toggle = (s: StaffMember) => {
    if (s.active && !window.confirm(`Turn off ${s.fullName}'s account?`)) return;
    void patch(s, { active: !s.active }, `${s.staffId} is now ${s.active ? "off" : "on"}.`);
  };

  return (
    <div style={{ maxWidth: 560, display: "flex", flexDirection: "column", gap: 16 }}>
      <form className="card-gray" onSubmit={add}>
        <h2 style={{ margin: 0, fontSize: 22 }}>Add staff</h2>
        <label className="field">Full name<input required minLength={2} value={f.fullName} onChange={set("fullName")} /></label>
        <label className="field">Phone number<input type="tel" required value={f.phone} onChange={set("phone")} /></label>
        <div><b>Roles</b>{boxes(f.roles, (r) => setF((p) => ({ ...p, roles: flip(p.roles, r) })))}</div>
        <label className="field">Temporary password<input required minLength={MIN_STAFF_PASSWORD} autoComplete="off" value={f.password} onChange={set("password")} /></label>
        <button className="btn btn-primary" type="submit">Create staff account</button>
      </form>
      {msg && <p className={msg.ok ? "msg-ok" : "msg-err"} role="status" style={{ margin: 0 }}>{msg.text}</p>}
      {list.map((s) => (
        <div className="card-gray" key={s._id}>
          <b>{s.staffId} · {s.fullName}</b>
          <span className="muted">{rolesLabel(s)} · {s.phone} · {s.active ? "Active" : "Turned off"}</span>
          {edit?.id === s._id && (
            <div>{boxes(edit.roles, (r) => setEdit({ id: s._id, roles: flip(edit.roles, r) }))}
              <button type="button" className="btn btn-primary btn-sm" disabled={!edit.roles.length} onClick={() => { void patch(s, { roles: edit.roles }, `Roles saved for ${s.staffId}.`); setEdit(null); }}>Save roles</button>
            </div>
          )}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {s.role !== "owner" && <button type="button" className="btn btn-outline btn-sm" onClick={() => setEdit(edit?.id === s._id ? null : { id: s._id, roles: s.roles?.length ? s.roles : [s.role] })}>Roles</button>}
            <button type="button" className="btn btn-outline btn-sm" onClick={() => reset(s)}>Reset password</button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => toggle(s)}>{s.active ? "Turn off" : "Turn on"}</button>
            {s.active && <button type="button" className="btn btn-outline btn-sm" onClick={() => showCard(s)}>Staff card</button>}
          </div>
        </div>
      ))}
      {card && <StaffCard staff={card} onClose={() => setCard(null)} />}
    </div>
  );
}
