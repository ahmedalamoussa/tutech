// ============================================================================
// FRONTEND - React App
// ============================================================================
// Setup: npx create-react-app frontend --template typescript
// OR: npm create vite@latest frontend -- --template react-ts
//
// Install dependencies:
// npm install @supabase/supabase-js @supabase/auth-helpers-react react-router-dom
// ============================================================================

import React, { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { createClient } from "@supabase/supabase-js";
import "./App.css";

// Import pages
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import ProductsPage from "./pages/ProductsPage";
import AdminDashboard from "./pages/AdminDashboard";
import AgentLogsPage from "./pages/AgentLogsPage";

// ============================================================================
// Supabase Setup
// ============================================================================
const supabaseUrl = process.env.REACT_APP_SUPABASE_URL!;
const supabaseKey = process.env.REACT_APP_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseKey);

// ============================================================================
// Types
// ============================================================================
export interface User {
  id: string;
  email: string;
  full_name: string;
  role: "admin" | "customer";
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  description: string;
  image_url: string | null;
  stock_quantity: number;
  created_at?: string;
}

export interface Order {
  id: string;
  user_id: string;
  product_id: string;
  quantity: number;
  total_price: number;
  status: string;
  created_at: string;
}

export interface AgentLog {
  id: string;
  agent_name: string;
  action_type: string;
  user_id: string | null;
  product_id: string | null;
  message: string;
  metadata: Record<string, any>;
  created_at: string;
}

// ============================================================================
// App Component
// ============================================================================
function App() {
  const [user, setUser] = useState<User | null>(null);

  // Plus besoin de vérifier Supabase Auth - authentification directe utilisée

  async function loadUserProfile(userId: string) {
    try {
      const { data, error } = await supabase
        .from("users")
        .select("*")
        .eq("id", userId)
        .single();

      if (error) throw error;
      setUser(data);
    } catch (error) {
      console.error("Error loading user profile:", error);
      setUser(null);
    }
  }

  return (
    <BrowserRouter>
      <div className="app">
        <Routes>
          {/* Public routes */}
          {!user ? (
            <>
              <Route path="/login" element={<LoginPage setUser={setUser} />} />
              <Route path="/signup" element={<SignupPage setUser={setUser} />} />
              <Route path="*" element={<Navigate to="/login" />} />
            </>
          ) : (
            <>
              {/* Customer routes */}
              <Route path="/products" element={<ProductsPage user={user} />} />

              {/* Admin routes */}
              {user.role === "admin" && (
                <>
                  <Route
                    path="/admin/dashboard"
                    element={<AdminDashboard user={user} />}
                  />
                  <Route
                    path="/admin/agents"
                    element={<AgentLogsPage user={user} />}
                  />
                </>
              )}

              {/* Default redirect */}
              <Route
                path="/"
                element={
                  <Navigate
                    to={user.role === "admin" ? "/admin/dashboard" : "/products"}
                  />
                }
              />
              <Route path="*" element={<Navigate to="/" />} />
            </>
          )}
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
