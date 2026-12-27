import { Link } from "react-router-dom";
import HeroSlider from "../components/HeroSlider";

const parts = [
  { title: "Association", text: "Advice, technical guidance and research on BEV and HEV vehicles.", to: "/association", cta: "Visit the association" },
  { title: "Spare parts market", text: "Spare parts from many sellers, matched to your car.", to: "/market", cta: "Open the market" },
  { title: "Garage", text: "Book a service for your BEV or HEV and follow your Car ID.", to: "/garage", cta: "Book a service" },
];

export default function Landing() {
  return (
    <main>
      <section className="container">
        <HeroSlider>
          <p className="eyebrow light">Green Drive Tech</p>
          <h1>BEV &amp; HEV Specialists</h1>
        </HeroSlider>
      </section>
      <section className="container section choices" aria-labelledby="choose">
        <div className="title"><h2 id="choose">Where would you like to go?</h2><div /></div>
        <div className="grid3">
          {parts.map((p) => (
            <div className="choice" key={p.title}>
              <h3>{p.title}</h3>
              <p>{p.text}</p>
              <Link to={p.to} className="btn btn-primary">{p.cta}</Link>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
