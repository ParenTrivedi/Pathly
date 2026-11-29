import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

declare global {
  var __pathlyOtpNonceMap: Map<string, string> | undefined;
}

const nonceMap =
  globalThis.__pathlyOtpNonceMap ?? new Map<string, string>();
globalThis.__pathlyOtpNonceMap = nonceMap;

function getOtpSecret(): string {
  return (
    process.env.OTP_SECRET ||
    process.env.GEMINI_API_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    "pathly-dev-otp-secret"
  );
}

export async function POST(req: NextRequest) {
  try {
    const { email, otp, challengeToken } = await req.json();
    const normalizedEmail = String(email || "").trim().toLowerCase();
    const submittedOtp = String(otp || "").trim();

    if (!challengeToken || !submittedOtp || submittedOtp.length !== 6) {
      return NextResponse.json(
        { error: "Please enter the 6-digit code." },
        { status: 400 }
      );
    }

    const [payload, sig] = String(challengeToken).split(".");
    if (!payload || !sig) {
      return NextResponse.json(
        { error: "Invalid verification session. Click Resend Code." },
        { status: 400 }
      );
    }

    const expectedSig = crypto
      .createHmac("sha256", getOtpSecret())
      .update(payload)
      .digest("base64url");

    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expectedSig);
    if (
      sigBuf.length !== expBuf.length ||
      !crypto.timingSafeEqual(sigBuf, expBuf)
    ) {
      return NextResponse.json(
        { error: "Verification token tampered or invalid." },
        { status: 400 }
      );
    }

    const decoded = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as {
      email: string;
      otp: string;
      nonce: string;
      exp: number;
    };

    if (Date.now() > decoded.exp) {
      return NextResponse.json(
        { error: "Code expired. Click Resend Code for a new 6-digit OTP." },
        { status: 400 }
      );
    }

    if (decoded.email !== normalizedEmail) {
      return NextResponse.json(
        { error: "Email mismatch. Please restart signup." },
        { status: 400 }
      );
    }

    // Reject older codes if user clicked Resend
    const latestNonce = nonceMap.get(normalizedEmail);
    if (latestNonce && latestNonce !== decoded.nonce) {
      return NextResponse.json(
        { error: "This code was replaced. Please enter the newest 6-digit code." },
        { status: 400 }
      );
    }

    if (decoded.otp !== submittedOtp) {
      return NextResponse.json(
        { error: "Incorrect 6-digit code. Please check and try again." },
        { status: 401 }
      );
    }

    // Consume OTP so it cannot be reused
    nonceMap.delete(normalizedEmail);

    return NextResponse.json({ verified: true });
  } catch {
    return NextResponse.json(
      { error: "Verification failed." },
      { status: 500 }
    );
  }
}