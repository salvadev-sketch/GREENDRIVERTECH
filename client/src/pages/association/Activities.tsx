import { activities } from "../../data/association";

export default function Activities() {
  return (
    <>
      <h1>What we do</h1>
      <ol className="assoc-grid assoc-list">
        {activities.map((x) => (
          <li key={x.title} className="assoc-card"><h2>{x.title}</h2><p>{x.text}</p></li>
        ))}
      </ol>
    </>
  );
}
