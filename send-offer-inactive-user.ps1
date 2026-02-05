# ============================================================================
# SCRIPT D'ENVOI D'OFFRE UTILISATEUR INACTIF
# ============================================================================
# Ce script automatise l'envoi d'une offre à ahmedala.moussa@ensi-uma.tn
# ============================================================================

Write-Host "============================================================================" -ForegroundColor Cyan
Write-Host "  ENVOI D'OFFRE SPÉCIALE - UTILISATEUR INACTIF" -ForegroundColor Cyan
Write-Host "============================================================================`n" -ForegroundColor Cyan

# Vérifier si le service d'email est actif
Write-Host "🔍 Vérification du service d'email..." -ForegroundColor Yellow

try {
    $response = Invoke-WebRequest -Uri "http://localhost:3001/health" -Method GET -ErrorAction Stop -TimeoutSec 3
    Write-Host "✅ Service d'email actif et prêt`n" -ForegroundColor Green
} catch {
    Write-Host "❌ Service d'email non disponible!" -ForegroundColor Red
    Write-Host "`nVeuillez démarrer le service d'email :" -ForegroundColor Yellow
    Write-Host "  cd email-service" -ForegroundColor White
    Write-Host "  npm install" -ForegroundColor White
    Write-Host "  node server.js`n" -ForegroundColor White
    
    $startService = Read-Host "Voulez-vous démarrer le service maintenant? (O/N)"
    
    if ($startService -eq "O" -or $startService -eq "o") {
        Write-Host "`n🚀 Démarrage du service d'email en arrière-plan..." -ForegroundColor Yellow
        Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd email-service; npm install; node server.js"
        Write-Host "⏳ Attente de 5 secondes pour le démarrage du service..." -ForegroundColor Yellow
        Start-Sleep -Seconds 5
    } else {
        Write-Host "❌ Opération annulée. Démarrez le service d'email puis relancez ce script." -ForegroundColor Red
        exit 1
    }
}

# Vérifier si Deno est installé
Write-Host "🔍 Vérification de Deno..." -ForegroundColor Yellow

try {
    $denoVersion = deno --version 2>$null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Deno est installé`n" -ForegroundColor Green
    } else {
        throw "Deno non trouvé"
    }
} catch {
    Write-Host "❌ Deno n'est pas installé!" -ForegroundColor Red
    Write-Host "`nInstallation requise. Téléchargez depuis : https://deno.land/" -ForegroundColor Yellow
    Write-Host "Ou exécutez : irm https://deno.land/install.ps1 | iex`n" -ForegroundColor White
    exit 1
}

# Confirmation avant envoi
Write-Host "============================================================================" -ForegroundColor Cyan
Write-Host "  PRÊT À ENVOYER L'EMAIL" -ForegroundColor Cyan
Write-Host "============================================================================" -ForegroundColor Cyan
Write-Host "📧 Destinataire : ahmedala.moussa@ensi-uma.tn" -ForegroundColor White
Write-Host "🎁 Contenu : Offre spéciale avec code promo exclusif" -ForegroundColor White
Write-Host "📋 Action : Email personnalisé de réengagement`n" -ForegroundColor White

$confirmation = Read-Host "Confirmer l'envoi de l'email? (O/N)"

if ($confirmation -ne "O" -and $confirmation -ne "o") {
    Write-Host "`n❌ Envoi annulé par l'utilisateur." -ForegroundColor Red
    exit 0
}

# Exécution du script Deno
Write-Host "`n🚀 Envoi de l'email en cours...`n" -ForegroundColor Green
Write-Host "============================================================================`n" -ForegroundColor Cyan

# S'assurer qu'on est dans le bon répertoire
$scriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $scriptPath

# Exécuter le script Deno
deno run --allow-net --allow-env backend/send_inactive_user_offer.ts

# Vérifier le résultat
Write-Host "`n============================================================================" -ForegroundColor Cyan

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ EMAIL ENVOYÉ AVEC SUCCÈS!" -ForegroundColor Green
    Write-Host "`n📊 Actions effectuées :" -ForegroundColor Yellow
    Write-Host "  ✓ Utilisateur vérifié dans la base de données" -ForegroundColor White
    Write-Host "  ✓ Code promo récupéré automatiquement" -ForegroundColor White
    Write-Host "  ✓ Email HTML personnalisé généré" -ForegroundColor White
    Write-Host "  ✓ Email envoyé via le service SMTP" -ForegroundColor White
    Write-Host "  ✓ Action enregistrée dans agent_logs`n" -ForegroundColor White
    
    Write-Host "💡 Vérifications recommandées :" -ForegroundColor Yellow
    Write-Host "  1. Consultez la boîte de réception de ahmedala.moussa@ensi-uma.tn" -ForegroundColor White
    Write-Host "  2. Vérifiez les logs dans Supabase (table agent_logs)" -ForegroundColor White
    Write-Host "  3. Consultez les logs du service email`n" -ForegroundColor White
} else {
    Write-Host "❌ ERREUR LORS DE L'ENVOI" -ForegroundColor Red
    Write-Host "`n📋 Consultez les messages d'erreur ci-dessus pour plus de détails.`n" -ForegroundColor Yellow
    Write-Host "🔧 Solutions possibles :" -ForegroundColor Yellow
    Write-Host "  • Vérifiez que le service d'email est bien démarré" -ForegroundColor White
    Write-Host "  • Vérifiez la configuration SMTP dans email-service/.env" -ForegroundColor White
    Write-Host "  • Vérifiez que l'utilisateur existe dans Supabase" -ForegroundColor White
    Write-Host "  • Consultez GUIDE_ENVOI_OFFRE_INACTIF.md pour plus d'aide`n" -ForegroundColor White
}

Write-Host "============================================================================`n" -ForegroundColor Cyan

# Pause pour lire le résultat
Write-Host "Appuyez sur une touche pour continuer..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey('NoEcho,IncludeKeyDown')
