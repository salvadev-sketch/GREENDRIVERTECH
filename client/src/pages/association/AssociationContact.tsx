import { association as a } from "../../data/association";
import { site } from "../../siteInfo";

export default function AssociationContact() {
  return (
    <>
      <h1>Contact</h1>
      <div className="assoc-card" style={{ maxWidth: 520 }}>
        <p><b>Address</b><br />{a.address}</p>
        <p><b>Phone and WhatsApp</b><br /><a href={site.whatsappLink} target="_blank" rel="noopener noreferrer">{site.whatsappDisplay}</a></p>
      </div>
    </>
  );
}
