# Version simple - Envoi email direct

Write-Host "`nEnvoi de l'email a ahmedala.moussa@ensi-uma.tn...`n" -ForegroundColor Green

$emailHTML = @"
<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8"><title>Offre TUTECH</title></head>
<body style="margin:0;padding:0;font-family:Arial,sans-serif;background-color:#f4f4f4;">
<div style="max-width:600px;margin:30px auto;background-color:#fff;border-radius:12px;overflow:hidden;box-shadow:0 4px 12px rgba(0,0,0,0.15);">
<div style="background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);padding:40px 30px;text-align:center;">
<h1 style="color:#fff;margin:0;font-size:32px;">Vous nous manquez !</h1>
<p style="color:#f0f0f0;margin:15px 0 0 0;font-size:16px;">Une offre speciale vous attend</p>
</div>
<div style="padding:40px 30px;">
<p style="color:#333;font-size:16px;line-height:1.8;margin:0 0 20px 0;">
Bonjour <strong>Ahmed</strong>,
</p>
<p style="color:#555;font-size:15px;line-height:1.8;margin:0 0 20px 0;">
Cela fait longtemps que nous ne vous avons pas vu sur TUTECH, et votre absence se fait ressentir !
</p>
<p style="color:#555;font-size:15px;line-height:1.8;margin:0 0 30px 0;">
Pour vous remercier de votre fidelite, nous avons prepare une offre exclusive <strong>rien que pour vous</strong> :
</p>
<div style="background:linear-gradient(135deg,#f093fb 0%,#f5576c 100%);border-radius:10px;padding:30px;text-align:center;margin:30px 0;">
<div style="background-color:rgba(255,255,255,0.95);border-radius:8px;padding:25px;display:inline-block;">
<p style="color:#333;font-size:14px;margin:0 0 10px 0;text-transform:uppercase;font-weight:600;">Code Promo Exclusif</p>
<p style="color:#667eea;font-size:36px;font-weight:800;margin:0;letter-spacing:3px;">COMEBACK15</p>
<p style="color:#f5576c;font-size:24px;font-weight:700;margin:10px 0 0 0;">-15% de reduction</p>
</div>
</div>
<div style="background-color:#f8f9fa;border-left:4px solid #667eea;padding:20px;margin:30px 0;border-radius:4px;">
<h3 style="color:#333;margin:0 0 15px 0;font-size:18px;">Ce qui vous attend sur TUTECH :</h3>
<ul style="color:#555;font-size:15px;line-height:2;margin:0;padding-left:20px;">
<li>Des <strong>nouveautes exclusives</strong> ajoutees chaque semaine</li>
<li>Une selection de <strong>vetements tendance</strong> a prix attractifs</li>
<li>Livraison rapide partout en Tunisie</li>
<li>Service client reactif et a votre ecoute</li>
</ul>
</div>
<p style="color:#555;font-size:15px;line-height:1.8;margin:20px 0;">
Cette offre est <strong>valable pendant 30 jours</strong> - profitez-en vite !
</p>
<p style="color:#666;font-size:14px;line-height:1.6;margin:30px 0 0 0;text-align:center;">
A tres bientot sur TUTECH !
</p>
</div>
<div style="background-color:#f8f9fa;padding:25px 30px;text-align:center;border-top:1px solid #e0e0e0;">
<p style="color:#999;font-size:13px;margin:0 0 10px 0;"><strong>TUTECH E-Commerce</strong> - Votre boutique en ligne</p>
<p style="color:#aaa;font-size:12px;margin:0;">Contact : support@tutech.tn</p>
</div>
</div>
</body>
</html>
"@

$body = @{
    to = "ahmedala.moussa@ensi-uma.tn"
    subject = "Offre exclusive TUTECH - 15% de reduction !"
    html = $emailHTML
    agentType = "manual_recovery"
} | ConvertTo-Json

try {
    $result = Invoke-RestMethod -Uri "http://localhost:3001/send-email" -Method POST -Body $body -ContentType "application/json" -UseBasicParsing
    
    Write-Host "=====================" -ForegroundColor Green
    Write-Host "EMAIL ENVOYE !" -ForegroundColor Green
    Write-Host "=====================`n" -ForegroundColor Green
    Write-Host "Destinataire : ahmedala.moussa@ensi-uma.tn" -ForegroundColor White
    Write-Host "Code promo : COMEBACK15 (-15%)" -ForegroundColor White
    Write-Host "Message ID : $($result.messageId)`n" -ForegroundColor White
    
} catch {
    Write-Host "`nERREUR : $_`n" -ForegroundColor Red
}
