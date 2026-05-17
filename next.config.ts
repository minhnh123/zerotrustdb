import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Điểm danh IP của máy 2 (Client) vào danh sách VIP
  allowedDevOrigins: ['192.168.1.6', 'localhost'],
};

export default nextConfig;
