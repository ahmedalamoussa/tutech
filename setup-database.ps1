# Script pour configurer la base de données Supabase automatiquement
# Tunisia E-Commerce Platform - Database Setup Script

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Configuration de la base de données" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$supabaseUrl = "https://wafnwykwwkijiokuuebx.supabase.co"
$supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndhZm53eWt3d2tpamlva3V1ZWJ4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAyODk3NTQsImV4cCI6MjA4NTg2NTc1NH0.tfr5molLYaC7_7RIPjIOWLrjCQOLQMWg6PdJA9Xq5Lo"

Write-Host "1. Ouvrez votre navigateur et allez à:" -ForegroundColor Yellow
Write-Host "   https://supabase.com/dashboard/project/wafnwykwwkijiokuuebx/editor/sql" -ForegroundColor Green
Write-Host ""

Write-Host "2. Copiez le contenu du fichier DATABASE_SCHEMA.sql" -ForegroundColor Yellow
Write-Host "   Chemin: C:\Users\ahmed\Desktop\TUTECH\ecommerce-agents\DATABASE_SCHEMA.sql" -ForegroundColor Green
Write-Host ""

Write-Host "3. Collez-le dans l'éditeur SQL et cliquez sur 'Run'" -ForegroundColor Yellow
Write-Host ""

Write-Host "OU utilisez la commande suivante pour ouvrir directement:" -ForegroundColor Cyan
Write-Host ""
Write-Host "   notepad DATABASE_SCHEMA.sql" -ForegroundColor Green
Write-Host ""

# Ouvrir automatiquement le navigateur
Write-Host "Ouverture du tableau de bord Supabase..." -ForegroundColor Cyan
Start-Process "https://supabase.com/dashboard/project/wafnwykwwkijiokuuebx/editor/sql"

Write-Host ""
Write-Host "Après avoir exécuté le SQL, vous pourrez vous connecter avec:" -ForegroundColor Yellow
Write-Host "   Email: admin@tutech-store.tn" -ForegroundColor Green
Write-Host "   Mot de passe: admin123" -ForegroundColor Green
Write-Host ""

# Ouvrir le fichier SQL
$response = Read-Host "Voulez-vous ouvrir le fichier SQL maintenant? (O/N)"
if ($response -eq "O" -or $response -eq "o") {
    notepad "C:\Users\ahmed\Desktop\TUTECH\ecommerce-agents\DATABASE_SCHEMA.sql"
}

Write-Host ""
Write-Host "Configuration terminée!" -ForegroundColor Green
Write-Host "L'application est disponible sur: http://localhost:3000" -ForegroundColor Cyan
Write-Host ""
