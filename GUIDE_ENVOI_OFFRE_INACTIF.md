# 📧 Guide d'Utilisation - Envoi d'Offre Utilisateur Inactif

## Vue d'ensemble

Ce script permet d'envoyer un email personnalisé avec une offre spéciale à un utilisateur inactif spécifique (dans ce cas : **ahmedala.moussa@ensi-uma.tn**).

---

## 🎯 Fonctionnalités

- ✅ Détection automatique du nombre de jours d'inactivité
- ✅ Récupération automatique d'un code promo actif
- ✅ Email HTML personnalisé et professionnel
- ✅ Logging dans la base de données (table `agent_logs`)
- ✅ Message entièrement en français

---

## 📋 Prérequis

### 1. Service d'Email en Marche

Le service d'email doit être démarré sur le port 3001 :

```powershell
# Dans le dossier email-service
cd email-service
npm install
node server.js
```

Vous devriez voir :
```
✅ Serveur SMTP prêt à envoyer des emails
📧 Email Service listening on port 3001
```

### 2. Variables d'Environnement

Assurez-vous que votre fichier `.env` dans `email-service/` contient :

```env
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=votre-email@gmail.com
SMTP_PASS=votre-mot-de-passe-app
```

### 3. Utilisateur dans la Base de Données

L'utilisateur `ahmedala.moussa@ensi-uma.tn` doit exister dans la table `users` de Supabase.

---

## 🚀 Utilisation

### Méthode 1 : Exécution Directe avec Deno

```powershell
# Depuis le dossier racine du projet
deno run --allow-net --allow-env backend/send_inactive_user_offer.ts
```

### Méthode 2 : Via Supabase Edge Functions

Si vous avez déployé le script comme Edge Function :

```powershell
supabase functions deploy send-inactive-user-offer
```

Puis appeler via l'URL :
```
POST https://your-project.supabase.co/functions/v1/send-inactive-user-offer
```

---

## 📧 Contenu de l'Email

L'email envoyé contient :

1. **En-tête personnalisé** avec un gradient élégant
2. **Message de bienvenue** avec le nom de l'utilisateur
3. **Nombre de jours d'inactivité** calculé automatiquement
4. **Code promo exclusif** avec le pourcentage de réduction
5. **Liste des avantages** de revenir sur TUTECH
6. **Bouton Call-to-Action** pour visiter la boutique
7. **Footer professionnel** avec informations de contact

---

## 🎨 Personnalisation

Pour modifier le destinataire, éditez la ligne 18 du fichier `send_inactive_user_offer.ts` :

```typescript
const targetEmail = "ahmedala.moussa@ensi-uma.tn"; // Modifier ici
```

Pour personnaliser le message, modifiez la fonction `generatePersonalizedOfferEmail()` à partir de la ligne 104.

---

## 📊 Résultat Attendu

Après exécution, vous verrez :

```
📧 Envoi d'offre à l'utilisateur inactif...

👤 Utilisateur : Ahmed Ala Moussa
📅 Dernier login : 2025-12-10T10:30:00Z
⏰ Jours d'inactivité : 57

✅ Email envoyé avec succès!
📬 Message ID : <message-id@gmail.com>

📊 Résultat final:
{
  "success": true,
  "message": "Email envoyé avec succès",
  "recipient": "ahmedala.moussa@ensi-uma.tn",
  "discount_code": "COMEBACK15"
}
```

---

## ✅ Vérifications

### 1. Email Reçu
Vérifiez que l'email est bien arrivé dans la boîte de réception de **ahmedala.moussa@ensi-uma.tn**.

### 2. Log dans la Base de Données
Consultez la table `agent_logs` dans Supabase :

```sql
SELECT * FROM agent_logs 
WHERE agent_name = 'manual_recovery' 
ORDER BY created_at DESC 
LIMIT 1;
```

### 3. Service d'Email
Consultez les logs du serveur email (terminal où `node server.js` tourne).

---

## 🐛 Dépannage

### Erreur : "Utilisateur non trouvé"
➡️ L'email n'existe pas dans la table `users`. Ajoutez-le manuellement :

```sql
INSERT INTO users (email, full_name, role, created_at, last_login)
VALUES (
  'ahmedala.moussa@ensi-uma.tn',
  'Ahmed Ala Moussa',
  'customer',
  NOW() - INTERVAL '60 days',
  NOW() - INTERVAL '60 days'
);
```

### Erreur : "Email service error"
➡️ Le service d'email n'est pas démarré. Lancez-le :
```powershell
cd email-service
node server.js
```

### Erreur : "SMTP connection failed"
➡️ Vérifiez vos identifiants SMTP dans le fichier `.env`.

---

## 📝 Notes Importantes

- ✅ **L'email est formaté en HTML** pour un rendu professionnel
- ✅ **Le code promo est récupéré automatiquement** depuis la table `discount_codes`
- ✅ **L'action est loggée** pour traçabilité
- ✅ **Le message est en français** et personnalisé

---

## 🔗 Fichiers Associés

- `backend/send_inactive_user_offer.ts` - Script principal
- `email-service/server.js` - Service d'envoi d'emails
- `ADD_TEST_USER.sql` - Pour créer des utilisateurs de test

---

## 💡 Améliorations du Price Ninja Agent

Le message du **Price Ninja Agent** a également été amélioré avec :

✅ Design moderne avec gradient et couleurs attractives  
✅ Tableau structuré et professionnel  
✅ Résumé des alertes avec statistiques  
✅ Recommandations d'actions concrètes  
✅ Formatage en français avec date localisée  

---

## 📞 Support

Pour toute question ou problème, consultez :
- Documentation principale : `START_HERE.md`
- Structure du projet : `PROJECT_STRUCTURE.md`
- Configuration : `SETUP.md`

---

**Créé avec ❤️ pour TUTECH E-Commerce**
