@echo off
echo ========================================
echo Configuration Base de Donnees Supabase
echo ========================================
echo.
echo ETAPE 1: Copie du SQL dans le presse-papiers...
type "%~dp0DATABASE_SCHEMA.sql" | clip
echo [OK] Le SQL a ete copie dans le presse-papiers!
echo.
echo ETAPE 2: Ouverture de Supabase...
start https://supabase.com/dashboard/project/wafnwykwwkijiokuuebx/editor/sql
echo [OK] Supabase s'ouvre dans votre navigateur
echo.
echo ========================================
echo INSTRUCTIONS:
echo ========================================
echo 1. Collez le SQL dans l'editeur (Ctrl+V)
echo 2. Cliquez sur "RUN" (bouton vert)
echo 3. Attendez "Success"
echo.
echo Ensuite connectez-vous avec:
echo   Email: admin@tutech-store.tn
echo   Mot de passe: admin123
echo.
echo Application: http://localhost:3000
echo ========================================
echo.
pause
