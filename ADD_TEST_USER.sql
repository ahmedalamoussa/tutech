-- ============================================================================
-- AJOUT UTILISATEUR TEST - ahmedala.moussa@ensi-uma.tn
-- ============================================================================
-- Script complet pour tester les agents avec envoi d'emails réels
-- ============================================================================

-- 1. Ajouter l'utilisateur directement dans la table users
-- (Note: Dans une vraie app, il faudrait aussi l'ajouter dans auth.users)
INSERT INTO users (id, email, full_name, role, created_at) VALUES
(gen_random_uuid(), 'ahmedala.moussa@ensi-uma.tn', 'Ahmed Ala Moussa', 'customer', NOW() - INTERVAL '25 days')
ON CONFLICT (email) DO NOTHING;

-- 2. Ajouter une commande d'il y a 20 jours (pour être détecté comme inactif)
INSERT INTO orders (
    user_id, 
    product_id, 
    quantity, 
    total_price, 
    status, 
    created_at
) VALUES (
    (SELECT id FROM users WHERE email = 'ahmedala.moussa@ensi-uma.tn'),
    (SELECT id FROM products LIMIT 1),
    2,
    91.980,
    'delivered',
    NOW() - INTERVAL '20 days'
)
ON CONFLICT DO NOTHING;

-- 3. Ajouter les codes promo pour les tests
INSERT INTO discount_codes (code, discount_percent, valid_from, valid_until, max_uses) VALUES
('COMEBACK5', 5, NOW(), NOW() + INTERVAL '30 days', -1),
('COMEBACK10', 10, NOW(), NOW() + INTERVAL '30 days', -1),
('AID10', 10, NOW(), NOW() + INTERVAL '7 days', -1),
('ADHA10', 10, NOW(), NOW() + INTERVAL '7 days', -1),
('RAMADAN10', 10, NOW(), NOW() + INTERVAL '7 days', -1),
('NEWYEAR10', 10, NOW(), NOW() + INTERVAL '7 days', -1)
ON CONFLICT (code) DO NOTHING;

-- 4. Vérification : Voir les utilisateurs inactifs
SELECT 
    u.email,
    u.full_name,
    u.role,
    MAX(o.created_at) as derniere_commande,
    EXTRACT(DAY FROM (NOW() - MAX(o.created_at))) as jours_inactivite,
    CASE 
        WHEN EXTRACT(DAY FROM (NOW() - MAX(o.created_at))) >= 30 THEN '10% (COMEBACK10)'
        WHEN EXTRACT(DAY FROM (NOW() - MAX(o.created_at))) >= 20 THEN '5% (COMEBACK5)'
        ELSE 'Actif'
    END as discount
FROM users u
LEFT JOIN orders o ON u.id = o.user_id
WHERE u.role = 'customer'
GROUP BY u.id, u.email, u.full_name, u.role
ORDER BY jours_inactivite DESC;

-- ============================================================================
-- RÉSULTAT ATTENDU:
-- ahmedala.moussa@ensi-uma.tn avec ~20 jours d'inactivité
-- Discount: 5% (COMEBACK5)
-- ============================================================================

-- ============================================================================
-- INSTRUCTIONS POUR TESTER:
-- ============================================================================
-- 1. Exécute ce SQL dans Supabase SQL Editor
-- 2. Va sur http://localhost:3000/admin
-- 3. Clique "Run Agent" sous "Client Recovery"
--    → Email réel envoyé à ahmedala.moussa@ensi-uma.tn avec 5% discount!
-- 4. Clique "Lancer Campagne" sous "Campagne Fête"
--    → Sélectionne "Aïd el-Fitr" et 10%
--    → Email fête envoyé à ahmedala.moussa@ensi-uma.tn!
-- 5. Vérifie la boîte ahmedala.moussa@ensi-uma.tn pour voir les 2 emails!
-- ============================================================================
