import { NextRequest, NextResponse } from "next/server";
import { runAgent } from "@/agent";
import { saveChatMessage, getChatHistory } from "@/lib/queries";

export async function POST(req: NextRequest) {
  const { message } = (await req.json()) as { message: string };

  if (!message?.trim()) {
    return NextResponse.json({ error: "Empty message" }, { status: 400 });
  }

  saveChatMessage("user", message);

  const reply = await runAgent("chat", message);

  saveChatMessage("assistant", reply);

  return NextResponse.json({ reply });
}

export async function GET() {
  const history = getChatHistory();
  return NextResponse.json({ messages: history });
}
