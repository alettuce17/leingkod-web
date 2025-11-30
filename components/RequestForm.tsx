"use client";

import { useState, useEffect } from "react";
import { db } from "../lib/firebase";
import { collection, addDoc, doc, onSnapshot } from "firebase/firestore";

export default function RequestForm() {
  const [requestText, setRequestText] = useState("");
  const [loading, setLoading] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [status, setStatus] = useState("Pending");

  // 1. Submit Logic
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const docRef = await addDoc(collection(db, "requests"), {
        description: requestText,
        status: "Pending",
        synced: false,
        createdAt: new Date()
      });
      
      // Save the ID to start tracking it
      setSubmittedId(docRef.id);
    } catch (error) {
      console.error("Error:", error);
      alert("Failed to send request.");
    }
    setLoading(false);
  };

  // 2. Real-time Tracking Logic (The "Listener")
  useEffect(() => {
    if (!submittedId) return;

    // This creates a live connection to that specific document
    const unsub = onSnapshot(doc(db, "requests", submittedId), (doc) => {
      if (doc.exists()) {
        const data = doc.data();
        setStatus(data.status); // Updates automatically when VB.NET changes it!
      }
    });

    return () => unsub(); // Cleanup listener
  }, [submittedId]);

  // 3. Conditional Rendering
  if (submittedId) {
    return (
      <div className="flex flex-col items-center gap-4 p-6 border rounded-lg bg-white shadow-sm">
        <h2 className="text-xl font-bold text-gray-800">Request Submitted</h2>
        <p className="text-gray-500">Reference ID: {submittedId.slice(0, 8)}...</p>
        
        {/* Status Badge */}
        <div className={`px-6 py-2 rounded-full text-white font-bold text-lg ${
          status === 'Approved' ? 'bg-green-500' : 
          status === 'Pending' ? 'bg-yellow-500' : 'bg-red-500'
        }`}>
          {status.toUpperCase()}
        </div>

        <p className="text-sm text-center text-gray-400 mt-2">
          Keep this window open. This status will update instantly when Admin approves it.
        </p>
        
        <button 
          onClick={() => { setSubmittedId(null); setRequestText(""); setStatus("Pending"); }}
          className="text-blue-500 underline text-sm mt-4"
        >
          Submit another request
        </button>
      </div>
    );
  }

  // 4. Default Form View
  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <textarea
        className="border border-gray-300 p-3 rounded-lg text-black h-32"
        placeholder="Type your request here..."
        value={requestText}
        onChange={(e) => setRequestText(e.target.value)}
        required
      />
      <button 
        type="submit" 
        disabled={loading}
        className="bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
      >
        {loading ? "Sending..." : "Submit Request"}
      </button>
    </form>
  );
}