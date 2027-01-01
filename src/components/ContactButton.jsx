import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";

function ContactButton({ claim, subject }) {
  const { user } = useAuth();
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

  const isLost = (claim.items || claim.item)?.type === "Lost";
  const sentByMe = claim.claimant_id === user?.id;
  const label = sentByMe !== isLost ? "Email the finder" : "Email the owner";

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