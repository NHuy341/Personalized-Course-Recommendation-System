"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Breadcrumb from "@/components/Common/Breadcrumb";

export default function PaymentCancelPage() {
  const searchParams = useSearchParams();
  const enrollmentId = searchParams.get("enrollmentId");

  return (
    <div className="border border-slate-700">
      <div className="bg-gradient-to-r from-[#0F172A] to-[#1E293B] text-gray-100">
        <Breadcrumb pageName="Payment Cancelled" />
      </div>

      <div className="w-full px-4 py-20 bg-gradient-to-r from-[#0F172A] to-[#1E293B] text-gray-100">
        <div className="max-w-2xl mx-auto text-center">
          <div className="mb-6">
            <div className="w-20 h-20 bg-yellow-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-12 h-12 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">
              Payment Cancelled
            </h1>
            <p className="text-gray-300 mb-6">
              You have cancelled the payment process. You can try again anytime.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {enrollmentId && (
              <Link
                href={`/payment?enrollmentId=${enrollmentId}`}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition"
              >
                Retry Payment
              </Link>
            )}
            <Link
              href="/courses"
              className="px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white font-semibold rounded-lg transition"
            >
              Back to Courses
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

