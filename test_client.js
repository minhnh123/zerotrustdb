const https = require("https");
const fs = require("fs");

// BẠN ĐỔI TÊN FILE NÀY THÀNH FILE .PEM BẠN ĐANG CÓ TRONG MÁY NHÉ
// Ví dụ: 'BYOD_Cert_64928287.pem'
const CERT_FILE_NAME = "BYOD_Cert_64928287.pem";

try {
  const certData = fs.readFileSync(CERT_FILE_NAME);

  const options = {
    hostname: "localhost",
    port: 4433,
    path: "/data",
    method: "GET",
    cert: certData, // Nạp Chứng chỉ
    key: certData, // Nạp Khóa bí mật (cùng nằm trong file .pem)
    rejectUnauthorized: false, // Bỏ qua cảnh báo Server tự ký
  };

  console.log(
    `\n🚀 Đang dùng chứng chỉ [${CERT_FILE_NAME}] để mở khóa Server Tài Nguyên...`,
  );

  const req = https.request(options, (res) => {
    let data = "";
    res.on("data", (chunk) => {
      data += chunk;
    });
    res.on("end", () => {
      console.log("\n================ KẾT QUẢ TỪ SERVER ================");
      console.log(data);
      console.log("===================================================\n");
    });
  });

  req.on("error", (error) => {
    console.error("⛔ Lỗi kết nối:", error.message);
  });

  req.end();
} catch (error) {
  console.log(
    `⛔ Lỗi: Không tìm thấy file ${CERT_FILE_NAME}. Bạn kiểm tra lại tên file nhé!`,
  );
}
