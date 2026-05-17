'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function PortalPage() {
  const [firewallStatus, setFirewallStatus] = useState(false);
  const [antivirusStatus, setAntivirusStatus] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [user, setUser] = useState(null);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('jwt_token');
    const userInfo = localStorage.getItem('user_info');
    if (!token || !userInfo) {
      router.push('/');
    } else {
      setUser(JSON.parse(userInfo));
    }
  }, []);

  const handlePostureCheck = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      const response = await fetch('/api/posture', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?.id,
          macAddress: "00:1B:44:11:3A:B7",   
          os: "Windows 11",
          firewallStatus,
          antivirusStatus
        })
      });

      const data = await response.json();
      setResult({ status: response.status, ...data });

      // LOGIC MỚI: NẾU THÀNH CÔNG THÌ TẢI FILE CHỨNG CHỈ VỀ
      if (data.success && data.certificateData) {
        // Tạo một file ảo trong trình duyệt
        const blob = new Blob([data.certificateData], { type: 'text/plain' });
        const downloadUrl = window.URL.createObjectURL(blob);
        
        // Tạo thẻ <a> ẩn để kích hoạt tải xuống
        const a = document.createElement('a');
        a.href = downloadUrl;
        a.download = `BYOD_Cert_${data.serialNumber}.pem`; // Tên file tải về
        document.body.appendChild(a);
        a.click();
        
        // Dọn dẹp
        document.body.removeChild(a);
        window.URL.revokeObjectURL(downloadUrl);
      }

    } catch (error) {
      setResult({ status: 500, message: "Lỗi hệ thống" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 text-center">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Cổng Đăng Ký BYOD</h1>
        <div className="bg-blue-50 text-blue-800 p-3 rounded-lg mb-6 text-sm font-semibold">
          Xin chào: {user?.fullName || 'Nhật Minh'}
        </div>

        <div className="border border-gray-200 p-6 rounded-lg bg-gray-50 mb-6">
          <div className="text-4xl mb-4">🛡️</div>
          <h2 className="font-bold text-gray-700 mb-2">Bước 1: Cài đặt Zero Trust Agent</h2>
          <p className="text-sm text-gray-500 mb-4">
            Để đảm bảo an toàn mạng lưới, hệ thống cần quét cấu hình bảo mật máy tính của bạn thông qua phần mềm Agent nội bộ.
          </p>
          <a 
            href="/ZeroTrust_Agent.ps1" 
            download
            className="inline-block w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-blue-700 transition"
          >
            Tải phần mềm Agent (Windows)
          </a>
        </div>
        
        <p className="text-xs text-gray-400 italic">Bước 2: Chạy file Agent vừa tải về với quyền Administrator để tự động nhận chứng chỉ EAP-TLS.</p>
      </div>
    </div>
  );
}
