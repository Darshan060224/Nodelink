# Start Metro from mobile directory
Set-Location -Path "C:\Users\darsh\Desktop\nodelink\mobile"
Write-Host "Starting Metro from: $PWD" -ForegroundColor Green
npx expo start
