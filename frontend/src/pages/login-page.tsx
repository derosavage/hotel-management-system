import { useState, type FormEvent } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../hooks/use-auth";

export function LoginPage() {
  const { user, login, register } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [error, setError] = useState<string | null>(null);

  if (user) {
    return <Navigate to="/" replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const formData = new FormData(event.currentTarget);

    try {
      if (mode === "login") {
        await login(String(formData.get("email")), String(formData.get("password")));
      } else {
        await register({
          fullName: String(formData.get("fullName")),
          email: String(formData.get("email")),
          phone: String(formData.get("phone") ?? ""),
          password: String(formData.get("password"))
        });
      }
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : "Unable to continue");
    }
  }

  return (
    <section className="auth-page">
      <div className="auth-panel">
        <p className="eyebrow">Boutique hospitality platform</p>
        <h1>Hotel Management System</h1>
        <p>Manage reservations, billing, housekeeping, and guest relationships in one place.</p>
      </div>
      <form className="auth-form card" onSubmit={handleSubmit}>
        <h2>{mode === "login" ? "Sign in" : "Create guest account"}</h2>
        {mode === "register" ? <input name="fullName" placeholder="Full name" required /> : null}
        <input name="email" placeholder="Email address" type="email" required />
        {mode === "register" ? <input name="phone" placeholder="Phone number" /> : null}
        <input name="password" placeholder="Password" type="password" required minLength={8} />
        {error ? <p className="error-text">{error}</p> : null}
        <button type="submit">{mode === "login" ? "Sign in" : "Register"}</button>
        <button type="button" className="ghost-button" onClick={() => setMode(mode === "login" ? "register" : "login")}>
          {mode === "login" ? "Need an account?" : "Already have an account?"}
        </button>
        <p className="helper-text">
          Demo staff users are seeded in the database: `admin@hotel.local` and `reception@hotel.local`
        </p>
      </form>
    </section>
  );
}
