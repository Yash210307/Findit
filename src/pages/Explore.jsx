import { useEffect, useState } from "react";
import { Search, Package, ChevronLeft, ChevronRight } from "lucide-react";

import { supabase } from "../lib/supabase";
import ItemCard from "../components/ItemCard";

const itemsPerPage = 8;
const categories = ["Electronics", "Accessories", "Bags", "Documents", "Clothing", "Other"];
const gridClass = "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";
const selectClass = "field w-auto flex-1 py-2 text-sm sm:flex-none";

function Explore() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("All");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const fetchItems = async () => {
    setLoading(true);
    setError("");

        const { data, error } = await supabase
      .from("items")
      .select("*")
      .in("status", ["open", "claimed", "resolved"])
      .or(`status.neq.open,expires_at.gt.${new Date().toISOString()}`)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Explore fetch error:", error);
      setError(error.message);
      setItems([]);
    } else {
      setItems(
        (data || []).map((item) => ({
          ...item,
          image: item.image_url,
          date: item.event_date
            ? new Date(item.event_date + "T00:00:00").toLocaleDateString()
            : "Date unavailable",
        }))
      );
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchItems();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, type, category, status, sortBy]);

  const filteredItems = items.filter((item) => {
    const searchText = search.toLowerCase();

    const searchMatch = [item.title, item.description, item.location, item.category]
      .some((value) => (value || "").toLowerCase().includes(searchText));

    const typeMatch = type === "All" || item.type === type;
    const categoryMatch = category === "All" || item.category === category;
    const statusMatch =
      status === "All" || (item.status || "").toLowerCase() === status;

    return searchMatch && typeMatch && categoryMatch && statusMatch;
  });

  const sortedItems = [...filteredItems].sort((a, b) => {
    switch (sortBy) {
      case "oldest":
        return new Date(a.created_at) - new Date(b.created_at);
      case "title-asc":
        return (a.title || "").localeCompare(b.title || "");
      case "title-desc":
        return (b.title || "").localeCompare(a.title || "");
      default:
        return new Date(b.created_at) - new Date(a.created_at);
    }
  });

  const totalPages = Math.ceil(sortedItems.length / itemsPerPage);

  const currentItems = sortedItems.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const clearFilters = () => {
    setSearch("");
    setType("All");
    setCategory("All");
    setStatus("All");
    setSortBy("newest");
  };

  const hasFilters =
    search !== "" ||
    type !== "All" ||
    category !== "All" ||
    status !== "All" ||
    sortBy !== "newest";

  return (
    <section id="explore" className="min-h-screen px-5 py-16 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="text-center">
          <h1 className="text-5xl sm:text-6xl">Explore items</h1>
          <p className="mt-4 text-lg text-muted">
            Browse community reports and help belongings get home.
          </p>
        </header>

        <div className="mx-auto mt-10 max-w-2xl">
          <div className="relative">
            <Search
              size={18}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search items or locations"
              aria-label="Search items"
              className="field rounded-full pl-11"
            />
          </div>

          <div className="mt-4 grid grid-cols-3 rounded-full bg-surface p-1">
            {["All", "Lost", "Found"].map((option) => (
              <button
                key={option}
                onClick={() => setType(option)}
                aria-pressed={type === option}
                className={`rounded-full py-1.5 text-sm transition-colors ${
                  type === option ? "bg-white/15 text-ink" : "text-muted hover:text-ink"
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Category"
            className={selectClass}
          >
            <option value="All">All categories</option>
            {categories.map((name) => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            aria-label="Status"
            className={selectClass}
          >
            <option value="All">All statuses</option>
            <option value="open">Open</option>
            <option value="claimed">Claimed</option>
            <option value="resolved">Resolved</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort by"
            className={selectClass}
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="title-asc">Title: A–Z</option>
            <option value="title-desc">Title: Z–A</option>
          </select>
        </div>

        <div className="mb-5 mt-10 flex items-center justify-between text-sm text-muted">
          <p>
            {!loading && !error && `${sortedItems.length} of ${items.length} reports`}
          </p>
          <div className="flex gap-5">
            {hasFilters && (
              <button onClick={clearFilters} className="text-link hover:underline">
                Clear filters
              </button>
            )}
            <button onClick={fetchItems} disabled={loading} className="text-link hover:underline">
              {loading ? "Refreshing..." : "Refresh"}
            </button>
          </div>
        </div>

        {loading ? (
          <div className={gridClass}>
            {Array.from({ length: itemsPerPage }, (_, n) => (
              <div key={n} className="card h-96 animate-pulse" />
            ))}
          </div>
        ) : error ? (
          <div className="card px-6 py-16 text-center">
            <h2 className="text-2xl">Unable to load items</h2>
            <p className="mt-2 text-sm text-red-400">{error}</p>
            <button onClick={fetchItems} className="btn btn-primary mt-6">
              Try again
            </button>
          </div>
        ) : currentItems.length > 0 ? (
          <>
            <div className={gridClass}>
              {currentItems.map((item) => (
                <ItemCard key={item.id} item={item} />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="mt-12 flex items-center justify-center gap-6">
                <button
                  onClick={() => setCurrentPage((page) => Math.max(page - 1, 1))}
                  disabled={currentPage === 1}
                  aria-label="Previous page"
                  className="rounded-full bg-surface p-3"
                >
                  <ChevronLeft size={18} />
                </button>
                <span className="text-sm text-muted">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage((page) => Math.min(page + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  aria-label="Next page"
                  className="rounded-full bg-surface p-3"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="card px-6 py-20 text-center">
            <Package size={40} strokeWidth={1.5} className="mx-auto text-muted" />
            <h2 className="mt-4 text-2xl">No matching items</h2>
            <p className="mt-2 text-sm text-muted">
              Try a different search or change your filters.
            </p>
            <button onClick={clearFilters} className="btn btn-primary mt-6">
              Clear filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

export default Explore;