// ============================================================================
// SERVICE D'ENVOI D'EMAILS - TUTECH AGENTS
// ============================================================================
// Serveur Express simple qui envoie des emails via Gmail SMTP
// Port: 3001
// ============================================================================

require('dotenv').config();
const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Configuration du transporteur SMTP Gmail
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_SERVER,
  port: parseInt(process.env.SMTP_PORT),
  secure: false, // true pour port 465, false pour autres ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// Vérifier la connexion SMTP au démarrage
transporter.verify((error, success) => {
  if (error) {
    console.error('❌ Erreur de connexion SMTP:', error);
  } else {
    console.log('✅ Serveur SMTP prêt à envoyer des emails');
  }
});

// ============================================================================
// API ENDPOINT: POST /send-email
// ============================================================================
app.post('/send-email', async (req, res) => {
  try {
    const { to, subject, text, html, agentType } = req.body;

    if (!to || !subject || (!text && !html)) {
      return res.status(400).json({
        success: false,
        error: 'Paramètres manquants: to, subject, text ou html requis',
      });
    }

    // Options de l'email
    const mailOptions = {
      from: `"TUTECH E-Commerce 🛍️" <${process.env.SMTP_USER}>`,
      to: to,
      subject: subject,
      text: text,
      html: html || text.replace(/\n/g, '<br>'),
    };

    // Envoyer l'email
    const info = await transporter.sendMail(mailOptions);

    console.log(`✅ Email envoyé à ${to} - ID: ${info.messageId}`);

    res.json({
      success: true,
      messageId: info.messageId,
      recipient: to,
      agent: agentType,
    });
  } catch (error) {
    console.error('❌ Erreur envoi email:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// ============================================================================
// API ENDPOINT: POST /send-bulk-emails
// ============================================================================
app.post('/send-bulk-emails', async (req, res) => {
  try {
    const { emails } = req.body; // Array of { to, subject, text, html }

    if (!emails || !Array.isArray(emails) || emails.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Paramètre "emails" (array) requis',
      });
    }

    const results = [];
    let successCount = 0;
    let errorCount = 0;

    for (const emailData of emails) {
      try {
        const mailOptions = {
          from: `"TUTECH E-Commerce 🛍️" <${process.env.SMTP_USER}>`,
          to: emailData.to,
          subject: emailData.subject,
          text: emailData.text,
          html: emailData.html || emailData.text.replace(/\n/g, '<br>'),
        };

        const info = await transporter.sendMail(mailOptions);
        results.push({
          to: emailData.to,
          success: true,
          messageId: info.messageId,
        });
        successCount++;
        console.log(`✅ Email envoyé à ${emailData.to}`);
      } catch (error) {
        results.push({
          to: emailData.to,
          success: false,
          error: error.message,
        });
        errorCount++;
        console.error(`❌ Erreur pour ${emailData.to}:`, error.message);
      }

      // Petit délai entre chaque email pour éviter le rate limiting
      await new Promise((resolve) => setTimeout(resolve, 500));
    }

    res.json({
      success: true,
      total: emails.length,
      successCount,
      errorCount,
      results,
    });
  } catch (error) {
    console.error('❌ Erreur envoi bulk:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// ============================================================================
// HEALTH CHECK
// ============================================================================
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    service: 'TUTECH Email Service',
    smtp: process.env.SMTP_USER,
  });
});

// ============================================================================
// DÉMARRAGE DU SERVEUR
// ============================================================================
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log('');
  console.log('📧 ======================================');
  console.log('   TUTECH EMAIL SERVICE - DÉMARRÉ');
  console.log('📧 ======================================');
  console.log(`   Port: ${PORT}`);
  console.log(`   SMTP: ${process.env.SMTP_USER}`);
  console.log('   API: http://localhost:' + PORT);
  console.log('📧 ======================================');
  console.log('');
});
