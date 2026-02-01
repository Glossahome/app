@echo off
title Petrino Order - Add Sample Products
echo ================================
echo   ΠΡΟΣΘΗΚΗ SAMPLE ΠΡΟΪΟΝΤΩΝ
echo ================================
echo.
echo Προσθηκη 10 sample προιοντων...
echo.

cd /d "%~dp0"

python add_sample_products.py

echo.
echo Ολοκληρωθηκε!
echo.
pause