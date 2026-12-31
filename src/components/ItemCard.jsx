import { Link } from "react-router-dom";
import { MapPin, CalendarDays, ChevronRight, Package } from "lucide-react";

const statusStyles = {
  lost: "text-red-400",
  found: "text-green-400",
  open: "text-link",
  claimed: "text-orange-400",
  resolved: "text-muted",
  returned: "text-muted",
};

function ItemCard({ item }) {
  const status = (item.status || item.type || "Unknown").toLowerCase();
  const image = item.image || item.image_url;
  const title = item.title || "Untitled item";

  const date =
    item.date ||
    (item.created_at
      ? new Date(item.created_at).toLocaleDateString()
      : "Date not available");

  return (
    <article className="card group flex h-full flex-col">
      <Link
        to={`/item/${item.id}`}
        className="block aspect-[4/3] overflow-hidden bg-white/5"
        aria-label={`View ${title}`}
      >
        {image ? (
          <img
            src={image}
            alt={title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Package size={44} strokeWidth={1.5} className="text-muted" />
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold">
          <span className={`capitalize ${statusStyles[status] || "text-muted"}`}>
            {status}
          </span>
          {item.category && (
            <span className="ml-2 font-normal text-muted">{item.category}</span>
          )}
        </p>

        <h3 className="mt-1.5 line-clamp-1 text-xl text-ink">{title}</h3>

        <p className="mt-2 line-clamp-2 min-h-[2.75rem] text-sm text-muted">
          {item.description || "No description provided."}
        </p>

        <div className="mt-4 space-y-1.5 text-xs text-muted">
          <div className="flex items-center gap-2">
            <MapPin size={14} className="shrink-0" />
            <span className="truncate">
              {item.location || "Location not specified"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <CalendarDays size={14} className="shrink-0" />
            <span>{date}</span>
          </div>
        </div>

        <Link
          to={`/item/${item.id}`}
          className="mt-auto inline-flex items-center gap-1 self-start pt-5 text-sm text-link hover:underline"
        >
          View details
          <ChevronRight size={15} />
        </Link>
      </div>
    </article>
  );
}

export default ItemCard;