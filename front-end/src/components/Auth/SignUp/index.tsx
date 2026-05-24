"use client";
import { useState } from "react";
import toast from "react-hot-toast";
import Logo from "@/components/Layout/Header/Logo";
import Loader from "@/components/Common/Loader";

interface SignUpProps {
  onSignupSuccess?: () => void;
}

const SignUp: React.FC<SignUpProps> = ({ onSignupSuccess }) => {
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);

    const data = new FormData(e.currentTarget);
    const finalData = Object.fromEntries(data.entries());

    fetch("http://localhost:5000/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(finalData),
    })
      .then((res) => res.json())
      .then((data) => {
        toast.success(
          data.message ||
            "Registration successful. Please check your email to verify your account."
        );
        setLoading(false);
        if (onSignupSuccess) onSignupSuccess(); // open Sign In modal
      })
      .catch((err) => {
        toast.error(err.message || "Registration failed");
        setLoading(false);
      });
  };

  return (
    <>
      <div className="mb-10 text-center mx-auto inline-block max-w-[160px]">
        <Logo />
      </div>

      <form onSubmit={handleSubmit}>
        <div className="mb-[22px]">
          <input
            type="text"
            placeholder="Full name"
            name="name"
            required
            className="w-full rounded-md border border-black/20 bg-transparent px-5 py-3 text-base outline-none transition placeholder:text-grey focus:border-primary text-white"
          />
        </div>

        <div className="mb-[22px]">
          <input
            type="email"
            placeholder="Email address"
            name="email"
            required
            className="w-full rounded-md border border-black/20 bg-transparent px-5 py-3 text-base outline-none transition placeholder:text-grey focus:border-primary text-white"
          />
        </div>

        <div className="mb-[22px]">
          <input
            type="password"
            placeholder="Password"
            name="password"
            required
            className="w-full rounded-md border border-black/20 bg-transparent px-5 py-3 text-base outline-none transition placeholder:text-grey focus:border-primary text-white"
          />
        </div>

        <div className="mb-9">
          <button
            type="submit"
            disabled={loading}
            className={`flex w-full items-center justify-center rounded-md px-5 py-3 text-lg font-medium transition
              ${
                loading
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-primary border border-primary text-white hover:bg-transparent hover:text-primary"
              }`}
          >
            Sign Up {loading && <Loader />}
          </button>
        </div>
      </form>
    </>
  );
};

export default SignUp;
