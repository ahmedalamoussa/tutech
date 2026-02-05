# 🎬 GUIDE DE DÉMO - AGENTS IA TUTECH

## 📋 Vue d'ensemble

Ce guide montre comment **démontrer les deux agents IA** :
- **🥷 Price Ninja** : Détecte quand les concurrents ont des prix plus bas et envoie des alertes
- **🔄 Client Recovery** : Récupère les clients inactifs avec des codes promo

---

## 🥷 DÉMO 1 : PRICE NINJA AGENT

### Scénario
Vous ajoutez un **"Jean Bleu Zara Style Taille 40"** à **100 DT** dans votre catalogue.
L'agent détecte que **Nalouti Store** vend le même produit à **60 DT** (40% moins cher).
L'agent vous envoie un email d'alerte.

### 📝 Étapes

#### 1. Ajouter les données de test
1. Ouvrir **Supabase SQL Editor** : https://supabase.com/dashboard/project/wafnwykwwkijiokuuebx/editor
2. Le SQL est déjà copié dans votre presse-papier, coller avec **Ctrl+V**
3. Cliquer sur **"Run"** ou **F5**

Le SQL ajoute :
- ✅ Jean Bleu dans votre catalogue TUTECH (100 DT)
- ✅ Même jean chez Nalouti Store (60 DT = 40% discount)
- ✅ Autres concurrents (Zara, H&M, Mango)

#### 2. Lancer l'agent depuis le dashboard
1. Aller sur **http://localhost:3000/admin** (login : admin@tutech.tn / admin123)
2. Scroller vers **"🤖 AI Agents Control"**
3. Cliquer sur **"Run Agent"** sous **🥷 Price Ninja**
4. Attendre 2-3 secondes...

#### 3. Voir les résultats

L'agent va afficher plusieurs **ALERTES PRIX** dont :

```
🥷 ALERTE PRIX #1

Notre produit: Jean Bleu Zara Style Taille 40 (100DT)
Concurrent: Nalouti Store - Jean Bleu Délavé Taille 40 (60DT)
💰 Économie pour client: 40.0%

📧 Email envoyé à admin@tutech.tn:
"⚠️ Nalouti Store vend Jean Bleu Délavé Taille 40 à 60DT 
(vs notre Jean Bleu Zara Style Taille 40 à 100DT). 
Différence: -40.0%! Vérifie tes choix stp!"
```

### 🎯 Points clés de la démo

- ✅ L'agent compare **automatiquement** tous vos produits avec les concurrents
- ✅ Alerte uniquement si différence ≥ **15%**
- ✅ Génère un **email simulé** avec tous les détails
- ✅ Enregistre l'action dans **agent_logs** pour traçabilité

---

## 🔄 DÉMO 2 : CLIENT RECOVERY AGENT

### Scénario
Vos clients **customer1@example.com** et **customer2@example.com** n'ont pas acheté depuis **30+ jours**.
L'agent leur envoie un email avec le code promo **COMEBACK10** (10% de réduction).

### 📝 Étapes

#### 1. Vérifier les clients inactifs
Les clients de test ont déjà des commandes datant de plus de 30 jours (voir DATABASE_SCHEMA_CLEAN.sql).

#### 2. Lancer l'agent
1. Sur **http://localhost:3000/admin**
2. Cliquer sur **"Run Agent"** sous **🔄 Client Recovery**
3. Attendre 2-3 secondes...

#### 3. Voir les résultats

L'agent va afficher plusieurs **EMAILS RECOVERY** :

```
🔄 EMAIL RECOVERY #1

Client: Customer One (customer1@example.com)

📧 Email envoyé à customer1@example.com:
"Bonjour Customer One, on t'a manqué! 🎁 
Utilise le code COMEBACK10 pour 10% de réduction 
sur ta prochaine commande!"
```

### 🎯 Points clés de la démo

- ✅ Détecte clients **inactifs depuis 30+ jours**
- ✅ Génère un **code promo automatique** (COMEBACK10)
- ✅ Email personnalisé avec le **nom du client**
- ✅ Enregistre dans **agent_logs**

---

## 📊 Vérifier les logs des agents

1. Aller sur **http://localhost:3000/admin/agents**
2. Voir **toutes les actions** des agents avec timestamp
3. Filtrer par agent (price_ninja ou client_recovery)

---

## 🔧 Configuration des agents

### Seuils configurables

Dans la table **agent_config** :

```sql
-- Changer le seuil d'alerte prix (défaut: 15%)
UPDATE agent_config 
SET config_value = '20' 
WHERE agent_name = 'price_ninja' 
AND config_key = 'price_difference_threshold';

-- Changer le délai d'inactivité (défaut: 30 jours)
UPDATE agent_config 
SET config_value = '45' 
WHERE agent_name = 'client_recovery' 
AND config_key = 'inactivity_days';

-- Changer le % de discount (défaut: 10%)
UPDATE agent_config 
SET config_value = '15' 
WHERE agent_name = 'client_recovery' 
AND config_key = 'discount_percent';
```

---

## 🎥 Script de présentation

### Pour Price Ninja :
> "Regardez, j'ai ajouté un jean bleu à 100 dinars. L'agent Price Ninja scanne 
> automatiquement les prix concurrents. Il détecte que Nalouti Store vend 
> le même produit à 60 dinars - soit 40% moins cher ! Il m'envoie immédiatement 
> un email d'alerte pour que je puisse ajuster mon prix ou justifier la différence."

### Pour Client Recovery :
> "Ces clients n'ont pas acheté depuis plus d'un mois. L'agent Client Recovery 
> les détecte automatiquement et leur envoie un email personnalisé avec un 
> code promo COMEBACK10 pour les inciter à revenir. C'est du marketing 
> automatique et intelligent !"

---

## 🚀 Prochaines étapes (Production)

Pour déployer en production avec de vrais emails :

1. **Installer Supabase CLI** :
   ```bash
   npm install -g supabase
   ```

2. **Déployer les Edge Functions** :
   ```bash
   cd backend
   supabase functions deploy price_ninja_agent
   supabase functions deploy client_recovery_agent
   ```

3. **Configurer un service email** (SendGrid, Resend, etc.)

4. **Scheduler les agents** (cron jobs) :
   - Price Ninja : Toutes les 6 heures
   - Client Recovery : Tous les jours à 9h

---

## ❓ FAQ

**Q : Les emails sont-ils vraiment envoyés ?**  
A : Non, c'est une **simulation pour la démo**. En production, vous devrez configurer un service SMTP.

**Q : Peut-on changer le seuil de 15% ?**  
A : Oui, via la table `agent_config` (voir section Configuration).

**Q : Combien de temps prend l'agent ?**  
A : 2-3 secondes pour la démo (instantané). En production avec 1000+ produits : ~30 secondes.

**Q : Les logs sont-ils sauvegardés ?**  
A : Oui, dans la table `agent_logs` accessible via /admin/agents

---

## 📞 Support

Pour toute question : admin@tutech.tn

**Bon courage avec votre démo ! 🎉**
