"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSignin = async () => {
    if (!email || !password) {
      setError("Please enter both email and password");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/signin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      
      if (res.ok && data.user) {
        localStorage.setItem("userId", data.user.id);
        localStorage.setItem("userEmail", email); // Save email for navigation
        router.push("/register");
      } else {
        const errorMessage = data.error || "Sign in failed";
        setError(errorMessage);
        console.error("Sign in error:", data);
      }
    } catch (err) {
      console.error("Sign in error:", err);
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4">
      <h1 className="text-2xl font-bold">Sign In</h1>
      
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded max-w-md w-full text-center">
          <strong>Error:</strong> {error}
        </div>
      )}
      
      <input 
        className="border p-2 rounded" 
        placeholder="Email" 
        type="email"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          if (error) setError(""); // Clear error when user starts typing
        }}
        disabled={loading}
      />
      <input 
        className="border p-2 rounded" 
        placeholder="Password" 
        type="password" 
        value={password}
        onChange={(e) => {
          setPassword(e.target.value);
          if (error) setError(""); // Clear error when user starts typing
        }}
        disabled={loading}
      />
      <button 
        className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed" 
        onClick={handleSignin}
        disabled={loading}
      >
        {loading ? "Signing In..." : "Sign In"}
      </button>
      <button 
        className="text-sm underline hover:text-blue-600" 
        onClick={() => router.push("/signup")}
        disabled={loading}
      >
        Create account
      </button>
    </div>
  );
}
