import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Package, Search, ChevronLeft, ChevronRight } from "lucide-react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";

const itemsPerPage = 6;
const DAY = 24 * 60 * 60 * 1000;
const gridClass = "grid gap-5 sm:grid-cols-2 lg:grid-cols-3";
const selectClass = "field w-auto flex-1 py-2 text-sm sm:flex-none";
const statusColor = {
  open: "text-green-400",
  claimed: "text-orange-400",
  returned: "text-link",
};

const daysLeft = (item) => (new Date(item.expires_at) - Date.now()) / DAY;

const statusOf = (item) => {
  const status = (item.status || "open").toLowerCase();
  return status === "open" && daysLeft(item) <= 0 ? "archived" : status;
};

function MyReports() {
  const { user } = useAuth();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [currentPage, setCurrentPage] = useState(1);

  const fetchItems = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from("items")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching reports:", error.message);
      alert("Unable to load reports.");
    } else {
      setItems(data || []);
    }

    setLoading(false);
  };

  useEffect(() => {
    if (user) fetchItems();
    else setLoading(false);
  }, [user]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, typeFilter, statusFilter, sortBy]);

  const handleRenew = async (id) => {
    const { data, error } = await supabase
      .from("items")
      .update({ expires_at: new Date(Date.now() + 90 * DAY).toISOString() })
      .eq("id", id)
      .eq("user_id", user.id)
      .select()
      .single();

    if (error) {
      alert("Unable to renew: " + error.message);
      return;
    }

    setItems((prev) => prev.map((item) => (item.id === id ? data : item)));
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this report?")) return;

    const { error } = await supabase
      .from("items")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) {
      alert("Unable to delete report: " + error.message);
      return;
    }

    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const sortedItems = items
    .filter(
      (item) =>
        (item.title || "").toLowerCase().includes(search.toLowerCase()) &&
        (typeFilter === "All" || item.type === typeFilter) &&
        (statusFilter === "All" || statusOf(item) === statusFilter)
    )
    .sort((a, b) => {
      if (sortBy === "oldest") return new Date(a.created_at) - new Date(b.created_at);
      if (sortBy === "title-asc") return (a.title || "").localeCompare(b.title || "");
      if (sortBy === "title-desc") return (b.title || "").localeCompare(a.title || "");
      return new Date(b.created_at) - new Date(a.created_at);
    });

  const totalPages = Math.ceil(sortedItems.length / itemsPerPage);
  const page = Math.min(currentPage, totalPages || 1);
  const currentItems = sortedItems.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  const handleExport = () => {
    const escapeCSV = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;
    const rows = [
      ["Title", "Type", "Category", "Description", "Location", "Date", "Status"],
      ...sortedItems.map((item) => [
        item.title,
        item.type,
        item.category,
        item.description,
        item.location,
        item.event_date,
        statusOf(item),
      ]),
    ];
    const csv = rows.map((row) => row.map(escapeCSV).join(",")).join("\n");
    const url = URL.createObjectURL(
      new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" })
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "findit-my-reports.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const clearFilters = () => {
    setSearch("");
    setTypeFilter("All");
    setStatusFilter("All");
    setSortBy("newest");
  };

  return (
    <div className="min-h-screen px-5 py-16">
      <div className="mx-auto max-w-6xl">
        <header className="text-center">
          <h1 className="text-5xl">My reports</h1>
          <p className="mt-4 text-lg text-muted">
            Open listings are archived after 90 days unless renewed.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link to="/report" className="btn btn-primary">New report</Link>
            <button onClick={handleExport} disabled={loading || sortedItems.length === 0} className="btn btn-secondary">
              Export CSV
            </button>
          </div>
        </header>

        <div className="relative mx-auto mt-10 max-w-2xl">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reports"
            aria-label="Search reports"
            className="field rounded-full pl-11"
          />
        </div>

        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <select aria-label="Type" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className={selectClass}>
            <option value="All">All types</option>
            <option value="Lost">Lost</option>
            <option value="Found">Found</option>
          </select>
          <select aria-label="Status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={selectClass}>
            <option value="All">All statuses</option>
            <option value="open">Open</option>
            <option value="claimed">Claimed</option>
            <option value="resolved">Resolved</option>
            <option value="returned">Returned</option>
            <option value="archived">Archived</option>
          </select>
          <select aria-label="Sort by" value={sortBy} onChange={(e) => setSortBy(e.target.value)} className={selectClass}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="title-asc">Title: A–Z</option>
            <option value="title-desc">Title: Z–A</option>
          </select>
        </div>

        <div className="mb-5 mt-10 flex justify-between text-sm text-muted">
          <p>{sortedItems.length} of {items.length} reports</p>
          <button onClick={clearFilters} className="text-link hover:underline">Clear filters</button>
        </div>

        {loading ? (
          <div className={gridClass}>
            {[1, 2, 3].map((n) => <div key={n} className="card h-96 animate-pulse" />)}
          </div>
        ) : currentItems.length === 0 ? (
          <div className="card px-6 py-20 text-center">
            <Package size={40} strokeWidth={1.5} className="mx-auto text-muted" />
            <h2 className="mt-4 text-2xl">No reports found</h2>
          </div>
        ) : (
          <div className={gridClass}>
            {currentItems.map((item) => {
              const status = statusOf(item);
              const expiring = status === "open" && daysLeft(item) <= 7;

              return (
                <article key={item.id} className="card flex flex-col">
                  {item.image_url ? (
                    <img src={item.image_url} alt={item.title} className="aspect-[4/3] w-full object-cover" />
                  ) : (
                    <div className="flex aspect-[4/3] items-center justify-center bg-white/5">
                      <Package size={40} strokeWidth={1.5} className="text-muted" />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-5">
                    <p className="text-xs font-semibold">
                      <span className={`capitalize ${statusColor[status] || "text-muted"}`}>{status}</span>
                      <span className="ml-2 font-normal text-muted">{item.type} · {item.category}</span>
                    </p>
                    <h3 className="mt-1.5 truncate text-xl">{item.title}</h3>
                    <p className="mt-2 line-clamp-2 text-sm text-muted">{item.description}</p>
                    {expiring && (
                      <p className="mt-2 text-xs text-orange-400">
                        Archives in {Math.ceil(daysLeft(item))} day(s)
                      </p>
                    )}
                    <div className="mt-auto flex gap-5 pt-5 text-sm">
                      <Link to={`/item/${item.id}`} className="text-link hover:underline">View</Link>
                      <Link to={`/edit/${item.id}`} className="text-link hover:underline">Edit</Link>
                      {(status === "archived" || expiring) && (
                        <button onClick={() => handleRenew(item.id)} className="text-link hover:underline">
                          Renew
                        </button>
                      )}
                      <button onClick={() => handleDelete(item.id)} className="ml-auto text-red-400 hover:underline">
                        Delete
                      </button>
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
    </div>
  );
}

export default MyReports;