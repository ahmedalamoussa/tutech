// ============================================================================
// SIGNUP PAGE
// ============================================================================

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase, User } from "../App";

interface SignupPageProps {
  setUser: (user: User) => void;
}

export default function SignupPage({ setUser }: SignupPageProps) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      // Create auth user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
      });

      if (authError) throw authError;

      if (authData.user) {
        // Create user profile
        const { data: userProfile, error: profileError } = await supabase
          .from("users")
          .insert({
            id: authData.user.id,
            email,
            full_name: fullName,
            role: "customer",
          })
          .select()
          .single();

        if (profileError) throw profileError;

        if (userProfile) {
          setUser(userProfile);
          setSuccess("Signup successful! Redirecting...");
          setTimeout(() => {
            navigate("/products");
          }, 1500);
        }
      }
    } catch (error: any) {
      setError(error.message || "Signup failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="form">
      <h1 style={{ marginBottom: "2rem", textAlign: "center" }}>
        🛍️ TUTECH Sign Up
      </h1>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <form onSubmit={handleSignup}>
        <div className="form-group">
          <label>Full Name</label>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
            disabled={loading}
            required
          />
        </div>

        <div className="form-group">
          <label>Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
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
          className="button button-success button-block"
          disabled={loading}
        >
          {loading ? "Creating account..." : "Sign Up"}
        </button>
      </form>

      <p style={{ textAlign: "center", marginTop: "1.5rem" }}>
        Already have an account?{" "}
        <a
          href="/login"
          style={{ color: "#e74c3c", textDecoration: "none", fontWeight: "bold" }}
        >
          Login
        </a>
      </p>
    </div>
  );
}
