"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import Loader from "@/components/Common/Loader";
import Breadcrumb from "@/components/Common/Breadcrumb";

export default function PaymentSuccessPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const enrollmentId = searchParams.get("enrollmentId");
  const token = searchParams.get("token");
  const PayerID = searchParams.get("PayerID");

  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState(false);
  const [courseId, setCourseId] = useState<string | null>(null);

  useEffect(() => {
    if (!enrollmentId) {
      toast.error("Missing enrollment information");
      router.push("/courses");
      return;
    }

    // Get orderId from token (PayPal returns token as orderId)
    const orderId = token;

    if (!orderId) {
      toast.error("Missing order information");
      router.push("/courses");
      return;
    }

    // Capture the payment
    const capturePayment = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/payments/capture", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            orderId: orderId,
            enrollmentId: enrollmentId,
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.message || "Payment failed");
        }

        setSuccess(true);
        setCourseId(data.enrollment?.courseId?._id || null);
        toast.success("Payment successful! 🎉");
      } catch (err: any) {
        toast.error(err.message || "Error processing payment");
        router.push(`/payment?enrollmentId=${enrollmentId}`);
      } finally {
        setLoading(false);
      }
    };

    capturePayment();
  }, [enrollmentId, token, router]);

  if (loading) return <Loader />;

  return (
    <div className="border border-slate-700">
      <div className="bg-gradient-to-r from-[#0F172A] to-[#1E293B] text-gray-100">
        <Breadcrumb pageName="Payment Success" />
      </div>

      <div className="w-full px-4 py-20 bg-gradient-to-r from-[#0F172A] to-[#1E293B] text-gray-100">
        <div className="max-w-2xl mx-auto text-center">
          {success ? (
            <>
              <div className="mb-6">
                <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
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
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </div>
                <h1 className="text-3xl font-bold text-white mb-2">
                  Payment Successful!
                </h1>
                <p className="text-gray-300 mb-6">
                  Your payment was successful. You can now access the course.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                {courseId && (
                  <Link
                    href={`/courses/${courseId}`}
                    className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition"
                  >
                    Go to Course
                  </Link>
                )}
                <Link
                  href="/courses/my-courses"
                  className="px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white font-semibold rounded-lg transition"
                >
                  View My Courses
                </Link>
              </div>
            </>
          ) : (
            <>
              <div className="mb-6">
                <div className="w-20 h-20 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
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
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </div>
                <h1 className="text-3xl font-bold text-white mb-2">
                  Payment Failed
                </h1>
                <p className="text-gray-300 mb-6">
                  An error occurred while processing payment. Please try again.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                {enrollmentId && (
                  <Link
                    href={`/payment?enrollmentId=${enrollmentId}`}
                    className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition"
                  >
                    Try Again
                  </Link>
                )}
                <Link
                  href="/courses"
                  className="px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white font-semibold rounded-lg transition"
                >
                  Back to Courses
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

