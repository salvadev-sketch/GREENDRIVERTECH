import { Link, useParams } from "react-router-dom";
import AdminGate, { type Dashboard } from "../../components/AdminGate";
import { ROLE_LABEL } from "../../../../shared/staff";

const OFFICE = ["chairperson", "vice_chairperson", "secretary", "treasurer", "marketing"] as const;

/** Sign-in and role check for the association roles. Their tools are not built yet. */
export default function OfficeDashboard() {
  const role = OFFICE.find((r) => r === useParams().role);
  if (!role) return <main className="container"><p className="empty">Page not found. <Link to="/dashboard"><b>All dashboards</b></Link></p></main>;
  return (
    <AdminGate key={role} role={role as Dashboard} title={`${ROLE_LABEL[role]} dashboard`}>
      {(admin) => (
        <main className="container" style={{ paddingBottom: 96 }}>
          <h1 style={{ margin: "32px 0 16px", fontSize: 36 }}>{ROLE_LABEL[role]} dashboard</h1>
          <p className="muted">The tools for this role are not built yet.</p>
          <button type="button" className="btn btn-outline" onClick={admin.signOut}>Sign out</button>
        </main>
      )}
    </AdminGate>
  );
}
