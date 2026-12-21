import { leaders } from "../../data/association";

export default function Leadership() {
  return (
    <>
      <h1>Leadership</h1>
      <p className="lead">Elected at our first meeting.</p>
      <ul className="assoc-grid assoc-list">
        {leaders.map((l) => (
          <li key={l.name} className="assoc-card"><h2>{l.name}</h2><p>{l.role}</p></li>
        ))}
      </ul>
    </>
  );
}
