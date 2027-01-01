import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Package, Search, ChevronLeft, ChevronRight } from "lucide-react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";
import ContactButton from "../components/ContactButton";

const claimsPerPage = 6;
const statusColor = {
  pending: "text-orange-400",
  approved: "text-green-400",
  rejected: "text-red-400",
  returned: "text-link",
};

const statusOf = (claim) => {
  const claimStatus = (claim.status || "pending").toLowerCase();
  const returned = claim.item?.status?.toLowerCase() === "returned";
  return returned && claimStatus === "approved" ? "returned" : claimStatus;
};

function ManageClaims() {
  const { user } = useAuth();

  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [currentPage, setCurrentPage] = useState(1);

  const fetchIncomingClaims = async () => {
    if (!user) {
      setClaims([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const { data: items, error: itemsError } = await supabase
        .from("items")
        .select("id, title, type, category, location, image_url, status")
        .eq("user_id", user.id);

      if (itemsError) throw itemsError;

      const itemIds = (items || []).map((item) => item.id);

      if (itemIds.length === 0) {
        setClaims([]);
        return;
      }

      const { data, error: claimsError } = await supabase
        .from("claims")
        .select("*")
        .in("item_id", itemIds)
        .order("created_at", { ascending: false });

      if (claimsError) throw claimsError;

      setClaims(
        (data || []).map((claim) => ({
          ...claim,
          item: items.find((item) => item.id === claim.item_id),
        }))
      );
    } catch (err) {
      console.error("Incoming claims error:", err);
      setError(err.message || "Unable to load incoming claims.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIncomingClaims();
  }, [user]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, sortBy]);

  const updateClaimStatus = async (claimId, newStatus) => {
    const question =
      newStatus === "approved"
        ? "Approve this claim? You and the claimant will see each other's email."
        : "Are you sure you want to reject this claim?";
    if (!window.confirm(question)) return;

    setUpdatingId(claimId);
    setError("");
    setSuccess("");

    try {
      const { data, error } = await supabase
        .from("claims")
        .update({ status: newStatus })
        .eq("id", claimId)
        .select()
        .single();

      if (error) throw error;

      setClaims((current) =>
        current.map((claim) => (claim.id === claimId ? { ...claim, ...data } : claim))
      );
      setSuccess(`Claim ${newStatus} successfully!`);
    } catch (err) {
      setError(err.message || "Unable to update claim.");
    } finally {
      setUpdatingId(null);
    }
  };

  const markAsReturned = async (claim) => {
    if (!window.confirm("Confirm that this item has been returned?")) return;

    setUpdatingId(claim.id);
    setError("");
    setSuccess("");

    try {
      const { error } = await supabase
        .from("items")
        .update({ status: "returned" })
        .eq("id", claim.item_id)
        .eq("user_id", user.id)
        .select("id")
        .single();

      if (error) throw error;

      setClaims((current) =>
        current.map((c) =>
          c.item_id === claim.item_id
            ? { ...c, item: { ...c.item, status: "returned" } }
            : c
        )
      );
      setSuccess("Item marked as returned!");
    } catch (err) {
      console.error("Return update error:", err);
      setError(err.message || "Unable to mark item as returned.");
    } finally {
      setUpdatingId(null);
    }
  };

  const sortedClaims = claims
    .filter((claim) => {
      const text = search.toLowerCase();
      const matches = [claim.item?.title, claim.item?.category, claim.item?.location, claim.message]
        .some((value) => (value || "").toLowerCase().includes(text));
      return matches && (statusFilter === "All" || statusOf(claim) === statusFilter);
    })
    .sort((a, b) => {
      if (sortBy === "oldest") return new Date(a.created_at) - new Date(b.created_at);
      if (sortBy === "title-asc") return (a.item?.title || "").localeCompare(b.item?.title || "");
      return new Date(b.created_at) - new Date(a.created_at);
    });

  const totalPages = Math.ceil(sortedClaims.length / claimsPerPage);
  const page = Math.min(currentPage, totalPages || 1);
  const currentClaims = sortedClaims.slice((page - 1) * claimsPerPage, page * claimsPerPage);

  return (
    <section className="min-h-screen px-5 py-16">
      <div className="mx-auto max-w-5xl">
        <header className="text-center">
          <h1 className="text-5xl">Incoming claims</h1>
          <p className="mt-4 text-lg text-muted">
            {claims.filter((c) => statusOf(c) === "pending").length} waiting for your review.
          </p>
        </header>

        <div className="relative mx-auto mt-10 max-w-2xl">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search claims"
            aria-label="Search claims"
            className="field rounded-full pl-11"
          />
        </div>

        <div className="my-4 flex flex-wrap items-center justify-center gap-3">
          <select aria-label="Status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="field w-auto py-2 text-sm">
            <option value="All">All statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="returned">Returned</option>
          </select>
          <select aria-label="Sort by" value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="field w-auto py-2 text-sm">
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="title-asc">Title: A–Z</option>
          </select>
          <button onClick={fetchIncomingClaims} disabled={loading} className="text-sm text-link hover:underline">
            Refresh
          </button>
        </div>

        {error && <p role="alert" className="mb-4 text-center text-sm text-red-400">{error}</p>}
        {success && <p role="status" className="mb-4 text-center text-sm text-green-400">{success}</p>}

        {loading ? (
          <div className="card h-64 animate-pulse" />
        ) : currentClaims.length === 0 ? (
          <div className="card px-6 py-20 text-center">
            <Package size={40} strokeWidth={1.5} className="mx-auto text-muted" />
            <h2 className="mt-4 text-2xl">
              {claims.length === 0 ? "No incoming claims" : "No matching claims"}
            </h2>
            <Link to="/my-reports" className="btn btn-primary mt-6">View my reports</Link>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {currentClaims.map((claim) => {
              const item = claim.item;
              const status = statusOf(claim);
              const busy = updatingId === claim.id;

              return (
                <article key={claim.id} className="card flex flex-col">
                  {item?.image_url ? (
                    <img src={item.image_url} alt={item.title} className="aspect-[4/3] w-full object-cover" />
                  ) : (
                    <div className="flex aspect-[4/3] items-center justify-center bg-white/5">
                      <Package size={40} strokeWidth={1.5} className="text-muted" />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-5">
                    <p className={`text-xs font-semibold capitalize ${statusColor[status] || "text-muted"}`}>
                      {status}
                    </p>
                    <h3 className="mt-1.5 text-xl">{item?.title || "Unknown item"}</h3>
                    <p className="mt-1 text-xs text-muted">
                      {item?.category} · {item?.location}
                    </p>
                    <p className="mt-3 break-words text-sm">{claim.message || "No message provided."}</p>
                    <p className="mt-3 text-xs text-muted">
                      Submitted {new Date(claim.created_at).toLocaleDateString()}
                    </p>

                    <div className="mt-auto pt-5">
                      <ContactButton claim={claim} subject={item?.title} label="Email the owner" />
                      {status === "pending" && item?.status?.toLowerCase() !== "returned" && (
                        <div className="flex gap-3">
                          <button onClick={() => updateClaimStatus(claim.id, "approved")} disabled={busy} className="btn btn-primary flex-1">
                            Approve
                          </button>
                          <button onClick={() => updateClaimStatus(claim.id, "rejected")} disabled={busy} className="btn flex-1 bg-white/10 text-red-400">
                            Reject
                          </button>
                        </div>
                      )}
                      {status === "approved" && (
                        <button onClick={() => markAsReturned(claim)} disabled={busy} className="btn btn-primary w-full">
                          {busy ? "Updating..." : "Mark as returned"}
                        </button>
                      )}
                      {item && (
                        <Link to={`/item/${item.id}`} className="mt-3 inline-block text-sm text-link hover:underline">
                          View item
                        </Link>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {!loading && totalPages > 1 && (
          <div className="mt-12 flex items-center justify-center gap-6">
            <button onClick={() => setCurrentPage(page - 1)} disabled={page === 1} aria-label="Previous page" className="rounded-full bg-surface p-3">
              <ChevronLeft size={18} />
            </button>
            <span className="text-sm text-muted">Page {page} of {totalPages}</span>
            <button onClick={() => setCurrentPage(page + 1)} disabled={page === totalPages} aria-label="Next page" className="rounded-full bg-surface p-3">
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

export default ManageClaims;