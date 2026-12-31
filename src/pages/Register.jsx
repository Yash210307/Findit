import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const emptyForm = { fullName: "", email: "", password: "" };

function Register() {
  const { signUp } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setForm((previous) => ({ ...previous, [e.target.name]: e.target.value }));
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const fullName = form.fullName.trim();
    const email = form.email.trim().toLowerCase();
    const password = form.password;

    if (!fullName) {
      setError("Please enter your full name.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await signUp(fullName, email, password);

      if (error) {
        setError(error.message);
        return;
      }

      if (!data.session) {
        setSuccess(
          "Account created successfully! Please verify your email before logging in."
        );
        setForm(emptyForm);
        return;
      }

      navigate("/", { replace: true });
    } catch (error) {
      setError(error.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[80vh] items-center justify-center px-5 py-16">
      <div className="w-full max-w-sm">
        <header className="text-center">
          <h1 className="text-4xl">Create your account</h1>
          <p className="mt-3 text-muted">Help reunite lost belongings.</p>
        </header>

        <form onSubmit={handleSubmit} className="mt-8 space-y-3">
          <input
            type="text"
            name="fullName"
            value={form.fullName}
            onChange={handleChange}
            placeholder="Full name"
            aria-label="Full name"
            autoComplete="name"
            required
            maxLength={100}
            className="field"
          />

          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Email"
            aria-label="Email"
            autoComplete="email"
            required
            className="field"
          />

          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Password (at least 8 characters)"
            aria-label="Password"
            autoComplete="new-password"
            required
            minLength={8}
            className="field"
          />

          {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
          {success && <p role="status" className="text-sm text-green-400">{success}</p>}

          <button type="submit" disabled={loading} className="btn btn-primary w-full py-3">
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          Already have an account?{" "}
          <Link to="/login" className="text-link hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Register;