import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

declare global {
  // Stores only the latest active OTP nonce per email in memory to invalidate older codes on Resend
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
    const { email } = await req.json();
    const normalizedEmail = String(email || "").trim().toLowerCase();

    if (!normalizedEmail || !normalizedEmail.includes("@")) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    // Generate a fresh 6-digit OTP every time Send or Resend is clicked
    const otp = crypto.randomInt(100000, 1000000).toString();
    const nonce = crypto.randomBytes(16).toString("hex");
    const exp = Date.now() + 5 * 60 * 1000; // 5 minutes

    // Invalidate previous OTP for this email
    nonceMap.set(normalizedEmail, nonce);

    const payload = Buffer.from(
      JSON.stringify({ email: normalizedEmail, otp, nonce, exp })
    ).toString("base64url");

    const sig = crypto
      .createHmac("sha256", getOtpSecret())
      .update(payload)
      .digest("base64url");

    const challengeToken = `${payload}.${sig}`;

    // Send real email if RESEND_API_KEY is configured in .env.local
    const resendKey = process.env.RESEND_API_KEY;
    let emailSent = false;

    if (resendKey) {
      const fromEmail =
        process.env.OTP_FROM_EMAIL || "PATHLY <onboarding@resend.dev>";

      const mailRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [normalizedEmail],
          subject: `${otp} is your PATHLY verification code`,
          html: `
            <div style="font-family: sans-serif; max-width: 460px; margin: auto; padding: 24px;">
              <h2 style="color: #4f46e5;">Verify your PATHLY account</h2>
              <p>Enter this 6-digit verification code to complete your signup. It expires in 5 minutes:</p>
              <div style="font-size: 32px; font-weight: bold; letter-spacing: 8px; background: #f1f5f9; padding: 16px; text-align: center; border-radius: 12px; margin: 20px 0;">
                ${otp}
              </div>
              <p style="font-size: 12px; color: #64748b;">If you did not request this code, ignore this email. Your email is not saved until you enter this code.</p>
            </div>
          `,
        }),
      });

      if (!mailRes.ok) {
        const errText = await mailRes.text();
        console.error("[PATHLY OTP] Resend email failed:", errText);
        return NextResponse.json(
          { error: "Failed to send OTP email. Check RESEND_API_KEY / sender." },
          { status: 502 }
        );
      }
      emailSent = true;
    } else {
      console.log(
        `\n[PATHLY OTP] 6-digit code for ${normalizedEmail}: ${otp} (expires in 5 min)\n`
      );
    }

    return NextResponse.json({
      challengeToken,
      emailSent,
      // Only exposes devOtp locally when RESEND_API_KEY is not configured yet
      devOtp: !emailSent && process.env.NODE_ENV !== "production" ? otp : undefined,
    });
  } catch {
    return NextResponse.json(
      { error: "Could not generate verification code." },
      { status: 500 }
    );
  }
}