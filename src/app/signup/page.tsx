"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Signup() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSignup = async () => {
    if (!form.name || !form.email || !form.password) {
      setError("Please fill in all fields");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      
      const data = await res.json();
      
      if (res.ok && data.success) {
        // Save email for future use
        localStorage.setItem("userEmail", form.email);
        alert("Account created successfully! You can now sign in.");
        router.push("/");
      } else {
        setError(data.error || "Signup failed");
        console.error("Signup error:", data);
      }
    } catch (err) {
      console.error("Signup error:", err);
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4">
      <h1 className="text-2xl font-bold">Sign Up</h1>
      
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}
      
      <input 
        className="border p-2 rounded" 
        placeholder="Name" 
        value={form.name}
        onChange={(e) => setForm({ ...form, name: e.target.value })}
        disabled={loading}
      />
      <input 
        className="border p-2 rounded" 
        placeholder="Email" 
        type="email"
        value={form.email}
        onChange={(e) => setForm({ ...form, email: e.target.value })}
        disabled={loading}
      />
      <input 
        className="border p-2 rounded" 
        placeholder="Password" 
        type="password" 
        value={form.password}
        onChange={(e) => setForm({ ...form, password: e.target.value })}
        disabled={loading}
      />
      <button 
        className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed" 
        onClick={handleSignup}
        disabled={loading}
      >
        {loading ? "Creating Account..." : "Sign Up"}
      </button>
      <button 
        className="text-sm underline hover:text-blue-600" 
        onClick={() => router.push("/")}
        disabled={loading}
      >
        Already have an account? Sign In
      </button>
    </div>
  );
}
