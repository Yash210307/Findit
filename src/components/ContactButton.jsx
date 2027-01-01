import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

function ContactButton({ claim, subject, label }) {
  const [email, setEmail] = useState("");

  useEffect(() => {
    setEmail("");
    if (claim.status !== "approved") return;

    supabase
      .rpc("get_claim_contact", { claim_id: String(claim.id) })
      .then(({ data, error }) => {
        if (error) console.error("Contact error:", error.message);
        else setEmail(data || "");
      });
  }, [claim.id, claim.status]);

  if (!email) return null;

  return (
    <div className="mb-3">
      <a
        href={`mailto:${email}?subject=${encodeURIComponent(`FindIt: ${subject || "your item"}`)}`}
        className="btn btn-secondary w-full"
      >
        {label}
      </a>
      <p className="mt-2 break-all text-center text-xs text-muted">{email}</p>
    </div>
  );
}

export default ContactButton;