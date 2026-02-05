// ============================================================================
// PRICE NINJA AGENT - Edge Function
// ============================================================================
// Purpose: Monitor competitor prices and alert admin when prices are significantly lower
// Runs via: Manual trigger (dashboard button) or scheduled job
// 
// Logic:
// 1. Fetch all products from database
// 2. For each product, find similar items from competitors (mock data)
// 3. Compare prices
// 4. If competitor price is 15%+ lower, generate alert
// 5. Send email to admin with details
// 6. Log all actions
// ============================================================================

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const supabase = createClient(supabaseUrl, supabaseKey);

// ============================================================================
// TYPES
// ============================================================================
interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
}

interface CompetitorProduct {
  competitor_name: string;
  product_name: string;
  price: number;
  url: string;
}

interface PriceAlert {
  product_id: string;
  product_name: string;
  our_price: number;
  competitor_name: string;
  competitor_price: number;
  price_difference: number;
  percentage_difference: number;
}

// ============================================================================
// CONFIGURATION
// ============================================================================
const PRICE_DIFFERENCE_THRESHOLD = 15; // 15% threshold
const CATEGORY_THRESHOLD_MAP: { [key: string]: number } = {
  "t-shirt": 15,
  jeans: 15,
  jacket: 20,
  dress: 15,
  shoes: 15,
  accessories: 10,
};

// ============================================================================
// MAIN FUNCTION
// ============================================================================
async function priceNinjaAgent() {
  console.log("🥷 Price Ninja Agent Starting...");

  try {
    // Fetch all products
    const { data: products, error: productsError } = await supabase
      .from("products")
      .select("id, name, category, price");

    if (productsError || !products) {
      console.error("Error fetching products:", productsError);
      return { success: false, message: "Failed to fetch products" };
    }

    console.log(`Found ${products.length} products to analyze`);

    // Fetch competitor data
    const { data: competitors, error: competitorsError } = await supabase
      .from("competitor_products")
      .select("*");

    if (competitorsError || !competitors) {
      console.error("Error fetching competitor data:", competitorsError);
      return { success: false, message: "Failed to fetch competitor data" };
    }

    // Analyze prices
    const alerts: PriceAlert[] = [];
    for (const product of products as Product[]) {
      const competitorMatches = competitors.filter(
        (cp) =>
          cp.category === product.category &&
          isSimilarProduct(product.name, cp.product_name)
      );

      for (const competitor of competitorMatches as CompetitorProduct[]) {
        const priceDifference = product.price - competitor.price;
        const percentageDifference =
          (priceDifference / product.price) * 100;

        const threshold =
          CATEGORY_THRESHOLD_MAP[product.category] || PRICE_DIFFERENCE_THRESHOLD;

        if (percentageDifference >= threshold) {
          alerts.push({
            product_id: product.id,
            product_name: product.name,
            our_price: product.price,
            competitor_name: competitor.competitor_name,
            competitor_price: competitor.price,
            price_difference: priceDifference,
            percentage_difference: parseFloat(
              percentageDifference.toFixed(2)
            ),
          });
        }
      }
    }

    console.log(`Found ${alerts.length} price alerts`);

    // Log the run
    await logAgentAction("price_ninja", "comparison_run", null, null, {
      products_analyzed: products.length,
      alerts_generated: alerts.length,
      timestamp: new Date().toISOString(),
    });

    // Send alerts to admin
    if (alerts.length > 0) {
      const adminEmail = await getAdminEmail();
      await sendAlerts(adminEmail, alerts);
    }

    return { success: true, alerts_count: alerts.length, alerts };
  } catch (error) {
    console.error("Price Ninja Agent Error:", error);
    await logAgentAction("price_ninja", "error", null, null, {
      error: error.message,
      timestamp: new Date().toISOString(),
    });
    return { success: false, message: error.message };
  }
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Check if two product names refer to similar items
 */
function isSimilarProduct(name1: string, name2: string): boolean {
  const normalize = (s: string) => s.toLowerCase().replace(/\s+/g, " ");
  const n1 = normalize(name1);
  const n2 = normalize(name2);

  // Exact match or contains key words
  if (n1.includes(n2) || n2.includes(n1)) {
    return true;
  }

  // Check if they share the same primary keywords
  const keywords1 = n1.split(" ");
  const keywords2 = n2.split(" ");
  const commonKeywords = keywords1.filter((k) => keywords2.includes(k)).length;

  return commonKeywords >= 2;
}

/**
 * Get admin email from users table
 */
async function getAdminEmail(): Promise<string> {
  const { data, error } = await supabase
    .from("users")
    .select("email")
    .eq("role", "admin")
    .limit(1)
    .single();

  if (error) {
    console.error("Error fetching admin email:", error);
    return "admin@tutech.tn";
  }

  return data?.email || "admin@tutech.tn";
}

/**
 * Send email alerts to admin
 * In production, replace with real email service (SendGrid, Brevo, etc.)
 */
async function sendAlerts(
  adminEmail: string,
  alerts: PriceAlert[]
): Promise<void> {
  const emailBody = generateEmailBody(alerts);

  console.log(`📧 Sending price alert email to ${adminEmail}`);
  console.log("Email Body:", emailBody);

  // Log email sent action
  for (const alert of alerts) {
    await logAgentAction(
      "price_ninja",
      "email_sent",
      null,
      alert.product_id,
      {
        recipient: adminEmail,
        competitor: alert.competitor_name,
        price_difference: alert.price_difference,
        percentage_difference: alert.percentage_difference,
      }
    );
  }

  // TODO: Integrate with actual email service
  // Example with Supabase (requires email extension):
  // const { error } = await supabase.functions.invoke('send-email', {
  //   body: {
  //     to: adminEmail,
  //     subject: '🥷 Price Ninja Alert',
  //     html: emailBody
  //   }
  // });
}

/**
 * Generate HTML email body for price alerts
 */
function generateEmailBody(alerts: PriceAlert[]): string {
  const rows = alerts
    .map(
      (alert) => `
    <tr>
      <td style="padding: 12px; border-bottom: 1px solid #e0e0e0; font-weight: 500;">${alert.product_name}</td>
      <td style="padding: 12px; border-bottom: 1px solid #e0e0e0;">${alert.our_price.toFixed(3)} DT</td>
      <td style="padding: 12px; border-bottom: 1px solid #e0e0e0;">${alert.competitor_name}</td>
      <td style="padding: 12px; border-bottom: 1px solid #e0e0e0; color: #e74c3c; font-weight: 600;">${alert.competitor_price.toFixed(3)} DT</td>
      <td style="padding: 12px; border-bottom: 1px solid #e0e0e0;">
        <span style="background-color: #fee; color: #c0392b; padding: 4px 8px; border-radius: 4px; font-weight: 600;">
          -${alert.percentage_difference.toFixed(1)}%
        </span>
      </td>
    </tr>
  `
    )
    .join("");

  const totalAffected = alerts.length;
  const averageDifference = (alerts.reduce((sum, a) => sum + a.percentage_difference, 0) / totalAffected).toFixed(1);

  return `
    <div style="font-family: Arial, sans-serif; max-width: 700px; margin: 0 auto; background-color: #ffffff;">
      <!-- Header -->
      <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px 20px; text-align: center; border-radius: 8px 8px 0 0;">
        <h1 style="color: #ffffff; margin: 0; font-size: 28px;">🥷 Alerte Prix Compétitifs - Price Ninja</h1>
        <p style="color: #f0f0f0; margin: 10px 0 0 0; font-size: 14px;">Rapport d'analyse concurrentielle</p>
      </div>

      <!-- Alert Summary -->
      <div style="background-color: #fff3cd; border-left: 4px solid #ffc107; padding: 20px; margin: 20px;">
        <h3 style="margin: 0 0 10px 0; color: #856404;">⚠️ Action Requise</h3>
        <p style="margin: 0; color: #856404; line-height: 1.6;">
          <strong>${totalAffected}</strong> produit(s) de votre catalogue sont actuellement proposés à des prix significativement inférieurs chez vos concurrents.
          <br>Écart moyen constaté : <strong>${averageDifference}%</strong>
        </p>
      </div>

      <!-- Main Content -->
      <div style="padding: 0 20px 20px 20px;">
        <h2 style="color: #333; font-size: 20px; margin-bottom: 15px;">📊 Détails des Produits Concernés</h2>
        
        <table style="width: 100%; border-collapse: collapse; background-color: #ffffff; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
          <thead>
            <tr style="background-color: #f8f9fa;">
              <th style="padding: 12px; text-align: left; border-bottom: 2px solid #dee2e6; color: #495057; font-weight: 600;">Produit</th>
              <th style="padding: 12px; text-align: left; border-bottom: 2px solid #dee2e6; color: #495057; font-weight: 600;">Notre Prix</th>
              <th style="padding: 12px; text-align: left; border-bottom: 2px solid #dee2e6; color: #495057; font-weight: 600;">Concurrent</th>
              <th style="padding: 12px; text-align: left; border-bottom: 2px solid #dee2e6; color: #495057; font-weight: 600;">Prix Concurrent</th>
              <th style="padding: 12px; text-align: left; border-bottom: 2px solid #dee2e6; color: #495057; font-weight: 600;">Écart</th>
            </tr>
          </thead>
          <tbody>
            ${rows}
          </tbody>
        </table>

        <!-- Recommendations -->
        <div style="background-color: #e8f4f8; border-left: 4px solid #17a2b8; padding: 20px; margin-top: 30px; border-radius: 4px;">
          <h3 style="margin: 0 0 10px 0; color: #0c5460;">💡 Recommandations</h3>
          <ul style="margin: 10px 0; padding-left: 20px; color: #0c5460; line-height: 1.8;">
            <li>Analysez la stratégie de prix de vos concurrents pour ces produits</li>
            <li>Évaluez la possibilité d'ajuster vos tarifs pour rester compétitif</li>
            <li>Vérifiez la qualité et la valeur ajoutée de vos produits</li>
            <li>Envisagez des promotions ciblées ou des offres groupées</li>
          </ul>
        </div>
      </div>

      <!-- Footer -->
      <div style="background-color: #f8f9fa; padding: 20px; text-align: center; border-radius: 0 0 8px 8px; margin-top: 20px;">
        <p style="margin: 0; color: #6c757d; font-size: 13px;">
          <strong>Date du rapport :</strong> ${new Date().toLocaleString('fr-FR', { dateStyle: 'full', timeStyle: 'short' })}
        </p>
        <p style="margin: 10px 0 0 0; color: #6c757d; font-size: 12px;">
          Généré automatiquement par Price Ninja Agent | TUTECH E-Commerce
        </p>
      </div>
    </div>
  `;
}

/**
 * Log agent action to agent_logs table
 */
async function logAgentAction(
  agentName: string,
  actionType: string,
  userId: string | null,
  productId: string | null,
  metadata: any
): Promise<void> {
  const { error } = await supabase.from("agent_logs").insert({
    agent_name: agentName,
    action_type: actionType,
    user_id: userId,
    product_id: productId,
    message: `${agentName}: ${actionType}`,
    metadata: metadata,
  });

  if (error) {
    console.error("Error logging agent action:", error);
  }
}

// ============================================================================
// HTTP HANDLER
// ============================================================================
serve(async (req) => {
  try {
    if (req.method === "POST" || req.method === "GET") {
      const result = await priceNinjaAgent();
      return new Response(JSON.stringify(result), {
        headers: { "Content-Type": "application/json" },
        status: result.success ? 200 : 400,
      });
    }

    return new Response("Method Not Allowed", { status: 405 });
  } catch (error) {
    console.error("Handler error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
});
