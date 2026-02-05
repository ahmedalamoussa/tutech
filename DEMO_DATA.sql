-- ============================================================================
-- DONNÉES DE DÉMO - PRICE NINJA AGENT
-- ============================================================================
-- Ce fichier ajoute des données spécifiques pour démontrer le fonctionnement
-- de l'agent Price Ninja avec l'exemple de Jean Bleu Zara
-- ============================================================================

-- 1. Ajouter le produit Jean Bleu dans votre catalogue TUTECH
INSERT INTO products (name, category, price, description, stock_quantity) VALUES
('Jean Bleu Zara Style Taille 40', 'jeans', 100.000, 'Jean bleu délavé coupe slim, taille 40, style Zara', 25);

-- 2. Ajouter le concurrent Nalouti Store avec un gros discount (40%)
INSERT INTO competitor_products (competitor_name, product_name, category, price, url) VALUES
('Nalouti Store', 'Jean Bleu Délavé Taille 40', 'jeans', 60.000, 'https://naloutistore.tn/jeans/bleu-40');

-- 3. Ajouter d'autres exemples de concurrents pour la démo
INSERT INTO competitor_products (competitor_name, product_name, category, price, url) VALUES
('Zara Tunisia', 'Jean Bleu Slim Fit', 'jeans', 95.000, 'https://zara.tn/jeans/123'),
('H&M Tunisia', 'Denim Bleu Taille 40', 'jeans', 75.000, 'https://hm.tn/product/456'),
('Mango Tunisia', 'Jean Skinny Bleu', 'jeans', 85.000, 'https://mango.tn/jeans/789');

-- Vérifier les données insérées
SELECT 
    'TUTECH Products' as source,
    name as product_name,
    price,
    category
FROM products 
WHERE name LIKE '%Jean%'

UNION ALL

SELECT 
    competitor_name as source,
    product_name,
    price,
    category
FROM competitor_products 
WHERE category = 'jeans'
ORDER BY price;
