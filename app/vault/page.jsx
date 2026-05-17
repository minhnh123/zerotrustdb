'use client';
import { useState } from 'react';

export default function VaultPage() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setLoading(true);
    const reader = new FileReader();
    reader.onload = async (event) => {
      const pemData = event.target.result;
      
      try {
        const res = await fetch('/api/vault', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ pemData })
        });
        const data = await res.json();
        setResult({ status: res.status, ...data });
      } catch (error) {
        setResult({ status: 500, message: "Lỗi kết nối" });
      } finally {
        setLoading(false);
      }
    };
    reader.readAsText(file);
    // Reset input so the same file can be selected again
    e.target.value = null;
  };

  return (
    <div className="min-h-screen bg-neutral-900 text-white flex flex-col items-center justify-center p-4 font-mono">
      <div className="max-w-2xl w-full">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-black text-emerald-400 mb-2">KHO DỮ LIỆU CỐT LÕI</h1>
          <p className="text-neutral-400">Yêu cầu xác thực mTLS qua chứng chỉ Zero Trust</p>
        </div>

        <div className="bg-neutral-800 border border-neutral-700 p-8 rounded-xl shadow-2xl mb-6">
          <label className="block w-full text-center border-2 border-dashed border-neutral-600 hover:border-emerald-500 rounded-lg p-10 cursor-pointer transition">
            <span className="text-lg text-neutral-300 font-bold block mb-2">
              {loading ? "ĐANG GIẢI MÃ..." : "NHẤN ĐỂ TẢI LÊN FILE CHỨNG CHỈ (.PEM)"}
            </span>
            <input type="file" accept=".pem" className="hidden" onChange={handleFileUpload} disabled={loading} />
          </label>
        </div>

        {result && (
          <div className={`p-6 rounded-xl border ${result.success ? 'bg-emerald-900/30 border-emerald-500' : 'bg-red-900/30 border-red-500'}`}>
            <h2 className={`text-xl font-bold mb-2 ${result.success ? 'text-emerald-400' : 'text-red-400'}`}>
              {result.success ? `[+] TRUY CẬP THÀNH CÔNG: ${result.device}` : `[-] TỪ CHỐI TRUY CẬP`}
            </h2>
            <p className="text-neutral-300 mb-4">{result.message || "Đã mở khóa dữ liệu mật."}</p>
            
            {result.success && (
              <div className="bg-black/50 p-4 rounded text-sm text-emerald-300 font-mono">
                {result.secretData.map(item => (
                  <div key={item.id} className="mb-2 border-b border-emerald-800/50 pb-2">
                    <span className="text-yellow-400">[{item.id}]</span> {item.name} <br/>
                    <span className="text-xs text-neutral-500">Trạng thái: {item.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}