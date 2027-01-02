import { useEffect, useState } from "react";
import { AdminCtx } from "../../components/AdminGate";
import { api } from "../../api";
import { onLoadError } from "../../loadError";

interface Row { _id: string; businessName: string; phone?: string; status: string }

/** View only: shop staff can look sellers up and call them. Approving and suspending stay with the owner. */
export default function ShopSellers({ admin }: { admin: AdminCtx }) {
  const [rows, setRows] = useState<Row[]>();

  useEffect(() => {
    api<Row[]>("/shop/sellers", { headers: admin.headers }).then(setRows).catch((e) => onLoadError(e, admin.signOut));
  }, [admin]);

  return (
    <div className="qwrap">
      <table className="qtable">
        <thead><tr><th>Shop name</th><th>Phone</th><th>Status</th></tr></thead>
        <tbody>
          {!rows?.length && <tr><td colSpan={3} className="empty">{rows ? "No sellers yet." : "Loading..."}</td></tr>}
          {rows?.map((s) => (
            <tr key={s._id}>
              <td><b>{s.businessName}</b></td>
              <td>{s.phone ? <a href={`tel:${s.phone}`}>{s.phone}</a> : "Not given"}</td>
              <td>{s.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
