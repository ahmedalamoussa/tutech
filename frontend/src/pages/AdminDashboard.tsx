// ============================================================================
// ADMIN DASHBOARD
// ============================================================================

import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { supabase, Product, User } from "../App";

interface AdminDashboardProps {
  user: User;
}

export default function AdminDashboard({ user }: AdminDashboardProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalUsers: 0,
    totalOrders: 0,
    totalRevenue: 0,
  });
  const [loading, setLoading] = useState(true);
  const [agentRunning, setAgentRunning] = useState<string | null>(null);
  const [agentResults, setAgentResults] = useState<any[]>([]);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [showHolidayCampaign, setShowHolidayCampaign] = useState(false);
  const [selectedHoliday, setSelectedHoliday] = useState("aid_fitr");
  const [holidayDiscount, setHolidayDiscount] = useState("10");
  const [newProduct, setNewProduct] = useState({
    name: "",
    category: "t-shirt",
    price: "",
    description: "",
    stock_quantity: ""
  });

  useEffect(() => {
    loadDashboardData();
  }, []);

  async function loadDashboardData() {
    try {
      setLoading(true);

      // Load products
      const { data: productsData } = await supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false });

      setProducts(productsData || []);

      // Calculate stats
      const { data: usersData } = await supabase.from("users").select("id");
      const { data: ordersData } = await supabase.from("orders").select("total_price");

      const totalRevenue =
        (ordersData || []).reduce((sum, order) => sum + parseFloat(order.total_price), 0);

      setStats({
        totalProducts: productsData?.length || 0,
        totalUsers: usersData?.length || 0,
        totalOrders: ordersData?.length || 0,
        totalRevenue: totalRevenue,
      });
    } catch (error) {
      console.error("Error loading dashboard data:", error);
    } finally {
      setLoading(false);
    }
  }

  async function triggerAgent(agentType: "price_ninja" | "client_recovery", specificProductId?: string) {
    setAgentRunning(agentType);
    setAgentResults([]);

    try {
      if (agentType === "price_ninja") {
        // Simuler Price Ninja Agent
        const { data: allProducts } = await supabase.from("products").select("*");
        const { data: competitors } = await supabase.from("competitor_products").select("*");

        if (!allProducts || !competitors) {
          setAgentResults([{ error: "Failed to load data" }]);
          setAgentRunning(null);
          return;
        }

        // Si un produit spécifique, vérifier uniquement celui-ci
        const productsToCheck = specificProductId 
          ? allProducts.filter(p => p.id === specificProductId)
          : allProducts;

        // Comparer les prix
        const alerts: any[] = [];
        for (const product of productsToCheck) {
          // Chercher produits similaires chez concurrents tunisiens
          const similar = competitors
            .filter((c: any) => 
              c.category === product.category || 
              c.product_name.toLowerCase().includes(product.name.toLowerCase().split(' ')[0])
            )
            .slice(0, 5); // Limiter à 5 concurrents

          for (const comp of similar) {
            const priceDiff = ((product.price - comp.price) / product.price) * 100;
            
            if (priceDiff >= 15) { // Si concurrent 15%+ moins cher
              const emailSubject = `⚠️ ALERTE PRIX - ${comp.competitor_name} moins cher!`;
              const emailText = `Alerte Prix - TUTECH\n\n⚠️ ${comp.competitor_name} vend "${comp.product_name}" à ${comp.price}DT\n\nVotre produit: ${product.name} à ${product.price}DT\nDifférence: -${priceDiff.toFixed(1)}%!\n\nVérifiez vos prix ou ajustez votre stratégie.\n\nCordialement,\nPrice Ninja Agent 🥷`;

              // Envoyer email RÉEL via le service
              try {
                await fetch('http://localhost:3001/send-email', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    to: 'admin@tutech.tn',
                    subject: emailSubject,
                    text: emailText,
                    agentType: 'price_ninja'
                  })
                });
              } catch (emailError) {
                console.error('Erreur envoi email:', emailError);
              }

              alerts.push({
                type: 'price_alert',
                ourProduct: product.name,
                ourPrice: product.price,
                competitor: comp.competitor_name,
                competitorProduct: comp.product_name,
                competitorPrice: comp.price,
                savings: priceDiff.toFixed(1),
                email: `📧 Email RÉEL envoyé à admin@tutech.tn:\n"${emailText}"`
              });

              // Logger dans la base
              await supabase.from("agent_logs").insert({
                agent_name: "price_ninja",
                action_type: "price_alert",
                details: `${comp.competitor_name} selling ${comp.product_name} at ${comp.price}DT vs our ${product.name} at ${product.price}DT - EMAIL SENT`,
                status: "success"
              });
            }
          }
        }

        setAgentResults(alerts.length > 0 ? alerts : [{ info: "✅ Aucune alerte - Vos prix sont compétitifs!" }]);

      } else {
        // Simuler Client Recovery Agent
        const { data: users } = await supabase
          .from("users")
          .select("id, email, full_name")
          .eq("role", "customer");

        const { data: orders } = await supabase
          .from("orders")
          .select("user_id, created_at")
          .order("created_at", { ascending: false });

        if (!users || !orders) {
          setAgentResults([{ error: "Failed to load data" }]);
          setAgentRunning(null);
          return;
        }

        // Trouver clients inactifs (>20 jours)
        const twentyDaysAgo = new Date();
        twentyDaysAgo.setDate(twentyDaysAgo.getDate() - 20);
        
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const inactiveUsers = users.filter((user: any) => {
          const userOrders = orders.filter((o: any) => o.user_id === user.id);
          if (userOrders.length === 0) return true;
          
          const lastOrder = new Date(userOrders[0].created_at);
          return lastOrder < twentyDaysAgo;
        });

        const recoveryEmails: any[] = [];
        for (const user of inactiveUsers) {
          // Calculer jours d'inactivité pour discount variable
          const userOrders = orders.filter((o: any) => o.user_id === user.id);
          const lastOrderDate = userOrders.length > 0 ? new Date(userOrders[0].created_at) : new Date(0);
          const daysInactive = Math.floor((Date.now() - lastOrderDate.getTime()) / (1000 * 60 * 60 * 24));
          
          // Discount: 5% si 20-29 jours, 10% si 30+ jours
          const discount = daysInactive >= 30 ? 10 : 5;
          const discountCode = discount === 10 ? 'COMEBACK10' : 'COMEBACK5';
          
          // Message convaincant personnalisé
          const emailSubject = discount === 10 
            ? `💙 ${user.full_name}, vous nous manquez ! 10% de réduction pour vous`
            : `💝 ${user.full_name}, on a pensé à vous ! 5% offerts`;

          const emailText = discount === 10 
            ? `Cher(e) ${user.full_name},\n\nCela fait ${daysInactive} jours que nous n'avons pas eu le plaisir de vous servir... Vous nous manquez énormément ! 😢\n\nPour vous reconquérir, nous avons préparé quelque chose de spécial : utilisez le code ${discountCode} et profitez de 10% de réduction sur TOUTE votre commande ! 🎁\n\nNos nouvelles collections vous attendent. Ne laissez pas passer cette opportunité exclusive !\n\nÀ très bientôt,\nL'équipe TUTECH 💙`
            : `Bonjour ${user.full_name},\n\nNous avons remarqué que cela fait ${daysInactive} jours depuis votre dernière visite... Tout va bien ? 🤔\n\nOn a pensé à vous ! Utilisez le code ${discountCode} pour bénéficier de 5% de réduction sur votre prochaine commande. C'est notre façon de vous dire qu'on tient à vous ! 💝\n\nNos nouveaux articles n'attendent que vous !\n\nCordialement,\nTUTECH`;

          // Envoyer email RÉEL
          try {
            await fetch('http://localhost:3001/send-email', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                to: user.email,
                subject: emailSubject,
                text: emailText,
                agentType: 'client_recovery'
              })
            });
          } catch (emailError) {
            console.error('Erreur envoi email recovery:', emailError);
          }

          const message = `📧 Email RÉEL envoyé à ${user.email}:\n\n"${emailText}"`;

          recoveryEmails.push({
            type: 'recovery_email',
            email: user.email,
            name: user.full_name,
            daysInactive: daysInactive,
            discount: discount,
            discountCode: discountCode,
            message: message
          });

          // Logger
          await supabase.from("agent_logs").insert({
            agent_name: "client_recovery",
            action_type: "recovery_email",
            details: `Sent recovery email to ${user.email} (${daysInactive} days inactive) with ${discountCode} (${discount}% discount)`,
            status: "success"
          });
        }

        setAgentResults(recoveryEmails.length > 0 ? recoveryEmails : [{ info: "✅ Tous les clients sont actifs!" }]);
      }

      setAgentRunning(null);
    } catch (error) {
      console.error(`Error running ${agentType}:`, error);
      setAgentResults([{ error: `❌ Error: ${error}` }]);
      setAgentRunning(null);
    }
  }

  async function handleAddProduct(e: React.FormEvent) {
    e.preventDefault();
    
    try {
      // Valider les données
      if (!newProduct.name || !newProduct.price || !newProduct.description || !newProduct.stock_quantity) {
        alert("Veuillez remplir tous les champs");
        return;
      }

      // Créer le produit
      const { data: createdProduct, error } = await supabase
        .from("products")
        .insert({
          name: newProduct.name,
          category: newProduct.category,
          price: parseFloat(newProduct.price),
          description: newProduct.description,
          stock_quantity: parseInt(newProduct.stock_quantity)
        })
        .select()
        .single();

      if (error) {
        alert("Erreur lors de la création: " + error.message);
        return;
      }

      // Recharger la liste
      await loadDashboardData();

      // Réinitialiser le formulaire
      setNewProduct({
        name: "",
        category: "t-shirt",
        price: "",
        description: "",
        stock_quantity: ""
      });
      setShowAddProduct(false);

      // Lancer automatiquement Price Ninja pour ce produit
      alert(`✅ Produit "${createdProduct.name}" créé! Vérification des prix concurrents...`);
      await triggerAgent("price_ninja", createdProduct.id);

    } catch (error) {
      console.error("Error adding product:", error);
      alert("Erreur: " + error);
    }
  }

  async function triggerHolidayCampaign() {
    setAgentRunning("holiday_campaign");
    setAgentResults([]);

    try {
      // Récupérer TOUS les utilisateurs (actifs + inactifs)
      const { data: users } = await supabase
        .from("users")
        .select("id, email, full_name")
        .eq("role", "customer");

      if (!users) {
        setAgentResults([{ error: "Failed to load users" }]);
        setAgentRunning(null);
        return;
      }

      // Messages selon la fête sélectionnée
      const holidayMessages: any = {
        aid_fitr: {
          name: "Aïd el-Fitr",
          greeting: "Aïd Moubarak",
          emoji: "🌙✨",
          message: (name: string) => `Cher(e) ${name},\n\nAïd Moubarak ! 🌙✨\n\nLa fête approche et c'est le moment parfait pour renouveler votre garde-robe ! TUTECH vous offre ${holidayDiscount}% de réduction sur TOUS nos articles pour célébrer l'Aïd avec style.\n\nCode promo: AID${holidayDiscount}\nValable jusqu'à la fin de la semaine !\n\nVenez découvrir nos nouvelles collections spéciales Aïd. Votre famille mérite le meilleur ! 👗👔\n\nJoyeux Aïd de la part de toute l'équipe TUTECH ! 💚`
        },
        aid_adha: {
          name: "Aïd el-Adha",
          greeting: "Aïd Moubarak",
          emoji: "🐑🎉",
          message: (name: string) => `Cher(e) ${name},\n\nAïd el-Adha Moubarak ! 🐑🎉\n\nPour cette grande fête, TUTECH vous gâte avec ${holidayDiscount}% de réduction sur toute la boutique ! Habillez toute la famille avec élégance.\n\nCode: ADHA${holidayDiscount}\n\nNos collections premium vous attendent. Ne ratez pas cette offre exceptionnelle ! 🛍️\n\nTaqabbal Allahu minna wa minkoum ! 🤲`
        },
        ramadan: {
          name: "Ramadan Kareem",
          greeting: "Ramadan Kareem",
          emoji: "🌙🕌",
          message: (name: string) => `${name}, Ramadan Kareem ! 🌙\n\nEn ce mois béni, TUTECH vous accompagne avec ${holidayDiscount}% de réduction pour vos tenues de Ramadan et préparatifs d'Aïd !\n\nCode: RAMADAN${holidayDiscount}\n\nProfitez-en pour préparer vos plus belles tenues. La spiritualité s'accompagne de beauté ! ✨\n\nRamadan Moubarak de TUTECH ! 💚`
        },
        new_year: {
          name: "Nouvel An",
          greeting: "Bonne Année",
          emoji: "🎊🎆",
          message: (name: string) => `Cher(e) ${name},\n\nBonne Année 2026 ! 🎊\n\nCommencez l'année en beauté avec ${holidayDiscount}% de réduction chez TUTECH ! Nouvelle année, nouveau style !\n\nCode: NEWYEAR${holidayDiscount}\n\nNos collections tendance 2026 sont là. Faites-vous plaisir ! 🛍️✨\n\nMeilleurs vœux de l'équipe TUTECH ! 🎆`
        }
      };

      const holiday = holidayMessages[selectedHoliday];
      const campaignEmails: any[] = [];

      for (const user of users) {
        const emailSubject = `${holiday.emoji} ${holiday.greeting} - Offre Spéciale ${holidayDiscount}% !`;
        const emailText = holiday.message(user.full_name);

        // Envoyer email RÉEL
        try {
          await fetch('http://localhost:3001/send-email', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              to: user.email,
              subject: emailSubject,
              text: emailText,
              agentType: 'holiday_campaign'
            })
          });
        } catch (emailError) {
          console.error(`Erreur envoi email fête à ${user.email}:`, emailError);
        }

        const emailMessage = `📧 Email RÉEL envoyé à ${user.email}:\n\n${holiday.emoji} ${holiday.greeting} ${holiday.emoji}\n\n${emailText}`;

        campaignEmails.push({
          type: 'holiday_campaign',
          holiday: holiday.name,
          email: user.email,
          name: user.full_name,
          discount: holidayDiscount,
          message: emailMessage
        });

        // Logger
        await supabase.from("agent_logs").insert({
          agent_name: "client_recovery",
          action_type: "holiday_campaign",
          details: `Sent ${holiday.name} campaign email to ${user.email} with ${holidayDiscount}% discount - REAL EMAIL`,
          status: "success"
        });
      }

      setAgentResults(campaignEmails);
      setAgentRunning(null);
      setShowHolidayCampaign(false);

    } catch (error) {
      console.error("Error running holiday campaign:", error);
      setAgentResults([{ error: `❌ Error: ${error}` }]);
      setAgentRunning(null);
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    window.location.reload();
  }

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
          🛍️ TUTECH Admin
        </a>
        <div className="navbar-links">
          <Link to="/admin/agents">📊 Agent Logs</Link>
          <span>{user.email}</span>
          <button onClick={handleLogout} className="button button-secondary">
            Logout
          </button>
        </div>
      </div>

      <div className="container">
        {/* Bouton Ajouter Produit */}
        <div style={{ marginBottom: "1.5rem", textAlign: "right" }}>
          <button 
            className="button button-primary"
            onClick={() => setShowAddProduct(!showAddProduct)}
          >
            {showAddProduct ? "❌ Annuler" : "➕ Ajouter un Produit"}
          </button>
        </div>

        {/* Formulaire d'ajout de produit */}
        {showAddProduct && (
          <div className="card" style={{ marginBottom: "1.5rem", background: "#f0f8ff" }}>
            <h2 className="card-title">➕ Nouveau Produit</h2>
            <form onSubmit={handleAddProduct}>
              <div style={{ display: "grid", gap: "1rem", gridTemplateColumns: "1fr 1fr" }}>
                <div>
                  <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "bold" }}>
                    Nom du produit *
                  </label>
                  <input
                    type="text"
                    className="input"
                    placeholder="Ex: Jean Bleu Slim Fit"
                    value={newProduct.name}
                    onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                    required
                  />
                </div>

                <div>
                  <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "bold" }}>
                    Catégorie *
                  </label>
                  <select
                    className="input"
                    value={newProduct.category}
                    onChange={(e) => setNewProduct({...newProduct, category: e.target.value})}
                    required
                  >
                    <option value="t-shirt">T-Shirt</option>
                    <option value="jeans">Jeans</option>
                    <option value="jacket">Veste</option>
                    <option value="dress">Robe</option>
                    <option value="shoes">Chaussures</option>
                    <option value="accessories">Accessoires</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "bold" }}>
                    Prix (DT) *
                  </label>
                  <input
                    type="number"
                    step="0.001"
                    className="input"
                    placeholder="Ex: 129.990"
                    value={newProduct.price}
                    onChange={(e) => setNewProduct({...newProduct, price: e.target.value})}
                    required
                  />
                </div>

                <div>
                  <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "bold" }}>
                    Stock *
                  </label>
                  <input
                    type="number"
                    className="input"
                    placeholder="Ex: 50"
                    value={newProduct.stock_quantity}
                    onChange={(e) => setNewProduct({...newProduct, stock_quantity: e.target.value})}
                    required
                  />
                </div>

                <div style={{ gridColumn: "1 / -1" }}>
                  <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "bold" }}>
                    Description *
                  </label>
                  <textarea
                    className="input"
                    rows={3}
                    placeholder="Description détaillée du produit..."
                    value={newProduct.description}
                    onChange={(e) => setNewProduct({...newProduct, description: e.target.value})}
                    required
                  />
                </div>
              </div>

              <div style={{ marginTop: "1rem", textAlign: "right" }}>
                <button type="submit" className="button button-success">
                  ✅ Créer et Vérifier les Prix
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="card">
          <h1 className="card-title">📈 Dashboard</h1>

          {/* Stats Grid */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: "1rem",
              marginBottom: "2rem",
            }}
          >
            <div
              style={{
                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                color: "white",
                padding: "1.5rem",
                borderRadius: "8px",
              }}
            >
              <div style={{ fontSize: "0.9rem", opacity: 0.8 }}>Total Products</div>
              <div style={{ fontSize: "2rem", fontWeight: "bold" }}>
                {stats.totalProducts}
              </div>
            </div>

            <div
              style={{
                background: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
                color: "white",
                padding: "1.5rem",
                borderRadius: "8px",
              }}
            >
              <div style={{ fontSize: "0.9rem", opacity: 0.8 }}>Total Users</div>
              <div style={{ fontSize: "2rem", fontWeight: "bold" }}>
                {stats.totalUsers}
              </div>
            </div>

            <div
              style={{
                background: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
                color: "white",
                padding: "1.5rem",
                borderRadius: "8px",
              }}
            >
              <div style={{ fontSize: "0.9rem", opacity: 0.8 }}>Total Orders</div>
              <div style={{ fontSize: "2rem", fontWeight: "bold" }}>
                {stats.totalOrders}
              </div>
            </div>

            <div
              style={{
                background: "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
                color: "white",
                padding: "1.5rem",
                borderRadius: "8px",
              }}
            >
              <div style={{ fontSize: "0.9rem", opacity: 0.8 }}>Revenue</div>
              <div style={{ fontSize: "1.8rem", fontWeight: "bold" }}>
                {stats.totalRevenue.toFixed(3)} DT
              </div>
            </div>
          </div>
        </div>

        {/* Agent Controls */}
        <div className="card">
          <h2 className="card-title">🤖 AI Agents Control</h2>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
              gap: "1.5rem",
            }}
          >
            {/* Price Ninja Agent */}
            <div
              style={{
                background: "#fff8f0",
                border: "2px solid #ff7f50",
                padding: "1.5rem",
                borderRadius: "8px",
              }}
            >
              <h3 style={{ marginBottom: "0.5rem" }}>🥷 Price Ninja</h3>
              <p style={{ color: "var(--text-light)", marginBottom: "1rem", fontSize: "0.9rem" }}>
                Monitor competitor prices and alert on price differences 15%+
              </p>
              <button
                className="button button-primary button-block"
                onClick={() => triggerAgent("price_ninja")}
                disabled={agentRunning === "price_ninja"}
              >
                {agentRunning === "price_ninja" ? "Running..." : "Run Agent"}
              </button>
            </div>

            {/* Client Recovery Agent */}
            <div
              style={{
                background: "#f0f8ff",
                border: "2px solid #4169e1",
                padding: "1.5rem",
                borderRadius: "8px",
              }}
            >
              <h3 style={{ marginBottom: "0.5rem" }}>🔄 Client Recovery</h3>
              <p style={{ color: "var(--text-light)", marginBottom: "1rem", fontSize: "0.9rem" }}>
                Récupérer clients inactifs 20+ jours (discount 5-10%)
              </p>
              <button
                className="button button-success button-block"
                onClick={() => triggerAgent("client_recovery")}
                disabled={agentRunning === "client_recovery"}
              >
                {agentRunning === "client_recovery" ? "Running..." : "Run Agent"}
              </button>
            </div>

            {/* Holiday Campaign Agent */}
            <div
              style={{
                background: "#fff0f5",
                border: "2px solid #ff1493",
                padding: "1.5rem",
                borderRadius: "8px",
              }}
            >
              <h3 style={{ marginBottom: "0.5rem" }}>🎉 Campagne Fête</h3>
              <p style={{ color: "var(--text-light)", marginBottom: "1rem", fontSize: "0.9rem" }}>
                Envoyer emails à TOUS les clients pour les fêtes (Aïd, Ramadan, etc.)
              </p>
              <button
                className="button button-primary button-block"
                onClick={() => setShowHolidayCampaign(!showHolidayCampaign)}
                style={{ background: "#ff1493" }}
              >
                {showHolidayCampaign ? "❌ Annuler" : "📅 Lancer Campagne"}
              </button>
            </div>
          </div>

          {/* Holiday Campaign Form */}
          {showHolidayCampaign && (
            <div style={{
              marginTop: "1.5rem",
              padding: "1.5rem",
              background: "#fff0f5",
              borderRadius: "8px",
              border: "2px solid #ff1493"
            }}>
              <h3>🎊 Configuration Campagne Fête</h3>
              <div style={{ display: "grid", gap: "1rem", marginTop: "1rem" }}>
                <div>
                  <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "bold" }}>
                    Sélectionner la fête :
                  </label>
                  <select
                    className="input"
                    value={selectedHoliday}
                    onChange={(e) => setSelectedHoliday(e.target.value)}
                  >
                    <option value="aid_fitr">🌙 Aïd el-Fitr</option>
                    <option value="aid_adha">🐑 Aïd el-Adha</option>
                    <option value="ramadan">🕌 Ramadan Kareem</option>
                    <option value="new_year">🎆 Nouvel An</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "bold" }}>
                    Pourcentage de réduction :
                  </label>
                  <select
                    className="input"
                    value={holidayDiscount}
                    onChange={(e) => setHolidayDiscount(e.target.value)}
                  >
                    <option value="5">5%</option>
                    <option value="10">10%</option>
                    <option value="15">15%</option>
                    <option value="20">20%</option>
                  </select>
                </div>
                <button
                  className="button button-success"
                  onClick={triggerHolidayCampaign}
                  disabled={agentRunning === "holiday_campaign"}
                  style={{ marginTop: "0.5rem" }}
                >
                  {agentRunning === "holiday_campaign" ? "Envoi en cours..." : "✉️ Envoyer à Tous les Clients"}
                </button>
              </div>
            </div>
          )}

          {agentResults.length > 0 && (
            <div style={{ marginTop: "1.5rem" }}>
              <h3>📊 Résultats:</h3>
              {agentResults.map((result, idx) => {
                if (result.error) {
                  return (
                    <div key={idx} style={{
                      marginTop: "0.5rem",
                      padding: "1rem",
                      background: "#fee",
                      borderRadius: "4px",
                      borderLeft: "4px solid #e74c3c"
                    }}>
                      {result.error}
                    </div>
                  );
                }
                
                if (result.info) {
                  return (
                    <div key={idx} style={{
                      marginTop: "0.5rem",
                      padding: "1rem",
                      background: "#efe",
                      borderRadius: "4px",
                      borderLeft: "4px solid #27ae60"
                    }}>
                      {result.info}
                    </div>
                  );
                }

                if (result.type === 'price_alert') {
                  return (
                    <div key={idx} style={{
                      marginTop: "1rem",
                      padding: "1rem",
                      background: "#fff8f0",
                      borderRadius: "8px",
                      border: "2px solid #ff7f50"
                    }}>
                      <div style={{ fontWeight: "bold", color: "#e74c3c", marginBottom: "0.5rem" }}>
                        🥷 ALERTE PRIX #{idx + 1}
                      </div>
                      <div style={{ fontSize: "0.9rem" }}>
                        <div><strong>Notre produit:</strong> {result.ourProduct} ({result.ourPrice}DT)</div>
                        <div><strong>Concurrent:</strong> {result.competitor} - {result.competitorProduct} ({result.competitorPrice}DT)</div>
                        <div style={{ color: "#e74c3c", fontWeight: "bold" }}>
                          💰 Économie pour client: {result.savings}%
                        </div>
                        <div style={{
                          marginTop: "0.5rem",
                          padding: "0.75rem",
                          background: "white",
                          borderRadius: "4px",
                          whiteSpace: "pre-wrap",
                          fontSize: "0.85rem",
                          fontFamily: "monospace"
                        }}>
                          {result.email}
                        </div>
                      </div>
                    </div>
                  );
                }

                if (result.type === 'recovery_email') {
                  return (
                    <div key={idx} style={{
                      marginTop: "1rem",
                      padding: "1rem",
                      background: "#f0f8ff",
                      borderRadius: "8px",
                      border: "2px solid #4169e1"
                    }}>
                      <div style={{ fontWeight: "bold", color: "#4169e1", marginBottom: "0.5rem" }}>
                        🔄 EMAIL RECOVERY #{idx + 1}
                      </div>
                      <div style={{ fontSize: "0.9rem" }}>
                        <div><strong>Client:</strong> {result.name} ({result.email})</div>
                        <div><strong>Inactif depuis:</strong> {result.daysInactive} jours</div>
                        <div><strong>Discount:</strong> {result.discount}% ({result.discountCode})</div>
                        <div style={{
                          marginTop: "0.5rem",
                          padding: "0.75rem",
                          background: "white",
                          borderRadius: "4px",
                          whiteSpace: "pre-wrap",
                          fontSize: "0.85rem",
                          fontFamily: "monospace"
                        }}>
                          {result.message}
                        </div>
                      </div>
                    </div>
                  );
                }

                if (result.type === 'holiday_campaign') {
                  return (
                    <div key={idx} style={{
                      marginTop: "1rem",
                      padding: "1rem",
                      background: "#fff0f5",
                      borderRadius: "8px",
                      border: "2px solid #ff1493"
                    }}>
                      <div style={{ fontWeight: "bold", color: "#ff1493", marginBottom: "0.5rem" }}>
                        🎉 CAMPAGNE FÊTE #{idx + 1} - {result.holiday}
                      </div>
                      <div style={{ fontSize: "0.9rem" }}>
                        <div><strong>Client:</strong> {result.name} ({result.email})</div>
                        <div><strong>Discount:</strong> {result.discount}%</div>
                        <div style={{
                          marginTop: "0.5rem",
                          padding: "0.75rem",
                          background: "white",
                          borderRadius: "4px",
                          whiteSpace: "pre-wrap",
                          fontSize: "0.85rem",
                          fontFamily: "monospace"
                        }}>
                          {result.message}
                        </div>
                      </div>
                    </div>
                  );
                }

                return null;
              })}
            </div>
          )}
        </div>

        {/* Products Section */}
        <div className="card">
          <h2 className="card-title">📦 Products ({stats.totalProducts})</h2>

          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Category</th>
                <th>Price (DT)</th>
                <th>Stock</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {products.slice(0, 10).map((product) => (
                <tr key={product.id}>
                  <td>{product.name}</td>
                  <td>
                    <span className="badge badge-primary">{product.category}</span>
                  </td>
                  <td>{product.price.toFixed(3)}</td>
                  <td>{product.stock_quantity}</td>
                  <td>{product.created_at ? new Date(product.created_at).toLocaleDateString() : 'N/A'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Quick Links */}
        <div style={{ textAlign: "center", margin: "2rem 0" }}>
          <Link to="/admin/agents" className="button button-primary">
            📊 View All Agent Logs
          </Link>
        </div>
      </div>
    </div>
  );
}
