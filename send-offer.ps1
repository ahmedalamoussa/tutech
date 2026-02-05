# Script d'envoi d'offre utilisateur inactif (version simplifiee)

Write-Host "====================================================================" -ForegroundColor Cyan
Write-Host "  ENVOI D'OFFRE SPECIALE - UTILISATEUR INACTIF" -ForegroundColor Cyan
Write-Host "====================================================================`n" -ForegroundColor Cyan

# Verifier si le service d'email est actif
Write-Host "Verification du service d'email..." -ForegroundColor Yellow

try {
    $response = Invoke-WebRequest -Uri "http://localhost:3001/health" -Method GET -ErrorAction Stop -TimeoutSec 3
    Write-Host "Service d'email actif et pret`n" -ForegroundColor Green
} catch {
    Write-Host "Service d'email non disponible!" -ForegroundColor Red
    Write-Host "`nVeuillez demarrer le service d'email :" -ForegroundColor Yellow
    Write-Host "  cd email-service" -ForegroundColor White
    Write-Host "  npm install" -ForegroundColor White
    Write-Host "  node server.js`n" -ForegroundColor White
    
    $startService = Read-Host "Voulez-vous demarrer le service maintenant? (O/N)"
    
    if ($startService -eq "O" -or $startService -eq "o") {
        Write-Host "`nDemarrage du service d'email en arriere-plan..." -ForegroundColor Yellow
        Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd email-service; npm install; node server.js"
        Write-Host "Attente de 5 secondes pour le demarrage du service..." -ForegroundColor Yellow
        Start-Sleep -Seconds 5
    } else {
        Write-Host "Operation annulee. Demarrez le service d'email puis relancez ce script." -ForegroundColor Red
        exit 1
    }
}

# Verifier si Deno est installe
Write-Host "Verification de Deno..." -ForegroundColor Yellow

try {
    $denoVersion = deno --version 2>$null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "Deno est installe`n" -ForegroundColor Green
    } else {
        throw "Deno non trouve"
    }
} catch {
    Write-Host "Deno n'est pas installe!" -ForegroundColor Red
    Write-Host "`nInstallation requise. Telechargez depuis : https://deno.land/" -ForegroundColor Yellow
    Write-Host "Ou executez : irm https://deno.land/install.ps1 | iex`n" -ForegroundColor White
    exit 1
}

# Confirmation avant envoi
Write-Host "====================================================================" -ForegroundColor Cyan
Write-Host "  PRET A ENVOYER L'EMAIL" -ForegroundColor Cyan
Write-Host "====================================================================" -ForegroundColor Cyan
Write-Host "Destinataire : ahmedala.moussa@ensi-uma.tn" -ForegroundColor White
Write-Host "Contenu : Offre speciale avec code promo exclusif" -ForegroundColor White
Write-Host "Action : Email personnalise de reengagement`n" -ForegroundColor White

$confirmation = Read-Host "Confirmer l'envoi de l'email? (O/N)"

if ($confirmation -ne "O" -and $confirmation -ne "o") {
    Write-Host "`nEnvoi annule par l'utilisateur." -ForegroundColor Red
    exit 0
}

# Execution du script Deno
Write-Host "`nEnvoi de l'email en cours...`n" -ForegroundColor Green
Write-Host "====================================================================`n" -ForegroundColor Cyan

# Executer le script Deno
deno run --allow-net --allow-env backend/send_inactive_user_offer.ts

# Verifier le resultat
Write-Host "`n====================================================================" -ForegroundColor Cyan

if ($LASTEXITCODE -eq 0) {
    Write-Host "EMAIL ENVOYE AVEC SUCCES!" -ForegroundColor Green
    Write-Host "`nActions effectuees :" -ForegroundColor Yellow
    Write-Host "  - Utilisateur verifie dans la base de donnees" -ForegroundColor White
    Write-Host "  - Code promo recupere automatiquement" -ForegroundColor White
    Write-Host "  - Email HTML personnalise genere" -ForegroundColor White
    Write-Host "  - Email envoye via le service SMTP" -ForegroundColor White
    Write-Host "  - Action enregistree dans agent_logs`n" -ForegroundColor White
    
    Write-Host "Verifications recommandees :" -ForegroundColor Yellow
    Write-Host "  1. Consultez la boite de reception de ahmedala.moussa@ensi-uma.tn" -ForegroundColor White
    Write-Host "  2. Verifiez les logs dans Supabase (table agent_logs)" -ForegroundColor White
    Write-Host "  3. Consultez les logs du service email`n" -ForegroundColor White
} else {
    Write-Host "ERREUR LORS DE L'ENVOI" -ForegroundColor Red
    Write-Host "`nConsultez les messages d'erreur ci-dessus pour plus de details.`n" -ForegroundColor Yellow
    Write-Host "Solutions possibles :" -ForegroundColor Yellow
    Write-Host "  - Verifiez que le service d'email est bien demarre" -ForegroundColor White
    Write-Host "  - Verifiez la configuration SMTP dans email-service/.env" -ForegroundColor White
    Write-Host "  - Verifiez que l'utilisateur existe dans Supabase" -ForegroundColor White
    Write-Host "  - Consultez GUIDE_ENVOI_OFFRE_INACTIF.md pour plus d'aide`n" -ForegroundColor White
}

Write-Host "====================================================================`n" -ForegroundColor Cyan

Write-Host "Appuyez sur Entree pour continuer..." -ForegroundColor Gray
Read-Host
