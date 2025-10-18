import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userEmail = searchParams.get('userEmail');

    if (!userEmail) {
      return NextResponse.json({ error: "User email is required" }, { status: 400 });
    }

    // Fetch all registrations for the user
    const { data: registrations, error } = await supabaseAdmin
      .from("registrations")
      .select("*")
      .eq("user_email", userEmail)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Database query error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Parse entry_details JSON for each registration
    const registrationsWithParsedEntries = registrations.map(reg => ({
      ...reg,
      entry_details: reg.entry_details ? JSON.parse(reg.entry_details) : []
    }));

    return NextResponse.json({ 
      registrations: registrationsWithParsedEntries,
      total: registrationsWithParsedEntries.length 
    });
  } catch (error) {
    console.error("API error:", error);
    return NextResponse.json({ 
      error: "Failed to fetch registrations",
      details: error instanceof Error ? error.message : "Unknown error"
    }, { status: 500 });
  }
}
