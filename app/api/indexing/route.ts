import { NextResponse } from "next/server";
import { indexSampleData } from "@/lib/indexing";

export async function POST() {
    try {
        const result = await indexSampleData();
        return NextResponse.json(result);
    } catch (error: any) {
        console.error("Indexing API Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
