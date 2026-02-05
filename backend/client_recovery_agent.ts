// ============================================================================
// CLIENT RECOVERY AGENT - Edge Function
// ============================================================================
// Purpose: Detect inactive users and send personalized re-engagement messages with discounts
// Runs via: Manual trigger (dashboard button) or scheduled job
//
// Logic:
// 1. Fetch users with no login/order activity for X days
// 2. For each inactive user:
//    - Generate friendly, personalized message
//    - Include discount code
//    - Send email
// 3. Log all actions
// ============================================================================

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const supabase = createClient(supabaseUrl, supabaseKey);

// ============================================================================
// TYPES
// ============================================================================
interface InactiveUser {
  id: string;
  email: string;
  full_name: string;
  last_login: string | null;
  days_inactive: number;
  total_spent: number;
}

interface RecoveryMessage {
  user_id: string;
  email: string;
  full_name: string;
  message: string;
  discount_code: string;
  discount_percent: number;
}

// ============================================================================
// MESSAGE TEMPLATES
// ============================================================================
// These are friendly, casual messages for re-engagement

const RECOVERY_MESSAGES = [
  (name: string, daysInactive: number) => `
Hi ${name},

We noticed you haven't visited us in a while, and we miss you! 👋

It's been ${daysInactive} days since we last saw you, and we have some amazing new arrivals in our clothing collection.

Here's a little something to welcome you back:
**Use code: {{DISCOUNT_CODE}} for {{DISCOUNT_PERCENT}}% off your next purchase**

Whether you're looking for a fresh t-shirt, stylish jeans, or anything else—we've got you covered.

Come check out what's new!

Cheers,
The TUTECH Team 🛍️
`,

  (name: string, daysInactive: number) => `
Hey ${name}! 

Where have you been? We haven't seen you in {{DAYS_INACTIVE}} days! 😢

We just restocked some of your favorite categories, and we think you'll love what we've added.

As a thank you for sticking with us, here's an exclusive offer:
**{{DISCOUNT_PERCENT}}% OFF with code: {{DISCOUNT_CODE}}**

Valid for the next 30 days. Come back and shop with us!

See you soon,
TUTECH Crew 🎉
`,

  (name: string, daysInactive: number) => `
${name}, it's been a minute! ⏰

We've been busy adding new styles to our collection, and we'd love to have you back.

Remember that {{PRODUCT_CATEGORY}} you liked? We have fresh stock!

Don't forget—we've got a special gift for you:
**{{DISCOUNT_PERCENT}}% discount code: {{DISCOUNT_CODE}}**

Just for coming back. 🎁

Shop now,
Your TUTECH Friends ✨
`,
];

// ============================================================================
// MAIN FUNCTION
// ============================================================================
async function clientRecoveryAgent() {
  console.log("🔄 Client Recovery Agent Starting...");

  try {
    // Get inactivity threshold from config
    const inactivityDays = await getConfigValue(
      "client_recovery",
      "inactivity_days",
      30
    );
    const discountPercent = await getConfigValue(
      "client_recovery",
      "discount_percent",
      10
    );

    console.log(
      `Inactivity threshold: ${inactivityDays} days, Discount: ${discountPercent}%`
    );

    // Find inactive users
    const inactiveUsers = await findInactiveUsers(inactivityDays);

    if (inactiveUsers.length === 0) {
      console.log("No inactive users found");
      await logAgentAction("client_recovery", "scan_complete", null, null, {
        inactive_users_found: 0,
        timestamp: new Date().toISOString(),
      });

      return { success: true, message: "No inactive users found", count: 0 };
    }

    console.log(`Found ${inactiveUsers.length} inactive users`);

    // Get discount code
    const discountCode = await getDiscountCode(discountPercent);

    // Generate and send recovery messages
    const recoveryMessages: RecoveryMessage[] = [];
    for (const user of inactiveUsers) {
      const message = generateRecoveryMessage(user, discountCode.code);

      recoveryMessages.push({
        user_id: user.id,
        email: user.email,
        full_name: user.full_name,
        message: message,
        discount_code: discountCode.code,
        discount_percent: discountCode.discount_percent,
      });

      // Send email
      await sendRecoveryEmail(user.email, user.full_name, message);

      // Log the action
      await logAgentAction("client_recovery", "message_sent", user.id, null, {
        email: user.email,
        discount_code: discountCode.code,
        days_inactive: user.days_inactive,
        total_spent: user.total_spent,
      });
    }

    // Log overall run
    await logAgentAction("client_recovery", "scan_complete", null, null, {
      inactive_users_found: inactiveUsers.length,
      messages_sent: recoveryMessages.length,
      discount_code: discountCode.code,
      inactivity_days: inactivityDays,
      timestamp: new Date().toISOString(),
    });

    return {
      success: true,
      message: `Sent recovery messages to ${recoveryMessages.length} inactive users`,
      count: recoveryMessages.length,
      messages: recoveryMessages,
    };
  } catch (error) {
    console.error("Client Recovery Agent Error:", error);
    await logAgentAction("client_recovery", "error", null, null, {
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
 * Find users inactive for more than X days
 */
async function findInactiveUsers(inactivityDays: number): Promise<InactiveUser[]> {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - inactivityDays);

  // Fetch users with inactivity info
  const { data, error } = await supabase.rpc("get_inactive_users", {
    inactivity_days: inactivityDays,
  });

  if (error) {
    console.error("Error fetching inactive users:", error);
    return [];
  }

  return data || [];
}

/**
 * Fallback if RPC doesn't exist - query directly
 */
async function findInactiveUsersDirectQuery(
  inactivityDays: number
): Promise<InactiveUser[]> {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - inactivityDays);

  const { data: users, error: usersError } = await supabase
    .from("users")
    .select("id, email, full_name, last_login")
    .eq("role", "customer")
    .lt("last_login", cutoffDate.toISOString());

  if (usersError) {
    console.error("Error fetching users:", usersError);
    return [];
  }

  // Enrich with spending data
  const inactiveUsers: InactiveUser[] = [];

  for (const user of users || []) {
    const { data: orders, error: ordersError } = await supabase
      .from("orders")
      .select("total_price")
      .eq("user_id", user.id);

    const totalSpent = (orders || []).reduce(
      (sum, order) => sum + parseFloat(order.total_price),
      0
    );

    const daysInactive = Math.floor(
      (Date.now() - new Date(user.last_login).getTime()) / (1000 * 60 * 60 * 24)
    );

    inactiveUsers.push({
      id: user.id,
      email: user.email,
      full_name: user.full_name || "Valued Customer",
      last_login: user.last_login,
      days_inactive: daysInactive,
      total_spent: totalSpent,
    });
  }

  return inactiveUsers;
}

/**
 * Get discount code for recovery
 */
async function getDiscountCode(
  discountPercent: number
): Promise<{ code: string; discount_percent: number }> {
  const { data, error } = await supabase
    .from("discount_codes")
    .select("code, discount_percent")
    .eq("discount_percent", discountPercent)
    .gt("valid_until", new Date().toISOString())
    .limit(1)
    .single();

  if (error || !data) {
    console.warn("No active discount code found, using default");
    return { code: "COMEBACK10", discount_percent: 10 };
  }

  return data;
}

/**
 * Generate personalized recovery message
 */
function generateRecoveryMessage(user: InactiveUser, discountCode: string): string {
  // Select random template
  const templateIndex = Math.floor(Math.random() * RECOVERY_MESSAGES.length);
  const template = RECOVERY_MESSAGES[templateIndex];

  let message = template(user.full_name, user.days_inactive);

  // Replace placeholders
  message = message
    .replace(/{{DAYS_INACTIVE}}/g, user.days_inactive.toString())
    .replace(/{{DISCOUNT_CODE}}/g, discountCode)
    .replace(/{{DISCOUNT_PERCENT}}/g, "10")
    .replace(/{{PRODUCT_CATEGORY}}/g, "clothing");

  return message;
}

/**
 * Send recovery email to user
 */
async function sendRecoveryEmail(
  email: string,
  name: string,
  message: string
): Promise<void> {
  const htmlBody = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
        <h1 style="color: #333; margin-top: 0;">Welcome Back, ${name}! 🎉</h1>
        <div style="white-space: pre-line; color: #555; line-height: 1.6;">
${message}
        </div>
      </div>
      <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; color: #999; font-size: 0.9em;">
        <p>TUTECH - Your Favorite Clothing Store</p>
        <p>This offer is valid for 30 days. Use it wisely!</p>
      </div>
    </div>
  `;

  console.log(`📧 Sending recovery email to ${email}`);

  // TODO: Integrate with actual email service
  // Example with SendGrid or Brevo API call
  // const response = await fetch('https://api.brevo.com/v3/smtp/email', {
  //   method: 'POST',
  //   headers: {
  //     'api-key': Deno.env.get('BREVO_API_KEY')!,
  //     'Content-Type': 'application/json',
  //   },
  //   body: JSON.stringify({
  //     to: [{ email: email, name: name }],
  //     sender: { email: 'noreply@tutech.tn', name: 'TUTECH' },
  //     subject: 'Welcome Back! 🎉 Special Offer Inside',
  //     htmlContent: htmlBody,
  //   }),
  // });
}

/**
 * Get configuration value
 */
async function getConfigValue(
  agentName: string,
  configKey: string,
  defaultValue: number
): Promise<number> {
  const { data, error } = await supabase
    .from("agent_config")
    .select("config_value")
    .eq("agent_name", agentName)
    .eq("config_key", configKey)
    .limit(1)
    .single();

  if (error || !data) {
    console.warn(
      `Config not found for ${agentName}.${configKey}, using default: ${defaultValue}`
    );
    return defaultValue;
  }

  return parseInt(data.config_value);
}

/**
 * Log agent action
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
      const result = await clientRecoveryAgent();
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
