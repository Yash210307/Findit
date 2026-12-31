import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ChevronLeft, Package } from "lucide-react";

import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";

const statusColor = {
  open: "text-green-400",
  claimed: "text-orange-400",
  rejected: "text-red-400",
};

const formatDate = (date) =>
  date
    ? new Date(date + "T00:00:00").toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Unavailable";

function ItemDetails() {
  const { id } = useParams();
  const { user } = useAuth();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [claimMessage, setClaimMessage] = useState("");
  const [claimLoading, setClaimLoading] = useState(false);
  const [claimError, setClaimError] = useState("");
  const [claimSuccess, setClaimSuccess] = useState("");
  const [hasClaim, setHasClaim] = useState(false);

  useEffect(() => {
    const fetchItem = async () => {
      setLoading(true);
      setError("");

      const { data, error } = await supabase
        .from("items")
        .select("*")
        .eq("id", id)
        .single();

      if (error) {
        setError("Item not found or unavailable.");
        setItem(null);
      } else {
        setItem(data);
      }

      setLoading(false);
    };

    fetchItem();
  }, [id]);

  useEffect(() => {
    const checkClaim = async () => {
      if (!user || !item || item.user_id === user.id) {
        setHasClaim(false);
        return;
      }

      const { data, error } = await supabase
        .from("claims")
        .select("id")
        .eq("item_id", item.id)
        .eq("claimant_id", user.id)
        .limit(1);

      if (!error) setHasClaim((data || []).length > 0);
    };

    checkClaim();
  }, [user, item]);

  const handleClaim = async (e) => {
    e.preventDefault();

    setClaimError("");
    setClaimSuccess("");

    if (!user) {
      setClaimError("Please login first.");
      return;
    }

    if (!item || item.user_id === user.id) {
      setClaimError("You cannot claim your own item.");
      return;
    }

    if (item.type !== "Found" || item.status !== "open") {
      setClaimError("This item is unavailable for claiming.");
      return;
    }

    if (!claimMessage.trim() || hasClaim) {
      setClaimError(
        hasClaim
          ? "You have already submitted a claim."
          : "Please enter a claim message."
      );
      return;
    }

    setClaimLoading(true);

    try {
      const { error } = await supabase.from("claims").insert({
        item_id: item.id,
        claimant_id: user.id,
        message: claimMessage.trim(),
        status: "pending",
      });

      if (error) throw error;

      setHasClaim(true);
      setClaimMessage("");
      setClaimSuccess("Your claim has been submitted successfully.");
    } catch (err) {
      setClaimError(err.message || "Unable to submit claim.");
    } finally {
      setClaimLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center text-muted">
        Loading item details...
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
        <Package size={44} strokeWidth={1.5} className="text-muted" />
        <h2 className="mt-4 text-3xl">Item not found</h2>
        <p className="mt-2 text-muted">{error}</p>
        <Link to="/explore" className="btn btn-primary mt-6">
          Back to Explore
        </Link>
      </div>
    );
  }

  const isOwner = user?.id === item.user_id;
  const isFound = item.type === "Found";
  const isOpen = item.status === "open";
  const image = item.image_url || item.image;
  const status = (item.status || "open").toLowerCase();

  const details = [
    ["Location", item.location || "Not specified"],
    [`Date ${(item.type || "reported").toLowerCase()}`, formatDate(item.event_date || item.date)],
    [
      "Reported on",
      item.created_at
        ? new Date(item.created_at).toLocaleDateString("en-IN")
        : "Unavailable",
    ],
    ["Reporter", isOwner ? "You" : "FindIt community member"],
  ];

  return (
    <main className="min-h-screen px-5 py-8 md:py-12">
      <div className="mx-auto max-w-6xl">
        <Link to="/explore" className="inline-flex items-center gap-1 text-sm text-link hover:underline">
          <ChevronLeft size={16} />
          Explore
        </Link>

        <div className="mt-6 grid items-start gap-10 lg:grid-cols-2">
          <div className="card lg:sticky lg:top-20">
            {image ? (
              <img src={image} alt={item.title} className="aspect-square w-full object-contain" />
            ) : (
              <div className="flex aspect-square items-center justify-center text-muted">
                <Package size={50} strokeWidth={1.5} />
              </div>
            )}
          </div>

          <div>
            <p className="text-sm font-semibold">
              <span className={`capitalize ${statusColor[status] || "text-muted"}`}>
                {status}
              </span>
              <span className="ml-3 font-normal text-muted">
                {item.type} · {item.category || "Uncategorized"}
              </span>
            </p>

            <h1 className="mt-2 text-4xl md:text-5xl">{item.title}</h1>

            <p className="mt-5 text-lg text-muted">
              {item.description || "No description available."}
            </p>

            <dl className="mt-8 divide-y divide-line border-y border-line">
              {details.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-6 py-3.5 text-sm">
                  <dt className="text-muted">{label}</dt>
                  <dd className="text-right">{value}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-8">
              {isOwner ? (
                <p className="text-sm text-muted">This is your reported item.</p>
              ) : claimSuccess || hasClaim ? (
                <div className="card p-5 text-sm">
                  <p role="status" className="text-green-400">
                    {claimSuccess || "You have already submitted a claim."}
                  </p>
                  <Link to="/my-claims" className="mt-2 inline-block text-link hover:underline">
                    View my claims
                  </Link>
                </div>
              ) : isFound && isOpen && user ? (
                <form onSubmit={handleClaim} className="space-y-3">
                  <h2 className="text-2xl">Is this yours?</h2>
                  <p className="text-sm text-muted">
                    Describe details only the owner would know. Your claim will
                    be reviewed.
                  </p>
                  <textarea
                    value={claimMessage}
                    onChange={(e) => setClaimMessage(e.target.value)}
                    placeholder="Identifying details"
                    aria-label="Claim message"
                    rows={4}
                    maxLength={1000}
                    required
                    className="field resize-none"
                  />
                  <p className="text-right text-xs text-muted">{claimMessage.length}/1000</p>
                  {claimError && <p role="alert" className="text-sm text-red-400">{claimError}</p>}
                  <button type="submit" disabled={claimLoading} className="btn btn-primary w-full py-3">
                    {claimLoading ? "Submitting..." : "Submit claim"}
                  </button>
                </form>
              ) : isFound && isOpen ? (
                <Link
                  to="/login"
                  state={{ from: { pathname: `/item/${item.id}` } }}
                  className="btn btn-primary w-full py-3"
                >
                  Sign in to claim this item
                </Link>
              ) : isFound ? (
                <p className="text-sm text-muted">
                  This item is currently unavailable for new claims.
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default ItemDetails;