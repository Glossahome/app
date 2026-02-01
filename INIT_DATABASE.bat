@echo off
title Petrino Order - Database Initialization
echo ================================
echo   ΑΡΧΙΚΟΠΟΙΗΣΗ ΒΑΣΗΣ ΔΕΔΟΜΕΝΩΝ
echo ================================
echo.
echo Αρχικοποιηση βασης με:
echo - 25 Τραπεζια
echo - Default Waiter (PIN: 1234)
echo - Sample Κατηγοριες
echo.

curl -X POST http://localhost:8001/api/init

echo.
echo.
echo Ολοκληρωθηκε!
echo.
pause