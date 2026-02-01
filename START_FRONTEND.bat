@echo off
title Petrino Order - Frontend
echo ================================
echo   PETRINO ORDER - FRONTEND
echo ================================
echo.
echo Εκκινηση Frontend...
echo.

cd /d "%~dp0frontend"

if not exist "node_modules" (
    echo Εγκατασταση dependencies (πρωτη φορα)...
    echo Αυτο θα παρει 5-10 λεπτα...
    call npm install
)

echo.
echo Frontend ξεκιναει στο http://localhost:3000
echo Ο browser θα ανοιξει αυτοματα
echo ΜΗΝ ΚΛΕΙΣΕΤΕ ΑΥΤΟ ΤΟ ΠΑΡΑΘΥΡΟ!
echo.

call npm start

pause