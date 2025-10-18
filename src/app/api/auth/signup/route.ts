import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function POST(req: Request) {
  try {
    const { name, email, password } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json({ error: "Name, email, and password are required" }, { status: 400 });
    }

    console.log("Attempting signup for email:", email);

    // Check if user already exists
    const { data: existing, error: checkError } = await supabaseAdmin
      .from("users")
      .select("*")
      .eq("email", email)
      .single();

    if (checkError && checkError.code !== 'PGRST116') {
      // PGRST116 is "not found" error, which is expected for new users
      console.error("Error checking existing user:", checkError);
      return NextResponse.json({ 
        error: "Database error", 
        details: checkError.message 
      }, { status: 500 });
    }

    if (existing) {
      console.log("User already exists with email:", email);
      return NextResponse.json({ error: "Email already exists" }, { status: 400 });
    }

    // Create new user
    const { data: newUser, error: insertError } = await supabaseAdmin
      .from("users")
      .insert([{ name, email, password }])
      .select()
      .single();

    if (insertError) {
      console.error("Error creating user:", insertError);
      return NextResponse.json({ 
        error: "Failed to create user", 
        details: insertError.message 
      }, { status: 500 });
    }

    console.log("Signup successful for user:", newUser.id);
    return NextResponse.json({ 
      success: true, 
      user: newUser 
    });
  } catch (error) {
    console.error("Signup API error:", error);
    return NextResponse.json({ 
      error: "Internal server error",
      details: error instanceof Error ? error.message : "Unknown error"
    }, { status: 500 });
  }
}
