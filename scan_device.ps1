Write-Host "--- ZERO TRUST AGENT ---" -ForegroundColor Cyan
Write-Host "Dang quet thong tin phan cung va bao mat..." 

# 1. Lấy địa chỉ MAC thật của máy
$mac = (Get-WmiObject win32_networkadapterconfiguration | Where-Object { $_.ipenabled -match "True" } | Select-Object -First 1).MACAddress
Write-Host "[+] MAC Address: $mac"

# 2. Lấy hệ điều hành thật
$os = (Get-WmiObject Win32_OperatingSystem).Caption
Write-Host "[+] OS Version: $os"

# 3. Kiểm tra Firewall (Mô phỏng trạng thái trả về DB)
$firewall = (Get-NetFirewallProfile -Profile Domain, Public, Private | Where-Object { $_.Enabled -eq 'True' }).Count -gt 0
Write-Host "[+] Firewall Active: $firewall" -ForegroundColor Yellow

Write-Host "Ket qua nay se duoc dong goi va gui len API: /api/posture de xac thuc!" -ForegroundColor Green
Read-Host "An Enter de thoat..."