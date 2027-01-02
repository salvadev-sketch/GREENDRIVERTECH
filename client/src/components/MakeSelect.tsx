import { useState } from "react";
import { CAR_MAKES } from "../../../shared/makes";

const NOT_LISTED = "__not_listed";

/** Make drop-down. "Not listed" opens a text box so any other brand can be added. */
export default function MakeSelect({ value, onChange }: { value: string; onChange: (make: string) => void }) {
  const [typing, setTyping] = useState(false);
  const custom = typing || (value !== "" && !CAR_MAKES.includes(value));
  // "kia" typed by hand becomes "Kia", so the shop does not show the same make twice.
  const tidy = () => onChange(CAR_MAKES.find((m) => m.toLowerCase() === value.trim().toLowerCase()) ?? value.trim());
  return (
    <>
      <select value={custom ? NOT_LISTED : value} onChange={(e) => {
        const add = e.target.value === NOT_LISTED;
        setTyping(add);
        onChange(add ? "" : e.target.value);
      }}>
        <option value="">Select</option>
        {CAR_MAKES.map((m) => <option key={m}>{m}</option>)}
        <option value={NOT_LISTED}>Not listed: add brand</option>
      </select>
      {custom && <input aria-label="Brand name" placeholder="Type the brand" maxLength={50} value={value} onChange={(e) => onChange(e.target.value)} onBlur={tidy} />}
    </>
  );
}
