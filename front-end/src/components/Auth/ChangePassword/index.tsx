"use client";
import { useState } from "react";
import toast from "react-hot-toast";
import Loader from "@/components/Common/Loader";

const ChangePassword: React.FC<{ onClose?: () => void }> = ({ onClose }) => {
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries()) as {
      oldPassword?: string;
      newPassword?: string;
      confirmPassword?: string;
    };

    // client-side validation
    if (!data.oldPassword || !data.newPassword || !data.confirmPassword) {
      toast.error("Please fill all fields");
      setLoading(false);
      return;
    }

    if (data.newPassword !== data.confirmPassword) {
      toast.error("New password and confirmation do not match");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(
        "http://localhost:5000/api/auth/change-password",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            oldPassword: String(data.oldPassword),
            newPassword: String(data.newPassword),
            confirmPassword: String(data.confirmPassword),
          }),
        }
      );

      const result = await res.json().catch(() => ({} as any));

      if (!res.ok) {
        toast.error(result.message || "Failed to change password");
      } else {
        toast.success("Password changed successfully!");
        onClose?.();
      }
    } catch (err: any) {
      console.error("Change password error:", err);
      toast.error(err?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-8">
      <form onSubmit={handleSubmit}>
        <div className="mb-[22px]">
          <input
            type="password"
            name="oldPassword"
            placeholder="Current password"
            required
            className="w-full rounded-md border border-black/20 bg-transparent px-5 py-3 text-base text-dark placeholder:text-grey focus:border-primary focus-visible:shadow-none text-white"
          />
        </div>

        <div className="mb-[22px]">
          <input
            type="password"
            name="newPassword"
            placeholder="New password"
            required
            minLength={6}
            className="w-full rounded-md border border-black/20 bg-transparent px-5 py-3 text-base text-dark placeholder:text-grey focus:border-primary focus-visible:shadow-none text-white"
          />
        </div>

        <div className="mb-[22px]">
          <input
            type="password"
            name="confirmPassword"
            placeholder="Confirm new password"
            required
            minLength={6}
            className="w-full rounded-md border border-black/20 bg-transparent px-5 py-3 text-base text-dark placeholder:text-grey focus:border-primary focus-visible:shadow-none text-white"
          />
        </div>

        <div className="mb-9">
          <button
            type="submit"
            disabled={loading}
            className={`mt-16 flex w-full items-center justify-center rounded-md px-5 py-3 text-18 font-medium transition duration-300 ease-in-out ${
              loading
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-primary text-darkmode hover:bg-transparent hover:text-primary border border-primary"
            }`}
          >
            Change Password {loading && <Loader />}
          </button>
        </div>
      </form>{" "}
    </div>
  );
};

export default ChangePassword;
