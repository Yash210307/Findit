import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Menu, X, LogOut, UserCircle, ChevronRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { user, signOut } = useAuth();

  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const navigate = useNavigate();

  const closeMenu = () => setMenuOpen(false);

  const navigationLinks = [
    { name: "Home", path: "/" },
    { name: "Explore", path: "/explore" },
    { name: "Report Item", path: "/report" },
    { name: "My Reports", path: "/my-reports", protected: true },
    { name: "My Claims", path: "/my-claims", protected: true },
    { name: "Manage Claims", path: "/manage-claims", protected: true },
  ];

  const visibleLinks = navigationLinks.filter(
    (link) => !link.protected || user
  );

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      const { error } = await signOut();

      if (error) {
        console.error("Logout error:", error.message);
        return;
      }

      closeMenu();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setLoggingOut(false);
    }
  };

  const linkClass = ({ isActive }) =>
    `text-xs transition-colors ${
      isActive ? "text-ink" : "text-ink/65 hover:text-ink"
    }`;

  const mobileLinkClass = ({ isActive }) =>
    `flex items-center justify-between py-3.5 border-b border-line/60 text-xl font-semibold ${
      isActive ? "text-link" : "text-ink"
    }`;

  return (
    <nav className="glass sticky top-0 z-50 w-full border-b border-white/10">
      <div className="mx-auto flex h-[52px] max-w-5xl items-center justify-between gap-6 px-5 xl:max-w-6xl">
       <Link
  to="/"
  onClick={closeMenu}
  className="flex shrink-0 items-center gap-2 text-xl font-semibold tracking-tight text-ink"
>
  <img src="/favicon.svg?v=3" alt="" className="h-7 w-7" />
  FindIt
</Link>

        <div className="hidden flex-1 items-center justify-center gap-8 xl:flex">
          {visibleLinks.map((link) => (
            <NavLink key={link.path} to={link.path} className={linkClass}>
              {link.name}
            </NavLink>
          ))}
        </div>

        <div className="hidden shrink-0 items-center gap-4 text-xs xl:flex">
          {user ? (
            <>
              <div className="flex max-w-40 items-center gap-1.5 text-muted">
                <UserCircle size={16} className="shrink-0" />
                <span className="truncate">{user.email}</span>
              </div>

              <button
                onClick={handleLogout}
                disabled={loggingOut}
                className="flex items-center gap-1.5 text-ink/65 transition-colors hover:text-ink"
              >
                <LogOut size={14} />
                {loggingOut ? "Logging out..." : "Logout"}
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-ink/65 hover:text-ink">
                Sign in
              </Link>
              <Link to="/register" className="btn btn-primary px-3.5 py-1 text-xs">
                Get started
              </Link>
            </>
          )}
        </div>

        <button
          onClick={() => setMenuOpen((previous) => !previous)}
          className="rounded-full p-2 text-ink/80 hover:text-ink xl:hidden"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {menuOpen && (
        <div className="max-h-[calc(100dvh-52px)] overflow-y-auto border-t border-white/10 bg-black px-6 py-5 xl:hidden">
          {user && (
            <p className="mb-3 truncate text-xs text-muted">
              Signed in as {user.email}
            </p>
          )}

          {visibleLinks.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              onClick={closeMenu}
              className={mobileLinkClass}
            >
              {link.name}
              <ChevronRight size={18} className="text-muted" />
            </NavLink>
          ))}

          <div className="mt-6">
            {user ? (
              <button
                onClick={handleLogout}
                disabled={loggingOut}
                className="btn btn-secondary w-full"
              >
                <LogOut size={16} />
                {loggingOut ? "Logging out..." : "Logout"}
              </button>
            ) : (
              <div className="flex gap-3">
                <Link to="/login" onClick={closeMenu} className="btn btn-secondary flex-1">
                  Sign in
                </Link>
                <Link to="/register" onClick={closeMenu} className="btn btn-primary flex-1">
                  Get started
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

export default Navbar;