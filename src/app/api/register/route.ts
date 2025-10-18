import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { v4 as uuidv4 } from "uuid";

export async function POST(req: Request) {
  const { userId, camp, entries, entryDetails, userDetails } = await req.json();
  if (!userId || !camp || !entries || !entryDetails)
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });

  const amount = entries * 10 * 100; // Amount in paise

  const registrationData = {
    id: uuidv4(),
    user_id: userId,
    camp,
    entries,
    amount,
    paid: false,
    user_name: userDetails?.name || "",
    user_email: userDetails?.email || userId,
    user_phone: userDetails?.phone || "",
    entry_details: JSON.stringify(entryDetails), // Store entry details as JSON
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };

  const { data, error } = await supabaseAdmin
    .from("registrations")
    .insert([registrationData])
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ registrationId: data.id });
}
