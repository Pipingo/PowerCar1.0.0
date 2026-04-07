@echo off
REM Script para agregar 3 talleres a Firebase usando REST API

echo 📍 Agregando talleres a Firebase...
echo.

REM 1. Crear los 3 talleres
echo ✅ Creando talleres...

curl -X PUT "https://powercar-603c3-default-rtdb.firebaseio.com/workshops.json" ^
  -H "Content-Type: application/json" ^
  -d "{\"Taller Centro\":{\"name\":\"Taller Centro\",\"location\":\"Centro de la ciudad\"},\"Taller Norte\":{\"name\":\"Taller Norte\",\"location\":\"Zona norte\"},\"Taller Sur\":{\"name\":\"Taller Sur\",\"location\":\"Zona sur\"}}"

echo.
echo ✅ Talleres creados exitosamente!
echo.
echo 📱 Ahora todos los usuarios pueden moverse entre 3 talleres:
echo   - Taller Centro
echo   - Taller Norte  
echo   - Taller Sur
echo.
pause
