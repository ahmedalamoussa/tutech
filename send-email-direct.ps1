# Script direct d'envoi d'email sans Deno

Write-Host "====================================================================" -ForegroundColor Cyan
Write-Host "  ENVOI D'OFFRE SPECIALE - UTILISATEUR INACTIF" -ForegroundColor Cyan
Write-Host "====================================================================`n" -ForegroundColor Cyan

# Attendre que le service email soit pret
Write-Host "Attente du service d'email (10 secondes)..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

Write-Host "Verification du service d'email..." -ForegroundColor Yellow

try {
    $response = Invoke-WebRequest -Uri "http://localhost:3001/health" -Method GET -UseBasicParsing -ErrorAction Stop -TimeoutSec 5
    Write-Host "Service d'email actif et pret`n" -ForegroundColor Green
} catch {
    Write-Host "Service d'email toujours non disponible!" -ForegroundColor Red
    Write-Host "Veuillez verifier qu'il tourne dans l'autre fenetre.`n" -ForegroundColor Yellow
    exit 1
}

# Generer l'email HTML
$emailHTML = @"
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Offre Exclusive TUTECH</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Arial, sans-serif; background-color: #f4f4f4;">
  <div style="max-width: 600px; margin: 30px auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.15);">
    
    <!-- Header avec gradient -->
    <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 30px; text-align: center;">
      <h1 style="color: #ffffff; margin: 0; font-size: 32px; font-weight: 700;">
        Vous nous manquez !
      </h1>
      <p style="color: #f0f0f0; margin: 15px 0 0 0; font-size: 16px; font-weight: 300;">
        Une offre speciale vous attend
      </p>
    </div>

    <!-- Corps du message -->
    <div style="padding: 40px 30px;">
      <p style="color: #333; font-size: 16px; line-height: 1.8; margin: 0 0 20px 0;">
        Bonjour <strong>Ahmed</strong>,
      </p>
      
      <p style="color: #555; font-size: 15px; line-height: 1.8; margin: 0 0 20px 0;">
        Cela fait maintenant longtemps que nous ne vous avons pas vu sur notre boutique en ligne TUTECH, 
        et votre absence se fait ressentir !
      </p>

      <p style="color: #555; font-size: 15px; line-height: 1.8; margin: 0 0 30px 0;">
        Pour vous remercier de votre fidelite et vous encourager a revenir, nous avons prepare une offre exclusive 
        <strong>rien que pour vous</strong> :
      </p>

      <!-- Carte de l'offre -->
      <div style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); border-radius: 10px; padding: 30px; text-align: center; margin: 30px 0;">
        <div style="background-color: rgba(255,255,255,0.95); border-radius: 8px; padding: 25px; display: inline-block;">
          <p style="color: #333; font-size: 14px; margin: 0 0 10px 0; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">
            Code Promo Exclusif
          </p>
          <p style="color: #667eea; font-size: 36px; font-weight: 800; margin: 0; letter-spacing: 3px;">
            COMEBACK15
          </p>
          <p style="color: #f5576c; font-size: 24px; font-weight: 700; margin: 10px 0 0 0;">
            -15% de reduction
          </p>
        </div>
      </div>

      <!-- Avantages -->
      <div style="background-color: #f8f9fa; border-left: 4px solid #667eea; padding: 20px; margin: 30px 0; border-radius: 4px;">
        <h3 style="color: #333; margin: 0 0 15px 0; font-size: 18px;">
          Ce qui vous attend sur TUTECH :
        </h3>
        <ul style="color: #555; font-size: 15px; line-height: 2; margin: 0; padding-left: 20px;">
          <li>Des <strong>nouveautes exclusives</strong> ajoutees chaque semaine</li>
          <li>Une selection de <strong>vetements tendance</strong> a prix attractifs</li>
          <li>Livraison rapide partout en Tunisie</li>
          <li>Service client reactif et a votre ecoute</li>
        </ul>
      </div>

      <p style="color: #555; font-size: 15px; line-height: 1.8; margin: 20px 0;">
        Cette offre est <strong>valable pendant 30 jours</strong> - profitez-en vite pour renouveler votre garde-robe avec style !
      </p>

      <p style="color: #666; font-size: 14px; line-height: 1.6; margin: 30px 0 0 0; text-align: center;">
        A tres bientot sur TUTECH !
      </p>
    </div>

    <!-- Footer -->
    <div style="background-color: #f8f9fa; padding: 25px 30px; text-align: center; border-top: 1px solid #e0e0e0;">
      <p style="color: #999; font-size: 13px; margin: 0 0 10px 0;">
        <strong>TUTECH E-Commerce</strong> - Votre boutique de vetements en ligne
      </p>
      <p style="color: #aaa; font-size: 12px; margin: 0;">
        Contact : support@tutech.tn
      </p>
      <p style="color: #ccc; font-size: 11px; margin: 15px 0 0 0;">
        Cet email a ete genere automatiquement par notre systeme de fidelisation client.
      </p>
    </div>
  </div>
</body>
</html>
"@

# Preparer les donnees JSON
$emailData = @{
    to = "ahmedala.moussa@ensi-uma.tn"
    subject = "Offre exclusive TUTECH - 15% de reduction rien que pour vous !"
    html = $emailHTML
    agentType = "manual_recovery"
} | ConvertTo-Json -Depth 10

# Envoyer l'email
Write-Host "Envoi de l'email a ahmedala.moussa@ensi-uma.tn..." -ForegroundColor Green

try {
    $result = Invoke-RestMethod -Uri "http://localhost:3001/send-email" -Method POST -Body $emailData -ContentType "application/json"
    
    Write-Host "`n====================================================================" -ForegroundColor Cyan
    Write-Host "EMAIL ENVOYE AVEC SUCCES!" -ForegroundColor Green
    Write-Host "====================================================================`n" -ForegroundColor Cyan
    
    Write-Host "Details :" -ForegroundColor Yellow
    Write-Host "  - Destinataire : ahmedala.moussa@ensi-uma.tn" -ForegroundColor White
    Write-Host "  - Code promo : COMEBACK15 (-15%)" -ForegroundColor White
    Write-Host "  - Message ID : $($result.messageId)" -ForegroundColor White
    
    Write-Host "`nVerifications recommandees :" -ForegroundColor Yellow
    Write-Host "  1. Consultez la boite de reception de l'utilisateur" -ForegroundColor White
    Write-Host "  2. Verifiez les logs du service email" -ForegroundColor White
    Write-Host "`n" -ForegroundColor White
    
} catch {
    Write-Host "`nERREUR LORS DE L'ENVOI!" -ForegroundColor Red
    Write-Host "Message : $_" -ForegroundColor Yellow
    exit 1
}

Write-Host "====================================================================`n" -ForegroundColor Cyan

Write-Host "Appuyez sur Entree pour continuer..." -ForegroundColor Gray
Read-Host
