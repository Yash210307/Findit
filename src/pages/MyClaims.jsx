import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Package, Search, ChevronLeft, ChevronRight } from "lucide-react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";
import ContactButton from "../components/ContactButton";

const claimsPerPage = 6;
const gridClass = "grid gap-5 sm:grid-cols-2 lg:grid-cols-3";
const statusColor = {
  pending: "text-orange-400",
  approved: "text-green-400",
  rejected: "text-red-400",
};

function MyClaims() {
  const { user } = useAuth();

  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [currentPage, setCurrentPage] = useState(1);

  const fetchMyClaims = async () => {
    if (!user) {
      setClaims([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("claims")
      .select(`
        id, item_id, claimant_id, message, status, created_at,
        items ( id, title, type, category, location, image_url, status )
      `)
      .eq("claimant_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("My claims error:", error);
      setError(error.message);
      setClaims([]);
    } else {
      setClaims(data || []);
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchMyClaims();
  }, [user]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, status, sortBy]);

  const statusOf = (claim) => (claim.status || "pending").toLowerCase();

  const sortedClaims = claims
    .filter((claim) => {
      const text = search.toLowerCase();
      const matches = [claim.items?.title, claim.items?.category, claim.items?.location, claim.message]
        .some((value) => (value || "").toLowerCase().includes(text));
      return matches && (status === "All" || statusOf(claim) === status);
    })
    .sort((a, b) => {
      if (sortBy === "oldest") return new Date(a.created_at) - new Date(b.created_at);
      if (sortBy === "title-asc") return (a.items?.title || "").localeCompare(b.items?.title || "");
      return new Date(b.created_at) - new Date(a.created_at);
    });

  const totalPages = Math.ceil(sortedClaims.length / claimsPerPage);
  const currentClaims = sortedClaims.slice(
    (currentPage - 1) * claimsPerPage,
    currentPage * claimsPerPage
  );

  const clearFilters = () => {
    setSearch("");
    setStatus("All");
    setSortBy("newest");
  };

  return (
    <section className="min-h-screen px-5 py-16">
      <div className="mx-auto max-w-6xl">
        <header className="text-center">
          <h1 className="text-5xl">My claims</h1>
          <p className="mt-4 text-lg text-muted">Track the items you've asked to claim.</p>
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

        <div className="mx-auto mt-4 grid max-w-2xl grid-cols-4 rounded-full bg-surface p-1">
          {["All", "pending", "approved", "rejected"].map((option) => (
            <button
              key={option}
              onClick={() => setStatus(option)}
              aria-pressed={status === option}
              className={`rounded-full py-1.5 text-xs capitalize sm:text-sm ${
                status === option ? "bg-white/15 text-ink" : "text-muted"
              }`}
            >
              {option} {option === "All" ? claims.length : claims.filter((c) => statusOf(c) === option).length}
            </button>
          ))}
        </div>

        <div className="mb-5 mt-8 flex items-center justify-between gap-4 text-sm">
          <select aria-label="Sort by" value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="field w-auto py-2">
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="title-asc">Title: A–Z</option>
          </select>
          <div className="flex gap-5">
            <button onClick={clearFilters} className="text-link hover:underline">Clear filters</button>
            <button onClick={fetchMyClaims} disabled={loading} className="text-link hover:underline">
              Refresh
            </button>
          </div>
        </div>

        {error && <p role="alert" className="mb-5 text-sm text-red-400">{error}</p>}

        {loading ? (
          <div className={gridClass}>
            {[1, 2, 3].map((n) => <div key={n} className="card h-96 animate-pulse" />)}
          </div>
        ) : currentClaims.length === 0 ? (
          <div className="card px-6 py-20 text-center">
            <Package size={40} strokeWidth={1.5} className="mx-auto text-muted" />
            <h2 className="mt-4 text-2xl">
              {claims.length === 0 ? "No claims yet" : "No matching claims"}
            </h2>
            <Link to="/explore" className="btn btn-primary mt-6">Explore items</Link>
          </div>
        ) : (
          <div className={gridClass}>
            {currentClaims.map((claim) => {
              const item = claim.items;

              return (
                <article key={claim.id} className="card flex flex-col">
                  {item?.image_url ? (
                    <img src={item.image_url} alt={item.title || "Claimed item"} className="aspect-[4/3] w-full object-cover" />
                  ) : (
                    <div className="flex aspect-[4/3] items-center justify-center bg-white/5">
                      <Package size={40} strokeWidth={1.5} className="text-muted" />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-5">
                    <p className={`text-xs font-semibold capitalize ${statusColor[statusOf(claim)] || "text-muted"}`}>
                      {statusOf(claim)}
                    </p>
                    <h3 className="mt-1.5 text-xl">{item?.title || "Item unavailable"}</h3>
                    <p className="mt-1 text-xs text-muted">
                      {item?.category || "Category unavailable"} · {item?.location || "Location unavailable"}
                    </p>
                    <p className="mt-3 break-words text-sm text-muted">
                      {claim.message || "No message provided."}
                    </p>
                    <p className="mt-3 text-xs text-muted">
                      Submitted {claim.created_at ? new Date(claim.created_at).toLocaleDateString() : "date unavailable"}
                    </p>
                    <div className="mt-auto pt-5">
                      <ContactButton claim={claim} subject={item?.title} label="Email the finder" />
                      <Link to={`/item/${claim.item_id}`} className="text-sm text-link hover:underline">
                        View item
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {!loading && totalPages > 1 && (
          <div className="mt-12 flex items-center justify-center gap-6">
            <button onClick={() => setCurrentPage(currentPage - 1)} disabled={currentPage === 1} aria-label="Previous page" className="rounded-full bg-surface p-3">
              <ChevronLeft size={18} />
            </button>
            <span className="text-sm text-muted">Page {currentPage} of {totalPages}</span>
            <button onClick={() => setCurrentPage(currentPage + 1)} disabled={currentPage === totalPages} aria-label="Next page" className="rounded-full bg-surface p-3">
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

export default MyClaims;