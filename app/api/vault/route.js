import { NextResponse } from "next/server";
import https from "https";

export async function POST(request) {
  const { pemData } = await request.json();

  return new Promise((resolve) => {
    const options = {
      hostname: "localhost",
      port: 4433,
      method: "GET",
      cert: pemData,
      key: pemData,
      rejectUnauthorized: false,
    };

    const req = https.request(options, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => {
        resolve(
          NextResponse.json(JSON.parse(data), { status: res.statusCode }),
        );
      });
    });

    req.on("error", () =>
      resolve(
        NextResponse.json(
          { success: false, message: "Server Nội bộ đang sập!" },
          { status: 500 },
        ),
      ),
    );
    req.end();
  });
}
