Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "      ZERO TRUST NETWORK AGENT v1.0       " -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "Dang ket noi he thong...`n"

# 1. Quét thông tin thực tế của máy
Write-Host "[*] Dang quet phan cung va bao mat..." -ForegroundColor Yellow

$mac = (Get-WmiObject win32_networkadapterconfiguration | Where-Object { $_.ipenabled -match "True" } | Select-Object -First 1).MACAddress
$os = (Get-WmiObject Win32_OperatingSystem).Caption
$firewall = (Get-NetFirewallProfile -Profile Domain, Public, Private | Where-Object { $_.Enabled -eq 'True' }).Count -gt 0
$antivirus = (Get-MpComputerStatus).AMServiceEnabled # Lấy trạng thái Defender thật

Write-Host "  -> MAC Address: $mac"
Write-Host "  -> OS Version : $os"
Write-Host "  -> Firewall   : $firewall"
Write-Host "  -> Antivirus  : $antivirus`n"

# 2. Đóng gói dữ liệu và gửi lên API của Next.js
Write-Host "[*] Dang gui du lieu Posture Check len Server..." -ForegroundColor Yellow

# Chú ý: Ở đây mình truyền cứng 1 userId mẫu của hệ thống để test cho nhanh
$body = @{
    userId          = "64a07029e6325605ef4bb284" 
    macAddress      = $mac
    os              = $os
    firewallStatus  = $firewall
    antivirusStatus = $antivirus
} | ConvertTo-Json

$apiUrl = "http://192.168.1.6:3000/api/posture"

try {
    $response = Invoke-RestMethod -Uri $apiUrl -Method Post -Body $body -ContentType "application/json"
    
    # 3. Xử lý kết quả trả về
    if ($response.success -eq $true) {
        Write-Host "`n[+] THANH CONG! THIET BI DAT CHUAN ZERO TRUST." -ForegroundColor Green
        Write-Host "[+] He thong da cap phat chung chi mang EAP-TLS." -ForegroundColor Green
        
        # Tự động xuất file .pem ra màn hình
        $certName = "BYOD_Cert_" + $response.serialNumber + ".pem"
        Set-Content -Path ".\$certName" -Value $response.certificateData
        
        Write-Host "`n[!] Da luu file chung chi tai: $PWD\$certName" -ForegroundColor Cyan
    }
}
catch {
    # Nếu API báo lỗi 403 (Không an toàn)
    $errorMsg = $_.ErrorDetails.Message
    Write-Host "`n[-] TU CHOI TRUY CAP!" -ForegroundColor Red
    Write-Host "[-] Ly do: $errorMsg" -ForegroundColor Red
}

Write-Host "`nAn Enter de thoat..."
Read-Host
