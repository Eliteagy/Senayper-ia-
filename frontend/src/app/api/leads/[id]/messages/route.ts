import { NextRequest, NextResponse } from 'next/server';

declare global {
  var leadsDb: Map<string, any>;
  var messagesDb: Map<string, any>;
}

export async function GET(
  request: NextRequest,
  { params }: any
) {
  try {
    const id = params.id;

    if (!global.messagesDb || !global.messagesDb.has(id)) {
      return NextResponse.json([]);
    }

    const messages = global.messagesDb.get(id);
    return NextResponse.json(messages);

  } catch (error) {
    console.error("API Error /leads/[id]/messages:", error);
    return NextResponse.json({ error: "Failed to fetch messages" }, { status: 500 });
  }
}
