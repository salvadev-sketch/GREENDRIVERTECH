import { ChangeEvent, FormEvent, useCallback, useEffect, useState } from "react";
import { AdminCtx } from "../../components/AdminGate";
import { api } from "../../api";
import { uploadPartPhoto } from "../../cloudinary";
import PartImage from "../../components/PartImage";
import { fitLabel } from "../../../../shared/fit";
import CarsEditor, { emptyCar, fromRows, toRows } from "../../components/CarsEditor";
import { PART_CATEGORIES } from "../../../../shared/categories";
import type { Part } from "../../../../shared/types";
import { partPrice } from "../../format";

const blank = { name: "", category: "", partNo: "", universal: false, price: "", stock: "0", source: "shop", leadTimeWeeks: "" };

/** `base` is "/parts" for shop staff (all parts) or "/seller/parts" for a marketplace seller (own parts only). */
interface Props { admin: AdminCtx; base?: string; seller?: boolean }

function PartRow({ p, admin, base, seller, reload }: { p: Part; admin: AdminCtx; base: string; seller: boolean; reload: () => void }) {
  const [price, setPrice] = useState(String(p.price));
  const [stock, setStock] = useState(String(p.stock));
  const [editCars, setEditCars] = useState(false);
  const [cars, setCars] = useState(p.fits.length ? toRows(p.fits) : [emptyCar]);
  const [universal, setUniversal] = useState(p.universal);
  const patch = async (body: object) => {
    try { await api(`${base}/${p._id}`, { method: "PATCH", headers: admin.headers, body: JSON.stringify(body) }); }
    catch (e) { window.alert(e instanceof Error ? e.message : "Could not save."); }
    reload();
  };
  // Stock is sent only when you changed it, so a price edit can never overwrite stock that orders have taken since the page loaded.
  const save = () => patch({ price: Number(price), ...(Number(stock) !== p.stock ? { stock: Number(stock) } : {}) });
  const addStock = () => {
    const n = Number(window.prompt(`How many ${p.name} arrived? (now ${p.stock} in stock)`));
    if (Number.isInteger(n) && n > 0) void patch({ addStock: n });
  };
  const saveCars = () => {
    const parsed = fromRows(cars, p.fits);
    if (parsed.error) return window.alert(parsed.error);
    void patch({ fits: parsed.fits, universal }).then(() => setEditCars(false));
  };
  const [busy, setBusy] = useState(false);
  const setPhoto = (imageUrl: string) => patch({ imageUrl });
  const pick = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    try { await setPhoto(await uploadPartPhoto(file, admin.headers, admin.role === "seller")); }
    catch (err) { window.alert(err instanceof Error ? err.message : "Could not upload the photo."); }
    setBusy(false);
  };
  const del = async () => {
    if (!window.confirm(`Delete ${p.name}?`)) return;
    await api(`${base}/${p._id}`, { method: "DELETE", headers: admin.headers });
    reload();
  };
  return (
    <tr>
      <td>
        <div className="row" style={{ gap: 12, alignItems: "center" }}>
          <PartImage part={p} width={120} className="thumb-sm" />
          <div>
            <b>{p.name}</b><br /><span className="muted">{p.partNo}</span><br />
            <label className="muted" style={{ fontSize: 12, cursor: "pointer", textDecoration: "underline" }}>
              {busy ? "Uploading..." : p.imageUrl ? "Change photo" : "Add photo"}
              <input type="file" accept="image/jpeg,image/png,image/webp" hidden disabled={busy} onChange={pick} />
            </label>
            {p.imageUrl && !busy && <button className="muted" style={{ fontSize: 12, marginLeft: 8, background: "none", border: 0, textDecoration: "underline", cursor: "pointer" }} onClick={() => setPhoto("")}>Remove</button>}
          </div>
        </div>
      </td>
      <td>
        {editCars ? (
          <div className="stack" style={{ gap: 6 }}>
            <CarsEditor rows={cars} onChange={setCars} />
            <label className="check"><input type="checkbox" checked={universal} onChange={(e) => setUniversal(e.target.checked)} /> Fits all cars</label>
            <div className="actions"><button className="btn btn-primary btn-sm" onClick={saveCars}>Save cars</button><button className="btn btn-outline btn-sm" onClick={() => setEditCars(false)}>Cancel</button></div>
          </div>
        ) : (
          <>{fitLabel(p, 3)}<br /><button className="muted" style={{ fontSize: 12, background: "none", border: 0, textDecoration: "underline", cursor: "pointer", padding: 0 }} onClick={() => setEditCars(true)}>Edit cars</button></>
        )}
      </td>
      <td><select value={p.category} aria-label={`Category of ${p.name}`} onChange={(e) => void patch({ category: e.target.value })}>{PART_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></td>
      {!seller && <td><span className={`badge ${p.source === "china" ? "china" : "stock"}`}>{p.source === "china" ? "China" : "Shop"}</span>{p.sellerName && <><br /><span className="muted" style={{ fontSize: 12 }}>Seller: {p.sellerName}</span></>}</td>}
      <td>
        <div className="actions">
          <input className="mini" type="number" min="0" step={p.source === "china" ? "0.01" : "1"} value={price} onChange={(e) => setPrice(e.target.value)} aria-label={`Price of ${p.name}`} />
          <input className="mini" type="number" min="0" value={stock} onChange={(e) => setStock(e.target.value)} aria-label={`Stock of ${p.name}`} />
        </div>
        <span className="muted" style={{ fontSize: 12 }}>Price (now {partPrice(p)}) · Stock</span>
      </td>
      <td><div className="actions"><button className="btn btn-outline" onClick={save}>Save</button><button className="btn btn-outline" onClick={addStock}>+ Add stock</button><button className="btn btn-outline" onClick={del}>Delete</button></div></td>
    </tr>
  );
}

export default function ShopParts({ admin, base = "/parts", seller = false }: Props) {
  const [parts, setParts] = useState<Part[]>([]);
  const [f, setF] = useState(blank);
  const [cars, setCars] = useState([emptyCar]);
  const [photo, setPhoto] = useState("");
  const [uploading, setUploading] = useState(false);
  const [photoErr, setPhotoErr] = useState("");
  const set = (k: keyof typeof blank) => (e: { target: { value: string } }) => setF((p) => ({ ...p, [k]: e.target.value }));

  const load = useCallback(() => {
    api<Part[]>(base, { headers: admin.headers }).then(setParts).catch(() => setParts([]));
  }, [base, admin]);
  useEffect(() => { load(); }, [load]);

  const pickPhoto = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true); setPhotoErr("");
    try { setPhoto(await uploadPartPhoto(file, admin.headers, admin.role === "seller")); }
    catch (err) { setPhotoErr(err instanceof Error ? err.message : "Could not upload the photo."); }
    setUploading(false);
  };

  const [formErr, setFormErr] = useState("");
  const add = async (e: FormEvent) => {
    e.preventDefault();
    const { fits, error } = fromRows(cars);
    if (error) return setFormErr(error);
    if (!f.universal && fits.length === 0) return setFormErr("Add at least one car, or tick 'Fits all cars'.");
    setFormErr("");
    const { source, leadTimeWeeks, ...rest } = f;
    try {
      await api(base, {
        method: "POST", headers: admin.headers,
        body: JSON.stringify({
          ...rest, fits, price: Number(f.price), stock: Number(f.stock), imageUrl: photo || undefined,
          ...(seller ? {} : { source, leadTimeWeeks: leadTimeWeeks ? Number(leadTimeWeeks) : undefined }),
        }),
      });
    } catch (err) { return setFormErr(err instanceof Error ? err.message : "Could not add the part."); }
    setF(blank);
    setCars([emptyCar]);
    setPhoto("");
    load();
  };

  return (
    <>
      <form className="card-gray add-form" onSubmit={add}>
        <h2>Add a part</h2>
        <div className="fields3">
          <label className="field">Name<input required value={f.name} onChange={set("name")} /></label>
          <label className="field">Category
            <select required value={f.category} onChange={set("category")}>
              <option value="">Select a category</option>{PART_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label className="field">Part number<input required value={f.partNo} onChange={set("partNo")} /></label>
        </div>
        <b>Cars this part fits</b>
        <CarsEditor rows={cars} onChange={setCars} />
        <label className="check"><input type="checkbox" checked={f.universal} onChange={(e) => setF((p) => ({ ...p, universal: e.target.checked }))} /> Fits all cars (oil, bulbs, tools...)</label>
        <div className="fields3">
          <label className="field">Price ({f.source === "china" ? "USD" : "RWF"})<input required type="number" min="0" step={f.source === "china" ? "0.01" : "1"} value={f.price} onChange={set("price")} /></label>
          <label className="field">Stock<input type="number" min="0" value={f.stock} onChange={set("stock")} /></label>
          {!seller && <label className="field">Available
            <select value={f.source} onChange={set("source")}><option value="shop">In shop</option><option value="china">In China</option></select>
          </label>}
          {!seller && f.source === "china" && <label className="field">Lead time (weeks)<input type="number" min="1" value={f.leadTimeWeeks} onChange={set("leadTimeWeeks")} /></label>}
        </div>
        <div className="row" style={{ gap: 12, alignItems: "center" }}>
          <PartImage part={{ name: f.name || "New part", imageUrl: photo || undefined }} width={120} className="thumb-sm" />
          <label className="btn btn-outline" style={{ cursor: "pointer" }}>
            {uploading ? "Uploading..." : photo ? "Change photo" : "Add photo"}
            <input type="file" accept="image/jpeg,image/png,image/webp" hidden disabled={uploading} onChange={pickPhoto} />
          </label>
          {photoErr && <span className="msg-err" role="alert">{photoErr}</span>}
        </div>
        {formErr && <p className="msg-err" role="alert" style={{ margin: 0 }}>{formErr}</p>}
        <button className="btn btn-primary" type="submit" disabled={uploading} style={{ alignSelf: "flex-start" }}>Add part</button>
      </form>
      <div className="qwrap">
        <table className="qtable" style={{ minWidth: 900 }}>
          <thead><tr><th>Part</th><th>Fits</th><th>Category</th>{!seller && <th>Source</th>}<th>Price &amp; stock</th><th>Actions</th></tr></thead>
          <tbody>
            {parts.length === 0 && <tr><td colSpan={seller ? 5 : 6} className="empty">No parts yet.</td></tr>}
            {parts.map((p) => <PartRow key={p._id} p={p} admin={admin} base={base} seller={seller} reload={load} />)}
          </tbody>
        </table>
      </div>
    </>
  );
}
