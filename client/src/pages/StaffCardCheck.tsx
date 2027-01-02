import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { api, ApiError } from "../api";
import { ROLE_LABEL, type PublicCard } from "../../../shared/staff";

/** What opens when someone scans a staff card. */
export default function StaffCardCheck() {
  const { cardNo = "" } = useParams();
  const [card, setCard] = useState<PublicCard | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setCard(null); setError("");
    api<PublicCard>(`/card/${encodeURIComponent(cardNo)}`).then(setCard)
      .catch((e) => setError(e instanceof ApiError && e.status === 404 ? "This card was not found." : "Could not check the card. Try again."));
  }, [cardNo]);

  return (
    <main className="container" style={{ maxWidth: 480, paddingTop: 32, paddingBottom: 96 }}>
      <h1>Staff card</h1>
      {error && <p className="msg-err" role="alert">{error}</p>}
      {!error && !card && <p className="empty">Checking...</p>}
      {card && (
        <div className="card-gray">
          <b style={{ fontSize: 22 }}>{card.fullName}</b>
          <span className="muted">{ROLE_LABEL[card.role]} · Green Drive Tech</span>
          <span className={card.active ? "msg-ok" : "msg-err"}>{card.active ? "Active" : "Not active"}</span>
        </div>
      )}
    </main>
  );
}
