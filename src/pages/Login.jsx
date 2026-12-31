import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Login() {
  const { signIn } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const redirectPath = location.state?.from?.pathname || "/";

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const { error } = await signIn(email.trim(), password);

      if (error) {
        setError(error.message);
        return;
      }

      navigate(redirectPath, { replace: true });
    } catch (error) {
      setError(error.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[80vh] items-center justify-center px-5 py-16">
      <div className="w-full max-w-sm">
        <header className="text-center">
          <h1 className="text-4xl">Sign in to FindIt</h1>
          <p className="mt-3 text-muted">Welcome back.</p>
        </header>

        <form onSubmit={handleSubmit} className="mt-8 space-y-3">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            aria-label="Email"
            autoComplete="email"
            required
            className="field"
          />

          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            aria-label="Password"
            autoComplete="current-password"
            required
            className="field"
          />

          {error && <p role="alert" className="text-sm text-red-400">{error}</p>}

          <button type="submit" disabled={loading} className="btn btn-primary w-full py-3">
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          New to FindIt?{" "}
          <Link to="/register" className="text-link hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Login;