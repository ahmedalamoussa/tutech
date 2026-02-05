-- ============================================================================
-- DONNÉES DE DÉMO - CLIENT RECOVERY AGENT
-- ============================================================================
-- Ajoute un utilisateur inactif depuis 20 jours pour tester l'agent Recovery
-- ============================================================================

-- 1. Créer l'utilisateur dans Supabase Auth (à faire manuellement dans Auth)
-- Email: ahmedala.moussa@ensi-uma.tn
-- Password: demo123

-- 2. Ajouter l'utilisateur dans la table users
-- NOTE: Remplace 'USER_ID_FROM_AUTH' par l'ID généré dans Supabase Auth
INSERT INTO users (id, email, full_name, role, created_at) VALUES
('00000000-0000-0000-0000-000000000099', 'ahmedala.moussa@ensi-uma.tn', 'Ahmed Ala Moussa', 'customer', NOW() - INTERVAL '25 days');

-- 3. Ajouter une commande d'il y a 20 jours
INSERT INTO orders (
    user_id, 
    product_id, 
    quantity, 
    total_price, 
    status, 
    created_at
) VALUES (
    '00000000-0000-0000-0000-000000000099',
    (SELECT id FROM products WHERE name LIKE '%T-Shirt%' LIMIT 1),
    2,
    91.980,
    'delivered',
    NOW() - INTERVAL '20 days'
);

-- 4. Ajouter code promo pour le recovery (5%)
INSERT INTO discount_codes (code, discount_percent, valid_from, valid_until, max_uses) 
VALUES ('COMEBACK5', 5, NOW(), NOW() + INTERVAL '30 days', -1)
ON CONFLICT (code) DO NOTHING;

-- 5. Vérifier les utilisateurs inactifs
SELECT 
    u.email,
    u.full_name,
    MAX(o.created_at) as last_order,
    EXTRACT(DAY FROM (NOW() - MAX(o.created_at))) as days_inactive
FROM users u
LEFT JOIN orders o ON u.id = o.user_id
WHERE u.role = 'customer'
GROUP BY u.id, u.email, u.full_name
HAVING MAX(o.created_at) < NOW() - INTERVAL '20 days' OR MAX(o.created_at) IS NULL
ORDER BY days_inactive DESC;

-- ============================================================================
-- INSTRUCTIONS
-- ============================================================================
-- 1. Va sur https://supabase.com/dashboard/project/wafnwykwwkijiokuuebx/auth/users
-- 2. Crée manuellement l'utilisateur: ahmedala.moussa@ensi-uma.tn / demo123
-- 3. Copie son ID (UUID)
-- 4. Remplace '00000000-0000-0000-0000-000000000099' par le vrai ID dans ce SQL
-- 5. Exécute ce SQL dans SQL Editor
-- 6. Lance "Client Recovery Agent" dans le dashboard
-- 7. Tu verras l'email avec discount 5% (car 20-29 jours)
-- ============================================================================
