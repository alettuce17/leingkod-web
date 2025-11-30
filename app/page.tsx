// app/page.tsx
import RequestForm from "../components/RequestForm";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 bg-gray-50">
      <div className="w-full max-w-lg bg-white p-8 rounded-xl shadow-lg">
        <h1 className="text-2xl font-bold text-center mb-2 text-gray-800">
          Leingkod Portal
        </h1>
        <p className="text-center text-gray-500 mb-6">
          Submit your request below.
        </p>
        
        {/* Load the form component */}
        <RequestForm />
      </div>
    </main>
  );
}