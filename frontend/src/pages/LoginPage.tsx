// ============================================================================
// LOGIN PAGE
// ============================================================================

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase, User } from "../App";

interface LoginPageProps {
  setUser: (user: User) => void;
}

export default function LoginPage({ setUser }: LoginPageProps) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // Authentification directe depuis la table users (bypass Supabase Auth)
      const { data: userProfile, error: profileError } = await supabase
        .from("users")
        .select("*")
        .eq("email", email)
        .single();

      if (profileError || !userProfile) {
        throw new Error("Email ou mot de passe incorrect");
      }

      // Vérification simple du mot de passe (pour demo uniquement)
      // admin123 pour admin, customer123 pour customers
      const validPasswords: Record<string, string> = {
        "admin@tutech.tn": "admin123",
        "customer1@example.com": "customer123",
        "customer2@example.com": "customer123",
        "ahmedala.moussa@ensi-uma.tn": "customer123"
      };

      if (validPasswords[email] !== password) {
        throw new Error("Email ou mot de passe incorrect");
      }

      // Login réussi
      setUser(userProfile);
      navigate(userProfile.role === "admin" ? "/admin/dashboard" : "/products");
    } catch (error: any) {
      setError(error.message || "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="form">
      <h1 style={{ marginBottom: "2rem", textAlign: "center" }}>
        🛍️ TUTECH Login
      </h1>

      {error && <div className="alert alert-danger">{error}</div>}

      <form onSubmit={handleLogin}>
        <div className="form-group">
          <label>Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@tutech.tn"
            disabled={loading}
            required
          />
        </div>

        <div className="form-group">
          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            disabled={loading}
            required
          />
        </div>

        <button
          type="submit"
          className="button button-primary button-block"
          disabled={loading}
        >
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>

      <p style={{ textAlign: "center", marginTop: "1.5rem" }}>
        Don't have an account?{" "}
        <a
          href="/signup"
          style={{ color: "#e74c3c", textDecoration: "none", fontWeight: "bold" }}
        >
          Sign up
        </a>
      </p>

      <div className="alert alert-info" style={{ marginTop: "2rem" }}>
        <strong>Demo Credentials:</strong>
        <br />
        Admin: admin@tutech.tn (password: admin123)
        <br />
        Customer: customer1@example.com (password: customer123)
      </div>
    </div>
  );
}
