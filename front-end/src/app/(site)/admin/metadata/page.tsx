"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@iconify/react/dist/iconify.js";
import toast from "react-hot-toast";
import Breadcrumb from "@/components/Common/Breadcrumb";

type Major = {
    _id: string;
    name: string;
    createdAt: string;
    updatedAt: string;
};

type Skill = {
    _id: string;
    name: string;
    category: string;
    createdAt: string;
    updatedAt: string;
};

type ActiveTab = "majors" | "skills";

export default function MetadataManagementPage() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<ActiveTab>("majors");
    const [majors, setMajors] = useState<Major[]>([]);
    const [skills, setSkills] = useState<Skill[]>([]);
    const [loading, setLoading] = useState(true);
    const [userRole, setUserRole] = useState<string | null>(null);

    const [editingMajor, setEditingMajor] = useState<Major | null>(null);
    const [majorForm, setMajorForm] = useState({ name: "" });
    const [majorLoading, setMajorLoading] = useState(false);

    const [editingSkill, setEditingSkill] = useState<Skill | null>(null);
    const [skillForm, setSkillForm] = useState({ name: "", category: "" });
    const [skillLoading, setSkillLoading] = useState(false);

    useEffect(() => {
        const checkAdmin = async () => {
            try {
                const res = await fetch("http://localhost:5000/api/users/me", {
                    credentials: "include",
                });
                if (res.ok) {
                    const data = await res.json();
                    if (data.user?.role !== "admin") {
                        toast.error("You do not have permission to access this page");
                        router.push("/");
                        return;
                    }
                    setUserRole(data.user.role);
                } else {
                    router.push("/");
                }
            } catch (err) {
                router.push("/");
            }
        };
        checkAdmin();
    }, [router]);

    // Fetch data
    useEffect(() => {
        if (userRole === "admin") {
            if (activeTab === "majors") {
                fetchMajors();
            } else {
                fetchSkills();
            }
        }
    }, [userRole, activeTab]);

    const fetchMajors = async () => {
        try {
            setLoading(true);
            const res = await fetch("http://localhost:5000/api/metadata/majors", {
                credentials: "include",
            });
            if (!res.ok) {
                throw new Error("Failed to load majors list");
            }
            const data = await res.json();
            setMajors(data.majors || []);
        } catch (err: any) {
            toast.error(err.message || "Error loading majors list");
        } finally {
            setLoading(false);
        }
    };

    const fetchSkills = async () => {
        try {
            setLoading(true);
            const res = await fetch("http://localhost:5000/api/metadata/skills", {
                credentials: "include",
            });
            if (!res.ok) {
                throw new Error("Failed to load skills list");
            }
            const data = await res.json();
            setSkills(data.skills || []);
        } catch (err: any) {
            toast.error(err.message || "Error loading skills list");
        } finally {
            setLoading(false);
        }
    };

    const handleCreateMajor = async () => {
        if (!majorForm.name.trim()) {
            toast.error("Please enter major name");
            return;
        }

        try {
            setMajorLoading(true);
            const res = await fetch("http://localhost:5000/api/metadata/majors", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify(majorForm),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.message || "Failed to create major");
            }

            toast.success("Major created successfully");
            setMajorForm({ name: "" });
            fetchMajors();
        } catch (err: any) {
            toast.error(err.message || "Error creating major");
        } finally {
            setMajorLoading(false);
        }
    };

    const handleEditMajor = (major: Major) => {
        setEditingMajor(major);
        setMajorForm({ name: major.name });
    };

    const handleUpdateMajor = async () => {
        if (!editingMajor || !majorForm.name.trim()) {
            toast.error("Please enter major name");
            return;
        }

        try {
            setMajorLoading(true);
            const res = await fetch(`http://localhost:5000/api/metadata/majors/${editingMajor._id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify(majorForm),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.message || "Failed to update major");
            }

            toast.success("Major updated successfully");
            setEditingMajor(null);
            setMajorForm({ name: "" });
            fetchMajors();
        } catch (err: any) {
            toast.error(err.message || "Error updating major");
        } finally {
            setMajorLoading(false);
        }
    };

    const handleDeleteMajor = async (majorId: string, majorName: string) => {
        if (!confirm(`Are you sure you want to delete major "${majorName}"?`)) {
            return;
        }

        try {
            const res = await fetch(`http://localhost:5000/api/metadata/majors/${majorId}`, {
                method: "DELETE",
                credentials: "include",
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.message || "Failed to delete major");
            }

            toast.success("Major deleted successfully");
            fetchMajors();
        } catch (err: any) {
            toast.error(err.message || "Error deleting major");
        }
    };

    const handleCreateSkill = async () => {
        if (!skillForm.name.trim() || !skillForm.category.trim()) {
            toast.error("Please fill in all information");
            return;
        }

        try {
            setSkillLoading(true);
            const res = await fetch("http://localhost:5000/api/metadata/skills", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify(skillForm),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.message || "Failed to create skill");
            }

            toast.success("Skill created successfully");
            setSkillForm({ name: "", category: "" });
            fetchSkills();
        } catch (err: any) {
            toast.error(err.message || "Error creating skill");
        } finally {
            setSkillLoading(false);
        }
    };

    const handleEditSkill = (skill: Skill) => {
        setEditingSkill(skill);
        setSkillForm({ name: skill.name, category: skill.category });
    };

    const handleUpdateSkill = async () => {
        if (!editingSkill || !skillForm.name.trim() || !skillForm.category.trim()) {
            toast.error("Please fill in all information");
            return;
        }

        try {
            setSkillLoading(true);
            const res = await fetch(`http://localhost:5000/api/metadata/skills/${editingSkill._id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify(skillForm),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.message || "Failed to update skill");
            }

            toast.success("Skill updated successfully");
            setEditingSkill(null);
            setSkillForm({ name: "", category: "" });
            fetchSkills();
        } catch (err: any) {
            toast.error(err.message || "Error updating skill");
        } finally {
            setSkillLoading(false);
        }
    };

    const handleDeleteSkill = async (skillId: string, skillName: string) => {
        if (!confirm(`Are you sure you want to delete skill "${skillName}"?`)) {
            return;
        }

        try {
            const res = await fetch(`http://localhost:5000/api/metadata/skills/${skillId}`, {
                method: "DELETE",
                credentials: "include",
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.message || "Failed to delete skill");
            }

            toast.success("Skill deleted successfully");
            fetchSkills();
        } catch (err: any) {
            toast.error(err.message || "Error deleting skill");
        }
    };

    const categories = Array.from(new Set(skills.map(s => s.category))).sort();

    if (loading || userRole !== "admin") {
        return (
            <div className="min-h-screen bg-gradient-to-r from-[#0F172A] to-[#1E293B] flex items-center justify-center">
                <div className="text-white text-xl">Loading...</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-r from-[#0F172A] to-[#1E293B]">
            <Breadcrumb pageName="Metadata Management" pageDescription="Manage Majors and Skills" />

            <div className="container mx-auto px-4 py-10">
                <div className="bg-slate-800/50 rounded-lg border border-slate-700 p-6">
                    {/* Tabs */}
                    <div className="flex gap-2 mb-6 border-b border-slate-700">
                        <button
                            onClick={() => setActiveTab("majors")}
                            className={`px-4 py-2 font-medium transition ${
                                activeTab === "majors"
                                    ? "text-sky-400 border-b-2 border-sky-400"
                                    : "text-slate-400 hover:text-white"
                            }`}
                        >
                            Majors
                        </button>
                        <button
                            onClick={() => setActiveTab("skills")}
                            className={`px-4 py-2 font-medium transition ${
                                activeTab === "skills"
                                    ? "text-sky-400 border-b-2 border-sky-400"
                                    : "text-slate-400 hover:text-white"
                            }`}
                        >
                            Skills
                        </button>
                    </div>

                    {/* Majors Tab */}
                    {activeTab === "majors" && (
                        <div>
                            <h2 className="text-2xl font-bold text-white mb-6">Manage Majors</h2>

                            {/* Create Major Form */}
                            <div className="bg-slate-900/50 rounded-lg p-4 mb-6 border border-slate-700">
                                <h3 className="text-lg font-semibold text-white mb-4">
                                    {editingMajor ? "Edit Major" : "Create New Major"}
                                </h3>
                                <div className="flex gap-3">
                                    <input
                                        type="text"
                                        value={majorForm.name}
                                        onChange={(e) => setMajorForm({ name: e.target.value })}
                                        placeholder="Enter major name..."
                                        className="flex-1 bg-slate-800 border border-slate-700 rounded px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                                    />
                                    <button
                                        onClick={editingMajor ? handleUpdateMajor : handleCreateMajor}
                                        disabled={majorLoading}
                                        className={`px-6 py-2 rounded font-medium transition ${
                                            majorLoading
                                                ? "bg-slate-600 text-slate-400 cursor-not-allowed"
                                                : "bg-blue-600 hover:bg-blue-700 text-white"
                                        }`}
                                    >
                                        {majorLoading ? "Processing..." : editingMajor ? "Update" : "Create"}
                                    </button>
                                    {editingMajor && (
                                        <button
                                            onClick={() => {
                                                setEditingMajor(null);
                                                setMajorForm({ name: "" });
                                            }}
                                            className="px-6 py-2 rounded font-medium transition bg-slate-700 hover:bg-slate-600 text-white"
                                        >
                                            Cancel
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Majors List */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {majors.map((major) => (
                                    <div
                                        key={major._id}
                                        className="bg-slate-900/50 border border-slate-700 rounded-lg p-4 hover:border-slate-600 transition"
                                    >
                                        <h3 className="text-lg font-semibold text-white mb-2">{major.name}</h3>
                                        <p className="text-xs text-slate-400 mb-3">
                                            Created: {new Date(major.createdAt).toLocaleDateString()}
                                        </p>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => handleEditMajor(major)}
                                                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded text-sm font-medium transition"
                                            >
                                                <Icon icon="mdi:pencil" className="inline mr-1" />
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => handleDeleteMajor(major._id, major.name)}
                                                className="flex-1 bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded text-sm font-medium transition"
                                            >
                                                <Icon icon="mdi:delete" className="inline mr-1" />
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {majors.length === 0 && !loading && (
                                <div className="text-center py-12 text-slate-400">
                                    <Icon icon="mdi:school-off" className="text-4xl mb-2" />
                                    <p>No majors in the system</p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Skills Tab */}
                    {activeTab === "skills" && (
                        <div>
                            <h2 className="text-2xl font-bold text-white mb-6">Manage Skills</h2>

                            {/* Create Skill Form */}
                            <div className="bg-slate-900/50 rounded-lg p-4 mb-6 border border-slate-700">
                                <h3 className="text-lg font-semibold text-white mb-4">
                                    {editingSkill ? "Edit Skill" : "Create New Skill"}
                                </h3>
                                <div className="space-y-3">
                                    <input
                                        type="text"
                                        value={skillForm.name}
                                        onChange={(e) => setSkillForm({ ...skillForm, name: e.target.value })}
                                        placeholder="Enter skill name..."
                                        className="w-full bg-slate-800 border border-slate-700 rounded px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                                    />
                                    <div className="flex gap-3">
                                        <input
                                            type="text"
                                            value={skillForm.category}
                                            onChange={(e) => setSkillForm({ ...skillForm, category: e.target.value })}
                                            placeholder="Enter category (e.g., Frontend, Backend, Database...)"
                                            className="flex-1 bg-slate-800 border border-slate-700 rounded px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                                        />
                                        <button
                                            onClick={editingSkill ? handleUpdateSkill : handleCreateSkill}
                                            disabled={skillLoading}
                                            className={`px-6 py-2 rounded font-medium transition ${
                                                skillLoading
                                                    ? "bg-slate-600 text-slate-400 cursor-not-allowed"
                                                    : "bg-blue-600 hover:bg-blue-700 text-white"
                                            }`}
                                        >
                                            {skillLoading ? "Processing..." : editingSkill ? "Update" : "Create"}
                                        </button>
                                        {editingSkill && (
                                            <button
                                                onClick={() => {
                                                    setEditingSkill(null);
                                                    setSkillForm({ name: "", category: "" });
                                                }}
                                                className="px-6 py-2 rounded font-medium transition bg-slate-700 hover:bg-slate-600 text-white"
                                            >
                                                Cancel
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Skills List by Category */}
                            {categories.map((category) => {
                                const categorySkills = skills.filter((s) => s.category === category);
                                return (
                                    <div key={category} className="mb-6">
                                        <h3 className="text-xl font-semibold text-white mb-3 flex items-center gap-2">
                                            <Icon icon="mdi:tag" />
                                            {category}
                                        </h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                            {categorySkills.map((skill) => (
                                                <div
                                                    key={skill._id}
                                                    className="bg-slate-900/50 border border-slate-700 rounded-lg p-4 hover:border-slate-600 transition"
                                                >
                                                    <h4 className="text-lg font-semibold text-white mb-2">{skill.name}</h4>
                                                    <p className="text-xs text-slate-400 mb-3">
                                                        Created: {new Date(skill.createdAt).toLocaleDateString()}
                                                    </p>
                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={() => handleEditSkill(skill)}
                                                            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded text-sm font-medium transition"
                                                        >
                                                            <Icon icon="mdi:pencil" className="inline mr-1" />
                                                            Edit
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteSkill(skill._id, skill.name)}
                                                            className="flex-1 bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded text-sm font-medium transition"
                                                        >
                                                            <Icon icon="mdi:delete" className="inline mr-1" />
                                                            Delete
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                );
                            })}

                            {skills.length === 0 && !loading && (
                                <div className="text-center py-12 text-slate-400">
                                    <Icon icon="mdi:code-tags-off" className="text-4xl mb-2" />
                                    <p>No skills in the system</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

