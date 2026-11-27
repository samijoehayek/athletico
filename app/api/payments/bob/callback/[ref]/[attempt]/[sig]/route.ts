// app/api/payments/bob/callback/[ref]/[attempt]/[sig]/route.ts
//
// BOB's callback ("servlet" in the API doc): BOB posts {epoch, orderId, status}
// when the customer approves or rejects in the app. It's the backup for a
// customer who closed the order page; the page's own checks are the main path.
//
// BOB doesn't sign it, so the URL carries the order, the request id and a
// signature binding the two (lib/payments/token.ts), and the body's status is
// never trusted: the request is read back from BOB before anything changes.
// BOB retries after 5 and 10 minutes unless it gets HTTP 200 with res:true.

import { NextResponse } from "next/server";
import { isBobOrderId } from "@/lib/payments/bob-api";
import { reconcileBobAttempts } from "@/lib/payments/bob";
import { isValidAttemptSignature } from "@/lib/payments/token";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const OK = { res: true, response: { msg: "OK", msgAPI: "OK" } };

function refuse(status: number, msg: string) {
  return NextResponse.json({ res: false, responseError: { errCode: String(status), msg, msgAPI: msg } }, { status });
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ ref: string; attempt: string; sig: string }> },
) {
  const { ref, attempt, sig } = await params;
  const reference = decodeURIComponent(ref);
  if (!isBobOrderId(attempt) || !isValidAttemptSignature(reference, attempt, sig)) {
    return refuse(404, "This order Id was not found");
  }

  let body: { orderId?: unknown; status?: unknown } = {};
  try {
    body = await request.json();
  } catch {
    // The body only confirms which request this is; the URL already says.
  }
  if (body.orderId !== undefined && String(body.orderId) !== attempt) {
    return refuse(400, "orderId doesn't match");
  }

  console.info("[bob] callback", reference, attempt, "status", body.status);
  const result = await reconcileBobAttempts(reference, [attempt], "callback");
  // A failure here (BOB or the sheet unreachable) is answered as one, so BOB retries.
  return result.ok ? NextResponse.json(OK) : refuse(503, "Temporarily unavailable");
}
