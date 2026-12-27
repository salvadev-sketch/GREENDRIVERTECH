import { Link } from "react-router-dom";
import { association as a, membersStatement } from "../../data/association";

export default function AssociationHome() {
  return (
    <>
      <h1>Who we are</h1>
      <p className="lead">{a.tagline}</p>
      <p>
        {a.name} was founded on {a.founded} by {a.founders} founding members. {a.focus} Electric motorbikes are not part of our work. {membersStatement}
      </p>
      <div className="assoc-grid">
        <section className="assoc-card"><h2>Vision</h2><p className="placeholder">{a.vision}</p></section>
        <section className="assoc-card"><h2>Mission</h2><p className="placeholder">{a.mission}</p></section>
      </div>
      <p className="assoc-links">
        <Link className="btn btn-primary" to="/association/activities">See what we do</Link>{" "}
        <Link className="btn btn-light" to="/association/join">Join the association</Link>
      </p>
    </>
  );
}
