"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Navigation() {
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const router = useRouter();

  useEffect(() => {
    // Check if user is signed in
    const checkAuthStatus = () => {
      const savedEmail = localStorage.getItem('userEmail');
      const userId = localStorage.getItem('userId');
      
      if (savedEmail && userId) {
        setIsSignedIn(true);
        setUserEmail(savedEmail);
      } else {
        setIsSignedIn(false);
        setUserEmail("");
      }
    };

    checkAuthStatus();

    // Listen for storage changes (when user signs in/out in another tab)
    window.addEventListener('storage', checkAuthStatus);
    
    return () => {
      window.removeEventListener('storage', checkAuthStatus);
    };
  }, []);

  const handleSignOut = () => {
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userId');
    setIsSignedIn(false);
    setUserEmail("");
    router.push('/');
  };

  const handleSignIn = () => {
    router.push('/');
  };

  const handleViewRegistrations = () => {
    if (isSignedIn) {
      router.push('/registrations');
    } else {
      // If not signed in, redirect to home page to sign in first
      router.push('/');
    }
  };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo/Brand */}
          <div className="flex items-center">
            <h1 className="text-xl font-bold text-gray-900">Camp Registration</h1>
          </div>

          {/* Navigation Links */}
          <div className="flex items-center space-x-4">
            <button
              onClick={() => router.push('/register')}
              className="text-gray-700 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium transition-colors"
            >
              Register
            </button>
            
            <button
              onClick={handleViewRegistrations}
              className="text-gray-700 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium transition-colors"
            >
              View Registrations
            </button>

            {/* Auth Section */}
            <div className="flex items-center space-x-3 ml-4 pl-4 border-l border-gray-200">
              {isSignedIn ? (
                <>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-sm text-gray-700">{userEmail}</span>
                  </div>
                  <button
                    onClick={handleSignOut}
                    className="bg-red-600 text-white px-3 py-1 rounded-md text-sm hover:bg-red-700 transition-colors"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <button
                  onClick={handleSignIn}
                  className="bg-blue-600 text-white px-3 py-1 rounded-md text-sm hover:bg-blue-700 transition-colors"
                >
                  Sign In
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
