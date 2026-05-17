const https = require("https");
const fs = require("fs");
const forge = require("node-forge");
const mongoose = require("mongoose");

// 1. Kết nối Database
const MONGODB_URI =
  "mongodb+srv://ZeroTrustDB_user:NhatMinh123@zerotrustdb.st9uir2.mongodb.net/ZeroTrustDB?appName=ZeroTrustDB";
mongoose
  .connect(MONGODB_URI)
  .then(() => console.log("📦 Đã kết nối DB để kiểm soát Chứng chỉ..."));

const Certificate =
  mongoose.models.Certificate ||
  mongoose.model(
    "Certificate",
    new mongoose.Schema({ serialNumber: String, status: String }),
  );

// 2. Sinh khóa máy chủ (giữ nguyên)
if (!fs.existsSync("server-key.pem")) {
  const keys = forge.pki.rsa.generateKeyPair(2048);
  const cert = forge.pki.createCertificate();
  cert.publicKey = keys.publicKey;
  cert.serialNumber = "1000";
  cert.validity.notBefore = new Date();
  cert.validity.notAfter = new Date();
  cert.validity.notAfter.setFullYear(cert.validity.notBefore.getFullYear() + 1);
  const attrs = [{ name: "commonName", value: "localhost" }];
  cert.setSubject(attrs);
  cert.setIssuer(attrs);
  cert.sign(keys.privateKey);
  fs.writeFileSync(
    "server-key.pem",
    forge.pki.privateKeyToPem(keys.privateKey),
  );
  fs.writeFileSync("server-cert.pem", forge.pki.certificateToPem(cert));
}

// 3. Khởi chạy HTTPS Server
https
  .createServer(
    {
      key: fs.readFileSync("server-key.pem"),
      cert: fs.readFileSync("server-cert.pem"),
      requestCert: true,
      rejectUnauthorized: false,
    },
    async (req, res) => {
      // Luôn trả về JSON để giao diện Web hiển thị cho đẹp
      res.setHeader("Content-Type", "application/json");

      const cert = req.socket.getPeerCertificate();
      if (!cert || Object.keys(cert).length === 0) {
        res.writeHead(401);
        return res.end(
          JSON.stringify({
            success: false,
            message: "TỪ CHỐI! Không có chứng chỉ.",
          }),
        );
      }

      try {
        // In ra màn hình để bắt tận tay số Serial
        console.log(
          "🔍 Nhận được yêu cầu mở khóa từ Chứng chỉ mã:",
          cert.serialNumber,
        );

        // TÌM TRỰC TIẾP (Bỏ hẳn parseInt)
        const dbCert = await Certificate.findOne({
          serialNumber: cert.serialNumber,
        });

        if (!dbCert) {
          res.writeHead(401);
          return res.end(
            JSON.stringify({
              success: false,
              message: "TỪ CHỐI! Chứng chỉ giả mạo.",
            }),
          );
        }

        // TÍNH NĂNG "ĂN TIỀN": CHẶN CHỨNG CHỈ CŨ/ĐÃ THU HỒI
        if (dbCert.status === "REVOKED") {
          res.writeHead(403);
          return res.end(
            JSON.stringify({
              success: false,
              message: "BÁO ĐỘNG! Chứng chỉ này đã bị Admin THU HỒI.",
            }),
          );
        }

        // Cấp quyền vào kho dữ liệu
        res.writeHead(200);
        res.end(
          JSON.stringify({
            success: true,
            device: cert.subject.CN,
            secretData: [
              {
                id: "PRJ-01",
                name: "Source Code Thuật toán lõi",
                status: "Bảo mật cấp 1",
              },
              {
                id: "PRJ-02",
                name: "Báo cáo Tài chính Q4/2026",
                status: "Tuyệt mật",
              },
            ],
          }),
        );
      } catch (err) {
        res.writeHead(500);
        res.end(JSON.stringify({ success: false, message: "Lỗi hệ thống" }));
      }
    },
  )
  .listen(4433, () => {
    console.log("🛡️  Core Asset Server đang chạy tại port 4433...");
  });
