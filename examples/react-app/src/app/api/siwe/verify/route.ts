import { NextRequest, NextResponse } from "next/server";
import { createPublicClient, http } from "viem";
import { mainnet } from "viem/chains";
import { parseSiweMessage, verifySiweMessage } from "viem/siwe";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { message?: string; signature?: `0x${string}` };
    const { message, signature } = body;

    if (!message || !signature) {
      return NextResponse.json({ error: "message and signature required" }, { status: 400 });
    }

    const parsed = parseSiweMessage(message);
    const domain = req.headers.get("host") ?? parsed.domain;

    const client = createPublicClient({ chain: mainnet, transport: http() });
    const valid = await verifySiweMessage(client, {
      address: parsed.address,
      message,
      signature,
      domain,
      nonce: parsed.nonce,
      time: new Date(),
    });

    if (!valid) {
      return NextResponse.json({ error: "Invalid SIWE signature" }, { status: 401 });
    }

    return NextResponse.json({ ok: true, address: parsed.address });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Verification failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
