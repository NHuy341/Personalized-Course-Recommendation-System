"use client";
import UpdateProfile from "@/components/Profile/index";
import { useUser } from "@/app/context/UserContext";

export default function ProfilePage() {
    const { user, setUser } = useUser();

    return <UpdateProfile user={user} setUser={setUser} />;
}
