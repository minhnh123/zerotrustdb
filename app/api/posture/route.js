import { NextResponse } from "next/server";
import connectMongo from "@/lib/mongodb";
import Device from "@/models/Device";
import Certificate from "@/models/Certificate";
import Policy from "@/models/Policy"; // <--- Thêm dòng này
import forge from "node-forge";

export async function POST(request) {
  try {
    await connectMongo();

    const body = await request.json();
    const { userId, macAddress, os, firewallStatus, antivirusStatus } = body;

    // --- 1. LẤY CHÍNH SÁCH TỪ DATABASE ---
    let policy = await Policy.findOne({ name: "Global_ZeroTrust_Policy" });
    if (!policy) policy = { requireFirewall: true, requireAntivirus: true };

    // --- 2. ĐÁNH GIÁ ZERO TRUST THEO POLICY ĐỘNG ---
    let isCompliant = true;
    let failReasons = [];

    if (policy.requireFirewall && !firewallStatus) {
      isCompliant = false;
      failReasons.push("Tường lửa đang tắt");
    }
    if (policy.requireAntivirus && !antivirusStatus) {
      isCompliant = false;
      failReasons.push("Diệt virus đang tắt");
    }

    // Lưu thiết bị
    const deviceRecord = await Device.findOneAndUpdate(
      { macAddress: macAddress },
      {
        userId,
        os,
        firewallStatus,
        antivirusStatus,
        isCompliant,
        lastCheck: Date.now(),
      },
      { returnDocument: "after", upsert: true },
    );

    if (!isCompliant) {
      return NextResponse.json(
        {
          success: false,
          message: `Từ chối truy cập! Vi phạm policy: ${failReasons.join(" và ")}.`,
        },
        { status: 403 },
      );
    }

    // --- 3. BẮT ĐẦU SINH CHỨNG CHỈ (Phần này giữ nguyên) ---
    const keys = forge.pki.rsa.generateKeyPair(2048);

    const cert = forge.pki.createCertificate();
    cert.publicKey = keys.publicKey;
    cert.serialNumber = Math.floor(Math.random() * 100000000).toString();
    cert.validity.notBefore = new Date();
    cert.validity.notAfter = new Date();
    cert.validity.notAfter.setFullYear(
      cert.validity.notBefore.getFullYear() + 1,
    );

    const attrs = [{ name: "commonName", value: `BYOD-${macAddress}` }];
    cert.setSubject(attrs);
    cert.setIssuer(attrs);
    cert.sign(keys.privateKey);

    const pemCert = forge.pki.certificateToPem(cert);
    const pemPrivateKey = forge.pki.privateKeyToPem(keys.privateKey);

    // Lưu DB
    await Certificate.create({
      userId: userId,
      deviceId: deviceRecord._id,
      serialNumber: cert.serialNumber,
      publicKey: forge.pki.publicKeyToPem(keys.publicKey),
      status: "ACTIVE",
      expiresAt: cert.validity.notAfter,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Thiết bị đạt chuẩn Zero Trust. Đã sinh chứng chỉ mạng!",
        certificateData: pemCert + "\n" + pemPrivateKey,
        serialNumber: cert.serialNumber,
      },
      { status: 200 },
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 },
    );
  }
}
