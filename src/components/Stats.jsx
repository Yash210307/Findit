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

const countRows = (table) =>
  supabase.from(table).select("*", { count: "exact", head: true });

function Stats() {
  const [loading, setLoading] = useState(true);
  const [values, setValues] = useState(["0", "0", "0", "0", "0", "0%"]);

  useEffect(() => {
    let mounted = true;

    const fetchStats = async () => {
      try {
        const results = await Promise.all([
          countRows("items"),
          countRows("items").eq("type", "Lost"),
          countRows("items").eq("type", "Found"),
          countRows("items").eq("status", "returned"),
          countRows("claims").eq("status", "pending"),
        ]);

        const failed = results.find((result) => result.error);
        if (failed) throw failed.error;

        if (!mounted) return;

        const counts = results.map((result) => result.count || 0);
        const [total, , , returned] = counts;
        const rate = total ? Math.round((returned / total) * 100) : 0;

        setValues([...counts.map((count) => count.toLocaleString()), `${rate}%`]);
      } catch (error) {
        console.error("Stats error:", error);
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
        <h2 className="text-4xl md:text-5xl">FindIt at a glance</h2>
        <p className="mt-4 text-lg text-muted">
          One item at a time, people are getting things back.
        </p>

        <dl className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-3">
          {labels.map((label, index) => (
            <div key={label} className="card flex flex-col-reverse px-4 py-8">
              <dt className="mt-2 text-sm text-muted">{label}</dt>
              <dd className="text-4xl font-semibold tracking-tight md:text-5xl">
                {loading ? "–" : values[index]}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export default Stats;