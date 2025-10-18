"use client";

import { useState } from "react";

interface Entry {
  id: string;
  name: string;
  email: string;
}

export default function Register() {
  const [loading, setLoading] = useState(false);
  const [userDetails, setUserDetails] = useState({
    name: "",
    email: "",
    phone: ""
  });
  const [entries, setEntries] = useState<Entry[]>([
    {
      id: "1",
      name: "",
      email: ""
    }
  ]);

  // Add a new entry
  const addEntry = () => {
    const newEntry: Entry = {
      id: Date.now().toString(),
      name: "",
      email: userDetails.email // Default to logged-in user's email
    };
    setEntries([...entries, newEntry]);
  };

  // Remove an entry
  const removeEntry = (id: string) => {
    if (entries.length > 1) {
      setEntries(entries.filter(entry => entry.id !== id));
    }
  };

  // Update entry details
  const updateEntry = (id: string, field: keyof Entry, value: string) => {
    setEntries(entries.map(entry => 
      entry.id === id ? { ...entry, [field]: value } : entry
    ));
  };

  const handlePayment = async () => {
    if (!userDetails.name || !userDetails.email || !userDetails.phone) {
      alert("Please fill in all user details");
      return;
    }

    // Validate all entries
    const invalidEntries = entries.filter(entry => !entry.name || !entry.email);
    if (invalidEntries.length > 0) {
      alert("Please fill in all entry details (name and email for each entry)");
      return;
    }

    setLoading(true);

    try {
      // 1️⃣ Create registration record first
      const registrationRes = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          userId: userDetails.email, // Using email as user ID for simplicity
          camp: "Summer Camp 2024",
          entries: entries.length, // Number of entries
          entryDetails: entries, // Individual entry details
          userDetails: userDetails
        }),
      });

      if (!registrationRes.ok) {
        throw new Error("Failed to create registration");
      }

      const { registrationId } = await registrationRes.json();
      const amount = entries.length * 10; // ₹10 per entry

      // 2️⃣ Create Razorpay order from our API route
      const orderRes = await fetch("/api/razorpay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount }),
      });

      if (!orderRes.ok) {
        throw new Error("Failed to create payment order");
      }

      const order = await orderRes.json();

      // 3️⃣ Open Razorpay Checkout
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
        amount: order.amount,
        currency: order.currency,
        name: "Camp Registration",
        description: `Register for camp - ${entries} entries`,
        order_id: order.id,
        handler: async function (response: any) {
          try {
            // 4️⃣ Verify payment and update registration
            const verifyRes = await fetch("/api/verify-payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                registrationId: registrationId
              }),
            });

            if (verifyRes.ok) {
              // Save user email to localStorage for future use
              localStorage.setItem('userEmail', userDetails.email);
              
              alert("Payment successful! Registration completed! 🎉");
              
              // Show success message with options
              const showRegistrations = window.confirm(
                "Registration completed successfully! Would you like to view your registrations?"
              );
              
              if (showRegistrations) {
                window.location.href = '/registrations';
              } else {
                // Reset form
                setUserDetails({ name: "", email: "", phone: "" });
                setEntries([{
                  id: "1",
                  name: "",
                  email: ""
                }]);
              }
            } else {
              alert("Payment verification failed. Please contact support.");
            }
          } catch (error) {
            console.error("Payment verification error:", error);
            alert("Payment verification failed. Please contact support.");
          }
        },
        prefill: {
          name: userDetails.name,
          email: userDetails.email,
          contact: userDetails.phone,
        },
        theme: { color: "#3399cc" },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (error) {
      console.error("Payment setup error:", error);
      alert("Failed to initiate payment. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-6 p-4">
      <div className="bg-white p-8 rounded-lg shadow-lg w-full max-w-md">
        <h1 className="text-2xl font-bold text-black text-center mb-6">Camp Registration</h1>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Full Name
            </label>
            <input
              type="text"
              value={userDetails.name}
              onChange={(e) => setUserDetails(prev => ({ ...prev, name: e.target.value }))}
              className="w-full border border-gray-300 p-3 text-black rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter your full name"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email Address
            </label>
            <input
              type="email"
              value={userDetails.email}
              onChange={(e) => setUserDetails(prev => ({ ...prev, email: e.target.value }))}
              className="w-full border text-black border-gray-300 p-3 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter your email"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Phone Number
            </label>
            <input
              type="tel"
              value={userDetails.phone}
              onChange={(e) => setUserDetails(prev => ({ ...prev, phone: e.target.value }))}
              className="w-full border text-black border-gray-300 p-3 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter your phone number"
              required
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-3">
              <label className="block text-sm font-medium text-gray-700">
                Entries (₹10 each)
              </label>
              <button
                type="button"
                onClick={addEntry}
                className="bg-green-600 text-white px-3 py-1 rounded-md text-sm hover:bg-green-700 transition-colors"
              >
                + Add Entry
              </button>
            </div>
            
            <div className="space-y-3 max-h-60 overflow-y-auto">
              {entries.map((entry, index) => (
                <div key={entry.id} className="border border-gray-300 rounded-md p-3 bg-gray-50">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-gray-600">Entry {index + 1}</span>
                    {entries.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeEntry(entry.id)}
                        className="text-red-600 hover:text-red-800 text-sm"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Name</label>
                      <input
                        type="text"
                        value={entry.name}
                        onChange={(e) => updateEntry(entry.id, 'name', e.target.value)}
                        className="w-full border text-black border-gray-300 p-2 rounded-md text-sm focus:ring-1 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Enter name"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Email</label>
                      <input
                        type="email"
                        value={entry.email}
                        onChange={(e) => updateEntry(entry.id, 'email', e.target.value)}
                        className="w-full border text-black border-gray-300 p-2 rounded-md text-sm focus:ring-1 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Enter email"
                        required  
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-gray-50 p-4 rounded-md">
            <div className="flex justify-between items-center text-black">
              <span className="font-medium">Total Entries: {entries.length}</span>
              <span className="font-medium">Total Amount:</span>
              <span className="text-xl font-bold text-green-600">₹{entries.length * 10}</span>
            </div>
          </div>

          <button
            onClick={handlePayment}
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-medium"
          >
            {loading ? "Processing..." : "Pay Now"}
          </button>
        </div>
      </div>
    </div>
  );
}
