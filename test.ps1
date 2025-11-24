# Script de prueba para Vision Service

Write-Host "=== Vision Service - Tests ===" -ForegroundColor Cyan
Write-Host ""

# Test 1: Health Check
Write-Host "1. Probando Health Check..." -ForegroundColor Yellow
try {
    $health = Invoke-WebRequest -Uri "http://localhost:4000/health" -UseBasicParsing
    Write-Host "✓ Servidor funcionando: $($health.Content)" -ForegroundColor Green
} catch {
    Write-Host "✗ Error: Servidor no está corriendo" -ForegroundColor Red
    exit 1
}
Write-Host ""

# Test 2: OCR
Write-Host "2. Test de OCR" -ForegroundColor Yellow
Write-Host "Para probar OCR, necesitas una imagen con texto."
Write-Host ""
Write-Host "Ejemplo de uso:" -ForegroundColor Cyan
Write-Host '  $imagePath = "C:\Users\Personal\Pictures\Screenshots\Captura de pantalla 2025-07-01 153020.png"' -ForegroundColor Gray
Write-Host '  $response = Invoke-WebRequest -Uri "http://localhost:4000/v1/images/ocr" -Method POST -Form @{image = Get-Item $imagePath; lang = "es"}' -ForegroundColor Gray
Write-Host '  $response.Content | ConvertFrom-Json | ConvertTo-Json -Depth 10' -ForegroundColor Gray
Write-Host ""

# Test 3: Descripción de escenas
Write-Host "3. Test de Descripción de Escenas" -ForegroundColor Yellow
Write-Host "Para probar descripción, necesitas cualquier imagen."
Write-Host ""
Write-Host "Ejemplo de uso:" -ForegroundColor Cyan
Write-Host '  $imagePath = "C:\Users\Personal\Pictures\Screenshots\Captura de pantalla 2025-07-01 153020.png"' -ForegroundColor Gray
Write-Host '  $response = Invoke-WebRequest -Uri "http://localhost:4000/v1/images/describe" -Method POST -Form @{image = Get-Item $imagePath; lang = "es"; mode = "general"}' -ForegroundColor Gray
Write-Host '  $response.Content | ConvertFrom-Json | ConvertTo-Json -Depth 10' -ForegroundColor Gray
Write-Host ""

Write-Host "=== Instrucciones ===" -ForegroundColor Cyan
Write-Host "1. Asegúrate de tener el servidor corriendo (npm run dev)"
Write-Host "2. Prepara una imagen de prueba"
Write-Host "3. Ejecuta los comandos de ejemplo reemplazando la ruta"
Write-Host ""
Write-Host "Ejemplo completo de prueba:" -ForegroundColor Green
Write-Host "# Si tienes imagen.jpg en el escritorio:" -ForegroundColor Gray
Write-Host '$img = "C:\Users\Personal\Desktop\imagen.jpg"' -ForegroundColor White
Write-Host '$response = Invoke-WebRequest -Uri "http://localhost:4000/v1/images/ocr" -Method POST -Form @{image = Get-Item $img; lang = "es"}' -ForegroundColor White
Write-Host '$response.Content | ConvertFrom-Json | ConvertTo-Json -Depth 10' -ForegroundColor White
