import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import PartImage from "../components/PartImage";
import { fitLabel } from "../../../shared/fit";
import type { Part } from "../../../shared/types";
import { partPrice } from "../format";

const featured = [
  { title: "EV & hybrid batteries", text: "Modules, packs and cooling parts for the cars on our roads." },
  { title: "Brakes & suspension", text: "Everyday wear parts, matched to your make and model." },
  { title: "Order from China", text: "Part not in stock? We quote, order and track it for you." },
];

function SectionTitle({ children }: { children: string }) {
  return <div className="title"><h2>{children}</h2><div /></div>;
}

export default function MarketHome() {
  const [parts, setParts] = useState<Part[]>([]);

  useEffect(() => {
    api<Part[]>("/parts?source=shop").then((p) => setParts(p.slice(0, 4))).catch(() => setParts([]));
  }, []);

  return (
    <main>
      <section className="container">
        <div className="hero hero-bg">
          <div className="hero-text">
            <h1>Hybrid battery modules, tested and ready to fit.</h1>
            <div className="row">
              <Link to="/shop" className="btn btn-primary">Buy now</Link>
              <Link to="/shop"><b>Find more →</b></Link>
            </div>
          </div>
        </div>
        <div className="dots"><span className="on" /><span /><span /></div>
      </section>

      {parts.length > 0 && <section className="container section">
        <SectionTitle>Popular products</SectionTitle>
        <div className="grid4">
          {parts.map((p) => (
            <div className="product" key={p._id}>
              <PartImage part={p} width={400} />
              <b>{p.name}</b>
              <small>Fits {fitLabel(p, 1)} · {p.partNo}</small>
              <div className="foot">
                <b>{partPrice(p)}</b>
                <Link to="/shop" className="btn btn-outline">Buy now</Link>
              </div>
            </div>
          ))}
        </div>
        <div className="more"><Link to="/shop" className="btn btn-outline" style={{ padding: "12px 36px", fontSize: 16 }}>See more</Link></div>
      </section>}

      <section className="container section">
        <SectionTitle>Featured products</SectionTitle>
        <div className="grid3 feat-grid">
          {featured.map((f) => (
            <div className="feature" key={f.title}>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
              <Link to="/shop" className="btn btn-primary">Buy now</Link>
            </div>
          ))}
        </div>
      </section>

      <section className="container section">
        <div className="banner">
          <div style={{ flex: "1 1 400px" }}>
            <h2>Can't find your part?</h2>
            <p>Send the part number or a photo. We order it from China and you track it until it arrives.</p>
            <Link to="/china" className="btn btn-white">Order from China</Link>
          </div>
        </div>
      </section>

    </main>
  );
}
