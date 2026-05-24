"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import dynamic from "next/dynamic";
import Loader from "@/components/Common/Loader";
import { reactSelectDarkStyles } from "@/Style/reactSelectDark";
const Select = dynamic(() => import("react-select"), { ssr: false });

interface UpdateProfileProps {
  user: any;
  setUser?: (user: any) => void;
}

// Major and Skills will be fetched from API

const UpdateProfile: React.FC<UpdateProfileProps> = ({ user, setUser }) => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [major, setMajor] = useState("");
  const [skills, setSkills] = useState<any[]>([]);
  const [careerGoal, setCareerGoal] = useState("");

  // Options from API
  const [majorOptions, setMajorOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [skillOptions, setSkillOptions] = useState<any[]>([]);

  const fetchProfile = async () => {
    try {
      setLoading(true);

      const res = await fetch("http://localhost:5000/api/users/me", {
        method: "GET",
        credentials: "include", // automatically send cookies
      });

      // Check for errors
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.message || "Failed to fetch profile");
      }

      const data = await res.json();
      const user = data.user;

      if (!user) {
        // user = null => not logged in
        console.log("User not logged in");
        return;
      }

      setName(user.name || "");
      setEmail(user.email || "");
      setMajor(user.major || "");
      setSkills(
        user.skills?.map((s: string) => ({ value: s, label: s })) || []
      );
      setCareerGoal(user.careerGoal || "");
    } catch (err) {
      console.error("Error fetching profile:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
    fetchMajors();
    fetchSkills();
  }, []);

  const fetchMajors = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/metadata/majors", {
        credentials: "include",
      });
      if (res.ok) {
        const data = await res.json();
        setMajorOptions(
          data.majors.map((m: any) => ({
            label: m.name,
            value: m.name,
          }))
        );
      }
    } catch (err) {
      console.error("Error fetching majors:", err);
    }
  };

  const fetchSkills = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/metadata/skills", {
        credentials: "include",
      });
      if (res.ok) {
        const data = await res.json();
        setSkillOptions(data.groupedSkills || []);
      }
    } catch (err) {
      console.error("Error fetching skills:", err);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);

    try {
      const res = await fetch("http://localhost:5000/api/users/me", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          major,
          skills: skills.map((s) => s.value),
          careerGoal,
        }),
        credentials: "include",
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message || "Update failed");
        return;
      }

      toast.success("Profile updated successfully");
      if (setUser) setUser(data.user);
      window.location.href = "/";
    } catch (err: any) {
      toast.error(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-[#0F172A] to-[#1E293B] py-5">
      <div className="w-full max-w-3xl bg-[#1E293B] rounded-2xl p-12 shadow-2xl">
        <h1 className="text-3xl font-semibold mb-8 text-center text-[#E2E8F0]">
          Update Profile
        </h1>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Name */}
          <div>
            <label className="block mb-1 font-medium text-[#E2E8F0]">
              Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-md border border-blue-500/40 px-4 py-2 bg-[#0F172A] text-[#E2E8F0] placeholder-[#94A3B8] focus:border-blue-400 focus:outline-none"
              required
            />
          </div>

          {/* Email */}
          <div>
            <label className="block mb-1 font-medium text-[#E2E8F0]">
              Email
            </label>
            <input
              type="email"
              value={email}
              readOnly
              className="w-full rounded-md border border-blue-500/40 bg-[#0F172A] px-4 py-2 text-[#94A3B8] cursor-not-allowed"
            />
          </div>

          {/* Major */}
          <div>
            <label className="block mb-1 font-medium text-[#E2E8F0]">
              Major / Field
            </label>
            <select
              value={major}
              onChange={(e) => setMajor(e.target.value)}
              className="w-full rounded-md border border-blue-500/40 px-4 py-2 bg-[#0F172A] text-[#E2E8F0] focus:border-blue-400 focus:outline-none"
              required
            >
              <option value="">Select Major</option>
              {majorOptions.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          {/* Skills */}
          <div>
            <label className="block mb-1 font-medium text-[#E2E8F0]">
              Skills
            </label>
            <Select
              options={skillOptions}
              isMulti
              value={skills}
              onChange={(selected) => setSkills(selected as any)}
              className="react-select-container"
              classNamePrefix="react-select"
              styles={reactSelectDarkStyles}
              placeholder="Select your skills"
            />
          </div>

          {/* Career Goal */}
          <div>
            <label className="block mb-1 font-medium text-[#E2E8F0]">
              Career Goal
            </label>
            <textarea
              placeholder="Your career goal..."
              value={careerGoal}
              onChange={(e) => setCareerGoal(e.target.value)}
              className="w-full rounded-md border border-blue-500/40 px-4 py-2 bg-[#0F172A] text-[#E2E8F0] placeholder-[#94A3B8] focus:border-blue-400 focus:outline-none"
              rows={4}
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium ${
              loading ? "opacity-70 cursor-not-allowed" : ""
            }`}
          >
            {loading ? (
              <div className="flex justify-center py-1">
                <Loader />
              </div>
            ) : (
              "Update Profile"
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default UpdateProfile;
