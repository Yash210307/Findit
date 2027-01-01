
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

const labels = [
  "Items reported",
  "Lost items",
  "Found items",
  "Items returned",
  "Pending claims",
  "Recovery rate",
];

function Stats() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [values, setValues] = useState([
    "0", "0", "0", "0", "0", "0%"
  ]);

  useEffect(() => {
    let mounted = true;

    const fetchStats = async () => {
      try {
        const { data, error } = await supabase.rpc("get_public_stats");

        if (error) throw error;

        const stats = Array.isArray(data) ? data[0] : data;

        if (!stats) throw new Error("No statistics returned");

        const total = Number(stats.items_reported);
        const lost = Number(stats.lost_items);
        const found = Number(stats.found_items);
        const returned = Number(stats.items_returned);
        const pending = Number(stats.pending_claims);

        const rate = total
          ? Math.round((returned / total) * 100)
          : 0;

        if (!mounted) return;

        setValues([
          total.toLocaleString(),
          lost.toLocaleString(),
          found.toLocaleString(),
          returned.toLocaleString(),
          pending.toLocaleString(),
          `${rate}%`,
        ]);

        setError(false);
      } catch (err) {
        console.error("Stats error:", err);
        if (mounted) setError(true);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchStats();

    const interval = setInterval(fetchStats, 30000);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  return (
    <section aria-label="FindIt statistics" className="px-5 py-20">
      <div className="mx-auto max-w-5xl text-center">
        <h2 className="text-4xl md:text-5xl">
          FindIt at a glance
        </h2>

        <p className="mt-4 text-lg text-muted">
          One item at a time, people are getting things back.
        </p>

        <dl className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-3">
          {labels.map((label, index) => (
            <div
              key={label}
              className="card flex flex-col-reverse px-4 py-8"
            >
              <dt className="mt-2 text-sm text-muted">
                {label}
              </dt>

              <dd className="text-4xl font-semibold tracking-tight md:text-5xl">
                {loading ? "–" : error ? "—" : values[index]}
              </dd>
            </div>
          ))}
        </dl>

        {error && (
          <p className="mt-4 text-sm text-red-500">
            Unable to load statistics. Please try again later.
          </p>
        )}
      </div>
    </section>
  );
}

export default Stats;
