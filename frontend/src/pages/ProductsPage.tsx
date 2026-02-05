// ============================================================================
// PRODUCTS PAGE - Customer View
// ============================================================================

import React, { useState, useEffect } from "react";
import { supabase, Product, User } from "../App";

interface ProductsPageProps {
  user: User;
}

export default function ProductsPage({ user }: ProductsPageProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    loadProducts();
  }, []);

  async function loadProducts() {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setProducts(data || []);
    } catch (error) {
      console.error("Error loading products:", error);
    } finally {
      setLoading(false);
    }
  }

  async function handleAddToCart(product: Product) {
    try {
      // Create order
      const { error } = await supabase.from("orders").insert({
        user_id: user.id,
        product_id: product.id,
        quantity: 1,
        total_price: product.price,
        status: "pending",
      });

      if (error) throw error;

      setSuccess(`✅ ${product.name} added to cart!`);
      setTimeout(() => setSuccess(""), 3000);
    } catch (error) {
      console.error("Error adding to cart:", error);
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    window.location.reload();
  }

  const filteredProducts =
    selectedCategory === "all"
      ? products
      : products.filter((p) => p.category === selectedCategory);

  const categories = ["all", ...new Set(products.map((p) => p.category))];

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div>
      {/* Navbar */}
      <div className="navbar">
        <a href="/" className="navbar-brand">
          🛍️ TUTECH
        </a>
        <div className="navbar-links">
          <span>Welcome, {user.full_name || user.email}!</span>
          <button onClick={handleLogout} className="button button-secondary">
            Logout
          </button>
        </div>
      </div>

      <div className="container">
        {success && <div className="alert alert-success">{success}</div>}

        <div className="card">
          <h1 style={{ marginBottom: "1rem" }}>👕 Our Clothing Collection</h1>
          <p style={{ color: "var(--text-light)", marginBottom: "1.5rem" }}>
            Browse our latest styles | Currency: DT (Tunisian Dinar)
          </p>

          {/* Category Filter */}
          <div style={{ marginBottom: "2rem", display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`button button-small ${
                  selectedCategory === category
                    ? "button-primary"
                    : "button-secondary"
                }`}
              >
                {category.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Products Grid */}
        <div className="card-grid">
          {filteredProducts.map((product) => (
            <div key={product.id} className="product-card">
              <div className="product-image">
                {product.category === "t-shirt" && "👕"}
                {product.category === "jeans" && "👖"}
                {product.category === "jacket" && "🧥"}
                {product.category === "dress" && "👗"}
                {product.category === "shoes" && "👞"}
                {product.category === "accessories" && "🧢"}
              </div>
              <div className="product-info">
                <div className="product-category">{product.category}</div>
                <div className="product-name">{product.name}</div>
                <div className="product-description">{product.description}</div>
                <div className="product-price">{product.price.toFixed(3)} DT</div>
                <div className="product-actions">
                  <button
                    className="button button-primary"
                    onClick={() => handleAddToCart(product)}
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <div className="card" style={{ textAlign: "center" }}>
            <p>No products found in this category</p>
          </div>
        )}
      </div>
    </div>
  );
}
