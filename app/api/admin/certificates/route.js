import { NextResponse } from "next/server";
import connectMongo from "@/lib/mongodb";
import Certificate from "@/models/Certificate";
import User from "@/models/User";
import Device from "@/models/Device";

export async function GET() {
  try {
    await connectMongo();
    const certs = await Certificate.find()
      .populate("userId", "fullName username")
      .populate("deviceId", "os macAddress isCompliant")
      .sort({ issuedAt: -1 });

    return NextResponse.json(certs);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    await connectMongo();
    const { id } = await request.json();
    const updatedCert = await Certificate.findByIdAndUpdate(
      id,
      { status: "REVOKED" },
      { new: true },
    );
    return NextResponse.json(updatedCert);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
