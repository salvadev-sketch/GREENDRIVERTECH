import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ROLE_LABEL, type StaffMember } from "../../../shared/staff";
import "../staffCard.css";

/** The printable card, the size of a bank card. The QR code opens the public check page for this card. */
export default function StaffCard({ staff, onClose }: { staff: StaffMember; onClose: () => void }) {
  const [qr, setQr] = useState("");
  useEffect(() => {
    const url = `${window.location.origin}/card/${staff.cardNo}`;
    import("qrcode").then((q) => q.toDataURL(url, { margin: 1, width: 300 })).then(setQr).catch(() => setQr(""));
  }, [staff.cardNo]);

  return createPortal(
    <div className="card-overlay" role="dialog" aria-modal="true" aria-label={`Staff card for ${staff.fullName}`}>
      <div className="staff-card">
        <div>
          <p className="staff-card-org">Green Drive Tech</p>
          <p className="staff-card-name">{staff.fullName}</p>
          <p>{ROLE_LABEL[staff.role]}</p>
          <p>{staff.phone}</p>
          <p className="staff-card-no">Card {staff.cardNo}</p>
        </div>
        {qr ? <img src={qr} alt="QR code to check this card" /> : <span>Loading...</span>}
      </div>
      <div className="staff-card-actions">
        <button type="button" className="btn btn-primary" disabled={!qr} onClick={() => window.print()}>Print card</button>
        <button type="button" className="btn btn-light" onClick={onClose}>Close</button>
      </div>
    </div>,
    document.body,
  );
}
