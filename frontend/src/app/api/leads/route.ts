import { NextResponse } from 'next/server';

declare global {
  var leadsDb: Map<string, any>;
  var messagesDb: Map<string, any>;
}

export async function GET() {
  try {
    if (!global.leadsDb) {
      return NextResponse.json([]);
    }

    const leadsArray = Array.from(global.leadsDb.values());
    // Sort newest first
    leadsArray.sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    
    return NextResponse.json(leadsArray);
  } catch (error) {
    console.error("API Error /leads:", error);
    return NextResponse.json({ error: "Failed to fetch leads" }, { status: 500 });
  }
}
