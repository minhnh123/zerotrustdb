import { NextResponse } from "next/server";
import connectMongo from "@/lib/mongodb";
import User from "@/models/User";
import jwt from "jsonwebtoken";

const SECRET_KEY = "ZeroTrust_Super_Secret_Key_2026"; // Khóa bí mật ký JWT

export async function POST(request) {
  try {
    await connectMongo();
    const { username, password } = await request.json();

    // 1. Tự động tạo user mẫu cho buổi Demo nếu DB trống
    let user = await User.findOne({ username });
    if (!user && username === "nhatminh") {
      user = await User.create({
        username: "nhatminh",
        password: "123", // Demo nên lưu pass gốc, thực tế sẽ dùng bcrypt
        fullName: "Trần Nhật Minh",
        role: "USER",
      });
    }

    // 2. Kiểm tra thông tin
    if (!user || user.password !== password) {
      return NextResponse.json(
        { success: false, message: "Sai tên đăng nhập hoặc mật khẩu!" },
        { status: 401 },
      );
    }

    if (!user.isActive) {
      return NextResponse.json(
        { success: false, message: "Tài khoản đã bị khóa!" },
        { status: 403 },
      );
    }

    // 3. Cấp phát thẻ phạt JWT Token
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      SECRET_KEY,
      { expiresIn: "2h" }, // Token sống trong 2 tiếng
    );

    return NextResponse.json({
      success: true,
      token,
      user: { id: user._id, fullName: user.fullName, role: user.role },
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 },
    );
  }
}
