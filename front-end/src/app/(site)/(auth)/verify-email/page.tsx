"use client";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import Logo from "@/components/Layout/Header/Logo";
import Loader from "@/components/Common/Loader";

export default function VerifyEmailPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const [status, setStatus] = useState<"loading" | "success" | "error">(
    "loading"
  );

  useEffect(() => {
    if (!token) {
      setStatus("error");
      toast.error("Invalid or missing token");
      return;
    }

    const verifyEmail = async () => {
      try {
        const res = await fetch(
          `http://localhost:5000/api/auth/verify-email?token=${token}`,
          {
            method: "GET",
          }
        );

        const data = await res.json();

        if (!res.ok) {
          setStatus("error");
          toast.error(data.message || "Email verification failed");
          return;
        }

        setStatus("success");
        toast.success("Email verified successfully");
        setTimeout(() => {
          router.push("/");
        }, 2000);
      } catch (err: any) {
        setStatus("error");
        toast.error("An unexpected error occurred");
      }
    };

    verifyEmail();
  }, [token, router]);

  return (
    <div className="min-h-screen bg-gradient-to-r from-[#0F172A] to-[#1E293B] flex items-center justify-center px-4">
      <div className="w-full max-w-md text-center">
        <div className="mb-10 mx-auto inline-block max-w-[160px]">
          <Logo />
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-lg p-8">
          {status === "loading" && (
            <>
              <Loader />
              <p className="text-white mt-4">Verifying your email address...</p>
            </>
          )}

          {status === "success" && (
            <>
              <div className="mb-4 text-green-400">
                <svg
                  className="w-16 h-16 mx-auto"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-white mb-4">
                Verification Successful!
              </h2>
              <p className="text-gray-300">
                Your email has been verified. Redirecting to the sign-in page...
              </p>
            </>
          )}

          {status === "error" && (
            <>
              <div className="mb-4 text-red-400">
                <svg
                  className="w-16 h-16 mx-auto"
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
              <h2 className="text-2xl font-bold text-white mb-4">
                Verification Failed
              </h2>
              <p className="text-gray-300 mb-4">
                The token is invalid or has expired.
              </p>
              <button
                onClick={() => router.push("/")}
                className="text-primary hover:text-primary-dark"
              >
                Back to Sign In
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
