// ============================================================================
// SCRIPT D'ENVOI D'OFFRE POUR UTILISATEUR INACTIF
// ============================================================================
// Purpose: Envoyer un email personnalisé avec une offre spéciale à un utilisateur inactif
// Usage: Exécuter manuellement pour cibler un utilisateur spécifique
// ============================================================================

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const supabase = createClient(supabaseUrl, supabaseKey);

// Configuration de l'email service
const EMAIL_SERVICE_URL = "http://localhost:3001/send-email";

// ============================================================================
// FONCTION PRINCIPALE
// ============================================================================
async function sendInactiveUserOffer() {
  console.log("📧 Envoi d'offre à l'utilisateur inactif...\n");

  const targetEmail = "ahmedala.moussa@ensi-uma.tn";
  
  try {
    // Vérifier si l'utilisateur existe
    const { data: user, error: userError } = await supabase
      .from("users")
      .select("id, email, full_name, last_login, created_at")
      .eq("email", targetEmail)
      .single();

    if (userError || !user) {
      console.error("❌ Utilisateur non trouvé dans la base de données");
      return { success: false, message: "Utilisateur non trouvé" };
    }

    // Calculer les jours d'inactivité
    const lastActivity = user.last_login || user.created_at;
    const daysInactive = Math.floor(
      (Date.now() - new Date(lastActivity).getTime()) / (1000 * 60 * 60 * 24)
    );

    console.log(`👤 Utilisateur : ${user.full_name || targetEmail}`);
    console.log(`📅 Dernier login : ${lastActivity}`);
    console.log(`⏰ Jours d'inactivité : ${daysInactive}\n`);

    // Récupérer un code promo actif
    const { data: discountCode, error: discountError } = await supabase
      .from("discount_codes")
      .select("code, discount_percent")
      .gt("valid_until", new Date().toISOString())
      .order("discount_percent", { ascending: false })
      .limit(1)
      .single();

    const promoCode = discountCode?.code || "COMEBACK15";
    const promoPercent = discountCode?.discount_percent || 15;

    // Générer le message email personnalisé
    const emailSubject = `🎁 ${user.full_name || "Cher client"}, une offre exclusive rien que pour vous !`;
    
    const emailHTML = generatePersonalizedOfferEmail(
      user.full_name || "Cher client",
      daysInactive,
      promoCode,
      promoPercent
    );

    // Envoyer l'email via le service d'email
    const emailResponse = await fetch(EMAIL_SERVICE_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        to: targetEmail,
        subject: emailSubject,
        html: emailHTML,
        agentType: "manual_recovery",
      }),
    });

    if (!emailResponse.ok) {
      const errorData = await emailResponse.json();
      throw new Error(`Email service error: ${errorData.error}`);
    }

    const emailResult = await emailResponse.json();
    console.log("✅ Email envoyé avec succès!");
    console.log(`📬 Message ID : ${emailResult.messageId}\n`);

    // Logger l'action dans agent_logs
    await supabase.from("agent_logs").insert({
      agent_name: "manual_recovery",
      action_type: "inactive_user_offer",
      user_id: user.id,
      product_id: null,
      message: `Offre spéciale envoyée à ${targetEmail}`,
      metadata: {
        email: targetEmail,
        discount_code: promoCode,
        discount_percent: promoPercent,
        days_inactive: daysInactive,
        timestamp: new Date().toISOString(),
      },
    });

    return {
      success: true,
      message: "Email envoyé avec succès",
      recipient: targetEmail,
      discount_code: promoCode,
    };
  } catch (error) {
    console.error("❌ Erreur lors de l'envoi:", error);
    return { success: false, message: error.message };
  }
}

// ============================================================================
// GÉNÉRATION DU MESSAGE EMAIL PERSONNALISÉ
// ============================================================================
function generatePersonalizedOfferEmail(
  userName: string,
  daysInactive: number,
  promoCode: string,
  promoPercent: number
): string {
  return `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Offre Exclusive TUTECH</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Arial, sans-serif; background-color: #f4f4f4;">
  <div style="max-width: 600px; margin: 30px auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.15);">
    
    <!-- Header avec gradient -->
    <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 30px; text-align: center;">
      <h1 style="color: #ffffff; margin: 0; font-size: 32px; font-weight: 700;">
        🎉 Vous nous manquez, ${userName} !
      </h1>
      <p style="color: #f0f0f0; margin: 15px 0 0 0; font-size: 16px; font-weight: 300;">
        Une offre spéciale vous attend
      </p>
    </div>

    <!-- Corps du message -->
    <div style="padding: 40px 30px;">
      <p style="color: #333; font-size: 16px; line-height: 1.8; margin: 0 0 20px 0;">
        Bonjour <strong>${userName}</strong>,
      </p>
      
      <p style="color: #555; font-size: 15px; line-height: 1.8; margin: 0 0 20px 0;">
        Cela fait maintenant <strong>${daysInactive} jours</strong> que nous ne vous avons pas vu sur notre boutique en ligne TUTECH, et votre absence se fait ressentir ! 😢
      </p>

      <p style="color: #555; font-size: 15px; line-height: 1.8; margin: 0 0 30px 0;">
        Pour vous remercier de votre fidélité et vous encourager à revenir, nous avons préparé une offre exclusive <strong>rien que pour vous</strong> :
      </p>

      <!-- Carte de l'offre -->
      <div style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); border-radius: 10px; padding: 30px; text-align: center; margin: 30px 0;">
        <div style="background-color: rgba(255,255,255,0.95); border-radius: 8px; padding: 25px; display: inline-block;">
          <p style="color: #333; font-size: 14px; margin: 0 0 10px 0; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">
            🎁 Code Promo Exclusif
          </p>
          <p style="color: #667eea; font-size: 36px; font-weight: 800; margin: 0; letter-spacing: 3px;">
            ${promoCode}
          </p>
          <p style="color: #f5576c; font-size: 24px; font-weight: 700; margin: 10px 0 0 0;">
            -${promoPercent}% de réduction
          </p>
        </div>
      </div>

      <!-- Avantages -->
      <div style="background-color: #f8f9fa; border-left: 4px solid #667eea; padding: 20px; margin: 30px 0; border-radius: 4px;">
        <h3 style="color: #333; margin: 0 0 15px 0; font-size: 18px;">
          ✨ Ce qui vous attend sur TUTECH :
        </h3>
        <ul style="color: #555; font-size: 15px; line-height: 2; margin: 0; padding-left: 20px;">
          <li>Des <strong>nouveautés exclusives</strong> ajoutées chaque semaine</li>
          <li>Une sélection de <strong>vêtements tendance</strong> à prix attractifs</li>
          <li>Livraison rapide partout en Tunisie 🇹🇳</li>
          <li>Service client réactif et à votre écoute</li>
        </ul>
      </div>

      <p style="color: #555; font-size: 15px; line-height: 1.8; margin: 20px 0;">
        Cette offre est <strong>valable pendant 30 jours</strong> - profitez-en vite pour renouveler votre garde-robe avec style !
      </p>

      <!-- Bouton CTA -->
      <div style="text-align: center; margin: 40px 0 30px 0;">
        <a href="#" style="display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #ffffff; text-decoration: none; padding: 16px 50px; border-radius: 50px; font-size: 16px; font-weight: 600; box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4); transition: transform 0.2s;">
          🛍️ Découvrir les nouveautés
        </a>
      </div>

      <p style="color: #666; font-size: 14px; line-height: 1.6; margin: 30px 0 0 0; text-align: center;">
        À très bientôt sur TUTECH ! 💙
      </p>
    </div>

    <!-- Footer -->
    <div style="background-color: #f8f9fa; padding: 25px 30px; text-align: center; border-top: 1px solid #e0e0e0;">
      <p style="color: #999; font-size: 13px; margin: 0 0 10px 0;">
        <strong>TUTECH E-Commerce</strong> - Votre boutique de vêtements en ligne
      </p>
      <p style="color: #aaa; font-size: 12px; margin: 0;">
        📧 Contact : support@tutech.tn | 📞 +216 XX XXX XXX
      </p>
      <p style="color: #ccc; font-size: 11px; margin: 15px 0 0 0;">
        Cet email a été généré automatiquement par notre système de fidélisation client.
      </p>
    </div>
  </div>
</body>
</html>
  `;
}

// ============================================================================
// EXÉCUTION
// ============================================================================
if (import.meta.main) {
  const result = await sendInactiveUserOffer();
  console.log("\n📊 Résultat final:");
  console.log(JSON.stringify(result, null, 2));
  Deno.exit(result.success ? 0 : 1);
}
