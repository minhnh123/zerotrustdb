'use client';

import { useState, useEffect } from 'react';

export default function AdminDashboard() {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [policy, setPolicy] = useState({ requireFirewall: true, requireAntivirus: true });
  const [updatingPolicy, setUpdatingPolicy] = useState(false);

  const fetchCertificates = async () => {
    try {
      const res = await fetch('/api/admin/certificates');
      const data = await res.json();
      setCertificates(data);
    } catch (error) {
      console.error("Lỗi lấy dữ liệu:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPolicy = async () => {
    try {
      const res = await fetch('/api/admin/policy');
      const data = await res.json();
      setPolicy({ requireFirewall: data.requireFirewall, requireAntivirus: data.requireAntivirus });
    } catch (error) {
      console.error('Lỗi lấy policy:', error);
    }
  };

  useEffect(() => {
    fetchCertificates();
    fetchPolicy();
  }, []);

  const handleRevoke = async (id) => {
    if (!confirm("Bạn có chắc chắn muốn thu hồi chứng chỉ này không?")) return;
    
    try {
      const res = await fetch('/api/admin/certificates', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      if (res.ok) fetchCertificates(); // Reload danh sách
    } catch (error) {
      alert("Lỗi khi thu hồi!");
    }
  };

  const handleTogglePolicy = async (field) => {
    setUpdatingPolicy(true);
    const newPolicy = { ...policy, [field]: !policy[field] };
    setPolicy(newPolicy);
    try {
      await fetch('/api/admin/policy', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newPolicy)
      });
    } catch (error) {
      console.error('Lỗi cập nhật policy', error);
    } finally {
      setUpdatingPolicy(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar cố định */}
      <div className="w-64 bg-slate-900 text-white p-6 hidden md:block">
        <h2 className="text-xl font-bold mb-8 text-blue-400">ZeroTrust Admin</h2>
        <nav className="space-y-4">
          <div className="p-2 bg-blue-600 rounded">Quản lý Chứng chỉ</div>
          <div className="p-2 text-gray-400 hover:text-white cursor-not-allowed">Phân tích Hệ thống</div>
          <div className="p-2 text-gray-400 hover:text-white cursor-not-allowed">Cấu hình Policy</div>
        </nav>
      </div>

      {/* Nội dung chính */}
      <div className="flex-1 p-8">
        <header className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-extrabold text-gray-800">Bảng điều khiển Quản trị</h1>
          <div className="text-sm text-gray-500 font-medium">Chào mừng trở lại, Nhật Minh</div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="text-gray-500 text-sm">Tổng thiết bị</div>
            <div className="text-3xl font-bold text-slate-800">{certificates.length}</div>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="text-gray-500 text-sm">Đang hoạt động</div>
            <div className="text-3xl font-bold text-green-600">
              {certificates.filter(c => c.status === 'ACTIVE').length}
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="text-gray-500 text-sm">Đã thu hồi</div>
            <div className="text-3xl font-bold text-red-600">
              {certificates.filter(c => c.status === 'REVOKED').length}
            </div>
          </div>
        </div>

        {/* KHU VỰC ĐIỀU CHỈNH CHÍNH SÁCH */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-8">
          <h2 className="text-lg font-bold text-gray-800 mb-4">Cấu hình Zero Trust Policy</h2>
          <div className="flex space-x-8">
            <label className="flex items-center space-x-3 cursor-pointer">
              <input 
                type="checkbox" 
                checked={policy.requireFirewall}
                onChange={() => handleTogglePolicy('requireFirewall')}
                disabled={updatingPolicy}
                className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
              />
              <span className="text-gray-700 font-medium">Bắt buộc bật Tường lửa</span>
            </label>

            <label className="flex items-center space-x-3 cursor-pointer">
              <input 
                type="checkbox" 
                checked={policy.requireAntivirus}
                onChange={() => handleTogglePolicy('requireAntivirus')}
                disabled={updatingPolicy}
                className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
              />
              <span className="text-gray-700 font-medium">Bắt buộc bật Diệt virus</span>
            </label>
          </div>
          <p className="text-xs text-gray-400 mt-3 italic">* Cập nhật policy sẽ có hiệu lực ngay lập tức cho các thiết bị xin cấp mới.</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="p-4 font-semibold text-gray-600 text-sm">Người dùng</th>
                <th className="p-4 font-semibold text-gray-600 text-sm">Thiết bị / OS</th>
                <th className="p-4 font-semibold text-gray-600 text-sm">Mã Serial</th>
                <th className="p-4 font-semibold text-gray-600 text-sm">Trạng thái</th>
                <th className="p-4 font-semibold text-gray-600 text-sm text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr><td colSpan="5" className="p-10 text-center text-gray-400 italic">Đang tải dữ liệu...</td></tr>
              ) : certificates.length === 0 ? (
                <tr><td colSpan="5" className="p-10 text-center text-gray-400 italic">Chưa có chứng chỉ nào được cấp.</td></tr>
              ) : (
                certificates.map((cert) => (
                  <tr key={cert._id} className="hover:bg-gray-50 transition">
                    <td className="p-4 font-medium text-gray-700">{cert.userId?.fullName || 'N/A'}</td>
                    <td className="p-4 text-gray-600 text-sm">
                      {cert.deviceId?.os} <br />
                      <span className="text-xs text-gray-400">{cert.deviceId?.macAddress}</span>
                    </td>
                    <td className="p-4 text-gray-500 font-mono text-xs">{cert.serialNumber}</td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        cert.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {cert.status === 'ACTIVE' ? 'ĐANG HOẠT ĐỘNG' : 'ĐÃ THU HỒI'}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      {cert.status === 'ACTIVE' && (
                        <button 
                          onClick={() => handleRevoke(cert._id)}
                          className="text-red-500 hover:text-red-700 font-bold text-sm"
                        >
                          Thu hồi
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
