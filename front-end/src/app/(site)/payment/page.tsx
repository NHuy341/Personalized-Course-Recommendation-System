"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Loader from "@/components/Common/Loader";
import Breadcrumb from "@/components/Common/Breadcrumb";

type Course = {
  _id: string;
  title: string;
  description: string;
  price: number;
  thumbnailUrl?: string;
};

type Enrollment = {
  _id: string;
  courseId: Course;
  paymentStatus: string;
};

export default function PaymentPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const enrollmentId = searchParams.get("enrollmentId");

  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [approvalUrl, setApprovalUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!enrollmentId) {
      toast.error("Invalid enrollment ID");
      router.push("/courses");
      return;
    }

    // Fetch enrollment details
    const fetchEnrollment = async () => {
      try {
        const res = await fetch(
          `http://localhost:5000/api/enrollments/${enrollmentId}`,
          { credentials: "include" }
        );
        const data = await res.json();
        if (!res.ok) throw new Error(data?.message || "Failed to load enrollment");

        if (data.enrollment.paymentStatus === "paid") {
          toast.success("Course has already been paid!");
          router.push(`/courses/${data.enrollment.courseId._id}`);
          return;
        }

        setEnrollment(data.enrollment);

        // Create PayPal payment
        const paymentRes = await fetch(
          "http://localhost:5000/api/payments/create",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({
              enrollmentId: enrollmentId,
              courseId: data.enrollment.courseId._id,
            }),
          }
        );

        // Check if response is JSON
        const contentType = paymentRes.headers.get("content-type");
        if (!contentType || !contentType.includes("application/json")) {
          const text = await paymentRes.text();
          console.error("Non-JSON response:", text);
          throw new Error(
            "Payment service is not responding correctly. Please check if payment service is running."
          );
        }

        const paymentData = await paymentRes.json();
        if (!paymentRes.ok) {
          throw new Error(paymentData?.message || "Failed to create payment");
        }

        if (!paymentData.approvalUrl) {
          throw new Error("Failed to receive PayPal approval URL");
        }

        setApprovalUrl(paymentData.approvalUrl);
      } catch (err: any) {
        console.error("Payment error:", err);
        const errorMessage = err.message || "Error loading payment information";
        
        // Check if it's a JSON parsing error
        if (errorMessage.includes("JSON") || errorMessage.includes("<!DOCTYPE")) {
          toast.error(
            "Payment service is unavailable. Please ensure payment service is running on port 5009."
          );
        } else {
          toast.error(errorMessage);
        }
        
        // Don't redirect immediately, let user see the error
        setTimeout(() => {
          router.push("/courses");
        }, 3000);
      } finally {
        setLoading(false);
      }
    };

    fetchEnrollment();
  }, [enrollmentId, router]);

  const handlePayPalRedirect = () => {
    if (approvalUrl) {
      setProcessing(true);
      window.location.href = approvalUrl;
    }
  };

  if (loading) return <Loader />;

  if (!enrollment) {
    return (
      <div className="container mx-auto px-4 py-20 text-center text-gray-600">
        Enrollment information not found
      </div>
    );
  }

  const course = enrollment.courseId as unknown as Course;

  return (
    <div className="border border-slate-700">
      <div className="bg-gradient-to-r from-[#0F172A] to-[#1E293B] text-gray-100">
        <Breadcrumb pageName="Payment" />
      </div>

      <div className="w-full px-4 py-10 bg-gradient-to-r from-[#0F172A] to-[#1E293B] text-gray-100">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-3xl font-bold text-white mb-6">
            Course Payment
          </h1>

          {/* Course Info */}
          <div className="bg-gray-800 rounded-lg p-6 mb-6">
            {course.thumbnailUrl && (
              <img
                src={course.thumbnailUrl}
                alt={course.title}
                className="w-full h-48 object-cover rounded-lg mb-4"
              />
            )}
            <h2 className="text-2xl font-semibold text-white mb-2">
              {course.title}
            </h2>
            <p className="text-gray-300 mb-4">{course.description}</p>
            <div className="flex justify-between items-center pt-4 border-t border-gray-700">
              <span className="text-lg text-gray-300">Total Amount:</span>
              <span className="text-2xl font-bold text-green-400">
                ${(course.price > 1000 ? course.price / 26000 : course.price).toFixed(2)} USD
              </span>
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-gray-800 rounded-lg p-6 mb-6">
            <h3 className="text-xl font-semibold text-white mb-4">
              Payment Method
            </h3>
            <div className="flex items-center gap-4 mb-4">
              <div className="bg-blue-600 p-3 rounded-lg">
                <svg
                  className="w-8 h-8 text-white"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M7.076 21.337H2.47a.641.641 0 0 1-.633-.74L4.944.901C5.026.382 5.474 0 5.998 0h7.46c2.57 0 4.578.543 5.69 1.81 1.174 1.351 1.05 3.3.93 4.855v.003h-1.792c-1.533-1.267-3.396-1.267-4.83 0H8.122l-.84 4.116h8.89c1.417 0 2.655.95 2.93 2.26.272 1.31-.338 2.62-1.547 3.258l-.553.277c-1.186.595-1.186 1.663 0 2.258l.553.277c1.209.638 1.819 1.948 1.547 3.258-.275 1.31-1.513 2.26-2.93 2.26H8.122l-.84 4.116h-.206z" />
                </svg>
              </div>
              <div>
                <p className="text-white font-semibold">PayPal</p>
                <p className="text-gray-400 text-sm">
                  Secure payment via PayPal
                </p>
              </div>
            </div>
          </div>

          {/* PayPal Button */}
          <div className="flex flex-col gap-4">
            {approvalUrl ? (
              <button
                onClick={handlePayPalRedirect}
                disabled={processing}
                className="w-full bg-[#0070ba] hover:bg-[#005ea6] text-white font-semibold py-4 px-6 rounded-lg disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {processing ? (
                  <>
                    <svg
                      className="animate-spin h-5 w-5"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Redirecting...
                  </>
                ) : (
                  <>
                    <svg
                      className="w-6 h-6"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M7.076 21.337H2.47a.641.641 0 0 1-.633-.74L4.944.901C5.026.382 5.474 0 5.998 0h7.46c2.57 0 4.578.543 5.69 1.81 1.174 1.351 1.05 3.3.93 4.855v.003h-1.792c-1.533-1.267-3.396-1.267-4.83 0H8.122l-.84 4.116h8.89c1.417 0 2.655.95 2.93 2.26.272 1.31-.338 2.62-1.547 3.258l-.553.277c-1.186.595-1.186 1.663 0 2.258l.553.277c1.209.638 1.819 1.948 1.547 3.258-.275 1.31-1.513 2.26-2.93 2.26H8.122l-.84 4.116h-.206z" />
                    </svg>
                    Pay with PayPal
                  </>
                )}
              </button>
            ) : (
              <div className="text-center text-gray-400">
                Loading payment information...
              </div>
            )}

            <button
              onClick={() => router.push("/courses")}
              className="w-full bg-gray-700 hover:bg-gray-600 text-white font-semibold py-3 px-6 rounded-lg"
            >
              Cancel
            </button>
          </div>

          <div className="mt-6 text-center text-sm text-gray-400">
            <p>
              You will be redirected to PayPal payment page to complete the transaction
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

