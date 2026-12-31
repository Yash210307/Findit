import { Link } from "react-router-dom";

const columns = [
  {
    title: "Explore",
    links: [
      ["Home", "/"],
      ["Explore items", "/explore"],
      ["Report an item", "/report"],
    ],
  },
  {
    title: "Your activity",
    links: [
      ["My reports", "/my-reports"],
      ["My claims", "/my-claims"],
      ["Manage claims", "/manage-claims"],
    ],
  },
  {
    title: "Account",
    links: [
      ["Sign in", "/login"],
      ["Create account", "/register"],
    ],
  },
];

function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-20 bg-surface px-5 py-10 text-xs text-muted">
      <div className="mx-auto max-w-5xl">
        <p className="border-b border-line pb-5">
          FindIt helps people reconnect with their lost belongings.
        </p>

        <div className="grid grid-cols-2 gap-8 py-8 sm:grid-cols-3">
          {columns.map((column) => (
            <div key={column.title}>
              <h3 className="font-semibold text-ink">{column.title}</h3>
              <ul className="mt-3 space-y-2.5">
                {column.links.map(([name, path]) => (
                  <li key={path}>
                    <Link to={path} className="hover:text-ink hover:underline">
                      {name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <p className="border-t border-line pt-5">
          © {year} FindIt. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

export default Footer;