import { NextResponse } from "next/server";
import connectMongo from "@/lib/mongodb";
import Policy from "@/models/Policy";

export async function GET() {
  try {
    await connectMongo();
    let policy = await Policy.findOne({ name: "Global_ZeroTrust_Policy" });
    if (!policy) {
      policy = await Policy.create({});
    }
    return NextResponse.json(policy);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    await connectMongo();
    const body = await request.json();
    const updatedPolicy = await Policy.findOneAndUpdate(
      { name: "Global_ZeroTrust_Policy" },
      {
        $set: {
          requireFirewall: body.requireFirewall,
          requireAntivirus: body.requireAntivirus,
        },
      },
      { new: true, upsert: true },
    );
    return NextResponse.json(updatedPolicy);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
