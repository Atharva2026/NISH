"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

interface Entry {
  id: string;
  name: string;
  email: string;
}

interface Registration {
  id: string;
  user_id: string;
  camp: string;
  entries: number;
  amount: number;
  paid: boolean;
  user_name: string;
  user_email: string;
  user_phone: string;
  entry_details: Entry[];
  payment_id?: string;
  order_id?: string;
  payment_completed_at?: string;
  created_at: string;
  updated_at: string;
}

export default function Registrations() {
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const router = useRouter();

  useEffect(() => {
    // Get user email from localStorage
    const savedEmail = localStorage.getItem('userEmail');
    const userId = localStorage.getItem('userId');
    
    if (savedEmail && userId) {
      // User is signed in, show their registrations directly
      setUserEmail(savedEmail);
      fetchRegistrations(savedEmail);
    } else {
      // User is not signed in, show email input form
      setLoading(false);
    }
  }, [router]);

  const fetchRegistrations = async (email: string) => {
    try {
      setLoading(true);
      const response = await fetch(`/api/registrations?userEmail=${encodeURIComponent(email)}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch registrations');
      }

      const data = await response.json();
      setRegistrations(data.registrations || []);
    } catch (err) {
      console.error('Error fetching registrations:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch registrations');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatAmount = (amountInPaise: number) => {
    return `₹${amountInPaise / 100}`;
  };

  // Show email input form if no email is set
  if (!userEmail && !loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 px-4">
        <div className="max-w-md mx-auto">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h1 className="text-2xl font-bold text-center mb-6">View Your Registrations</h1>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Enter your email address
                </label>
                <input
                  type="email"
                  value={userEmail}
                  onChange={(e) => setUserEmail(e.target.value)}
                  className="w-full border border-gray-300 p-3 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter your email"
                />
              </div>
              <button
                onClick={() => fetchRegistrations(userEmail)}
                disabled={!userEmail}
                className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-medium"
              >
                View Registrations
              </button>
              <div className="space-y-2">
                <button
                  onClick={() => router.push('/register')}
                  className="w-full bg-green-600 text-white py-3 px-4 rounded-md hover:bg-green-700 transition-colors font-medium"
                >
                  Make New Registration
                </button>
                <button
                  onClick={() => router.push('/')}
                  className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 transition-colors font-medium"
                >
                  Sign In First
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <div className="text-xl">Loading your registrations...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <div className="text-red-600 text-xl mb-4">Error: {error}</div>
        <button
          onClick={() => fetchRegistrations(userEmail)}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-900">Your Registrations</h1>
            <p className="text-gray-600 mt-2">View and manage all your camp registrations</p>
          </div>

          {registrations.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-gray-500 text-xl mb-4">No registrations found</div>
              <p className="text-gray-400 mb-6">You haven't made any registrations yet.</p>
              <button
                onClick={() => router.push('/register')}
                className="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 transition-colors"
              >
                Make Your First Registration
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {registrations.map((registration) => (
                <div key={registration.id} className="border border-gray-200 rounded-lg p-6 bg-white shadow-sm">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900">{registration.camp}</h3>
                      <p className="text-gray-700 font-medium">Registration ID: {registration.id.slice(0, 8)}...</p>
                    </div>
                    <div className="text-right">
                      <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                        registration.paid 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {registration.paid ? 'Paid' : 'Pending'}
                      </div>
                      <p className="text-gray-600 text-sm mt-1 font-medium">{formatDate(registration.created_at)}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-3 text-base">Registration Details</h4>
                      <div className="space-y-1 text-sm">
                        <p className="text-gray-800"><span className="font-medium text-gray-900">Name:</span> {registration.user_name}</p>
                        <p className="text-gray-800"><span className="font-medium text-gray-900">Email:</span> {registration.user_email}</p>
                        <p className="text-gray-800"><span className="font-medium text-gray-900">Phone:</span> {registration.user_phone}</p>
                        <p className="text-gray-800"><span className="font-medium text-gray-900">Total Entries:</span> {registration.entries}</p>
                        <p className="text-gray-800"><span className="font-medium text-gray-900">Amount:</span> {formatAmount(registration.amount)}</p>
                      </div>
                    </div>

                    {registration.paid && (
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-3 text-base">Payment Details</h4>
                        <div className="space-y-1 text-sm">
                          <p className="text-gray-800"><span className="font-medium text-gray-900">Payment ID:</span> {registration.payment_id}</p>
                          <p className="text-gray-800"><span className="font-medium text-gray-900">Paid on:</span> {formatDate(registration.payment_completed_at!)}</p>
                        </div>
                      </div>
                    )}
                  </div>

                  <div>
                    <h4 className="font-semibold text-gray-900 mb-3 text-base">Entry Details</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {registration.entry_details.map((entry, index) => (
                        <div key={entry.id} className="bg-white p-3 rounded-md border shadow-sm">
                          <div className="flex justify-between items-center mb-2">
                            <span className="font-semibold text-sm text-gray-900">Entry {index + 1}</span>
                          </div>
                          <p className="text-sm text-gray-800 mb-1"><span className="font-medium text-gray-900">Name:</span> {entry.name}</p>
                          <p className="text-sm text-gray-800"><span className="font-medium text-gray-900">Email:</span> {entry.email}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
