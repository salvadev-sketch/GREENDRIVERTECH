import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { useCart } from "../components/CartContext";
import PartImage from "../components/PartImage";
import { catalogue, fitLabel, fitsCar } from "../../../shared/fit";
import { PART_CATEGORIES } from "../../../shared/categories";
import { VEHICLE_TYPES } from "../../../shared/garage";
import type { Part } from "../../../shared/types";
import { partPrice } from "../format";

type Sort = "relevance" | "asc" | "desc";

function PartCard({ part }: { part: Part }) {
  const { add } = useCart();
  const china = part.source === "china";
  const out = !china && part.stock < 1;
  return (
    <div className="part">
      <PartImage part={part} width={400} />
      <span className={`badge ${china ? "china" : "stock"}`}>
        {china ? `From China${part.leadTimeWeeks ? ` · ${part.leadTimeWeeks} weeks` : ""}` : out ? "Out of stock" : "In stock"}
      </span>
      <Link to={`/shop/${part._id}`} style={{ fontSize: 18, fontWeight: 700 }}>{part.name}</Link>
      <span className="muted" style={{ fontSize: 14 }}>Fits: {fitLabel(part)} · {part.partNo}</span>
      {part.sellerName && <span className="muted" style={{ fontSize: 13 }}>Sold by {part.sellerName}</span>}
      <div className="foot">
        <b style={{ fontSize: 18 }}>{partPrice(part)}</b>
        <button className={`btn btn-sm ${china ? "btn-green-outline" : "btn-primary"}`} disabled={out} onClick={() => add(part)}>
          {china ? "Request quote" : out ? "Sold out" : "Add to cart"}
        </button>
      </div>
    </div>
  );
}

export default function Shop() {
  const [parts, setParts] = useState<Part[]>([]);
  const [loading, setLoading] = useState(true);
  const [vehicleType, setVehicleType] = useState("");
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [cats, setCats] = useState<string[]>([]);
  const [sort, setSort] = useState<Sort>("relevance");

  useEffect(() => {
    api<Part[]>("/parts").then(setParts).catch(() => setParts([])).finally(() => setLoading(false));
  }, []);

  // The car lists come from the cars our parts fit (universal parts have none and fit every car).
  const cars = useMemo(() => catalogue(parts.map((p) => ({ fits: p.fits.filter((f) => !vehicleType || !f.vehicleType || f.vehicleType === vehicleType) }))), [parts, vehicleType]);
  const makes = useMemo(() => [...new Set(cars.map((c) => c.make))].sort(), [cars]);
  const models = useMemo(() => [...new Set(cars.filter((c) => !make || c.make === make).map((c) => c.model))].sort(), [cars, make]);
  const years = useMemo(() => [...new Set(cars.filter((c) => (!make || c.make === make) && (!model || c.model === model)).flatMap((c) => c.years))].sort((a, b) => b - a), [cars, make, model]);
  const categories = useMemo(() => PART_CATEGORIES.filter((c) => parts.some((p) => p.category === c)), [parts]);

  const visible = useMemo(() => {
    const list = parts.filter((p) =>
      fitsCar(p, { vehicleType, make, model, year }) && (!cats.length || cats.includes(p.category)));
    if (sort === "asc") return [...list].sort((a, b) => a.price - b.price);
    if (sort === "desc") return [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [parts, vehicleType, make, model, year, cats, sort]);

  const toggleCat = (c: string) => setCats((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));
  const shop = visible.filter((p) => p.source === "shop");
  const china = visible.filter((p) => p.source === "china");
  const vehicle = [vehicleType, make, model, year].filter(Boolean).join(" · ");

  const group = (list: Part[]) =>
    list.length ? categories.map((c) => {
      const items = list.filter((p) => p.category === c);
      return items.length ? (
        <div key={c}>
          <h3>{c}</h3>
          <div className="parts">{items.map((p) => <PartCard key={p._id} part={p} />)}</div>
        </div>
      ) : null;
    }) : <p className="empty">{loading ? "Loading parts..." : "No parts match your filters."}</p>;

  return (
    <main className="container">
      <p className="crumb">Home / Shop</p>
      <div className="shop-head">
        <div>
          <h1>Spare parts</h1>
          <p className="muted" style={{ margin: 0, fontSize: 17 }}>
            {vehicle ? <>Showing parts for <b style={{ color: "var(--ink)" }}>{vehicle}</b>, plus parts that fit every car</> : "Showing all parts"}
          </p>
        </div>
        <label className="field" style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>Sort by
          <select value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
            <option value="relevance">Relevance</option>
            <option value="asc">Price: low to high</option>
            <option value="desc">Price: high to low</option>
          </select>
        </label>
      </div>
      <div className="tabs">
        <a href="#shop" className="btn btn-primary">Available in shop</a>
        <a href="#china" className="btn btn-light">Available in China</a>
      </div>
      <div className="shop-layout">
        <aside className="filters">
          <h2>Filters</h2>
          <label className="field">Vehicle type
            <select value={vehicleType} onChange={(e) => { setVehicleType(e.target.value); setMake(""); setModel(""); setYear(""); }}>
              <option value="">All types</option>{VEHICLE_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>
          <label className="field">Make
            <select value={make} onChange={(e) => { setMake(e.target.value); setModel(""); setYear(""); }}>
              <option value="">All makes</option>{makes.map((m) => <option key={m}>{m}</option>)}
            </select>
          </label>
          <div className="pair">
            <label className="field">Model
              <select value={model} onChange={(e) => { setModel(e.target.value); setYear(""); }}>
                <option value="">All</option>{models.map((m) => <option key={m}>{m}</option>)}
              </select>
            </label>
            <label className="field">Year
              <select value={year} onChange={(e) => setYear(e.target.value)}>
                <option value="">All</option>{years.map((y) => <option key={y}>{y}</option>)}
              </select>
            </label>
          </div>
          <div>
            <b style={{ fontSize: 15 }}>Category</b>
            {categories.map((c) => (
              <label className="check" key={c}>
                <input type="checkbox" checked={cats.includes(c)} onChange={() => toggleCat(c)} /> {c}
              </label>
            ))}
          </div>
        </aside>
        <div className="shop-main">
          <section id="shop">
            <div><h2>Available in shop</h2><p className="muted" style={{ margin: 0, maxWidth: 560 }}>Ready now. Add to your cart and pick up or get it delivered.</p></div>
            {group(shop)}
          </section>
          <section id="china">
            <div><h2>Available in China</h2><p className="muted" style={{ margin: 0, maxWidth: 560 }}>Not in stock here. We send you a quote first, you pay a deposit, then you track your order until it arrives. Part not listed? <Link to="/china" style={{ color: "var(--accent)", fontWeight: 700 }}>Request it from China</Link>.</p></div>
            {group(china)}
          </section>
        </div>
      </div>
    </main>
  );
}
