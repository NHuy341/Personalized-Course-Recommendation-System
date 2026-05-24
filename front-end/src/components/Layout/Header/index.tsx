"use client";
import { useEffect, useRef, useState, memo } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { Icon } from "@iconify/react/dist/iconify.js";
import { headerData } from "../Header/Navigation/menuData";
import Signin from "@/components/Auth/SignIn";
import SignUp from "@/components/Auth/SignUp";
import ChangePassword from "@/components/Auth/ChangePassword";
import HeaderLink from "../Header/Navigation/HeaderLink";
import Logo from "./Logo";

const MemoHeaderLink = memo(HeaderLink);

const Header: React.FC = () => {
  const [navbarOpen, setNavbarOpen] = useState(false);
  const [sticky, setSticky] = useState(false);
  const [isSignInOpen, setIsSignInOpen] = useState(false);
  const [isSignUpOpen, setIsSignUpOpen] = useState(false);
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [moreDropdownOpen, setMoreDropdownOpen] = useState(false);
  const [user, setUser] = useState<{ name?: string; email?: string; role?: string } | null>(null);
  const [loadingUser, setLoadingUser] = useState(true);

  const signInRef = useRef<HTMLDivElement>(null);
  const signUpRef = useRef<HTMLDivElement>(null);
  const changePasswordRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const moreDropdownRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  const router = useRouter();

  // Throttle scroll for sticky
  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setSticky(window.scrollY >= 80);
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Click outside to close dropdown/modal
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (signInRef.current && !signInRef.current.contains(e.target as Node)) setIsSignInOpen(false);
      if (signUpRef.current && !signUpRef.current.contains(e.target as Node)) setIsSignUpOpen(false);
      if (changePasswordRef.current && !changePasswordRef.current.contains(e.target as Node)) setIsChangePasswordOpen(false);
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) setDropdownOpen(false);
      if (moreDropdownRef.current && !moreDropdownRef.current.contains(e.target as Node)) setMoreDropdownOpen(false);
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(e.target as Node)) setNavbarOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Disable scroll when modal open
  useEffect(() => {
    document.body.style.overflow =
      isSignInOpen || isSignUpOpen || isChangePasswordOpen || navbarOpen
        ? "hidden"
        : "";
  }, [isSignInOpen, isSignUpOpen, isChangePasswordOpen, navbarOpen]);

  // Check login
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("http://localhost:5000/api/users/me", {
          credentials: "include",
        });
        if (res.ok) {
          const data = await res.json();
          setUser(data?.user || null);
        } else {
          setUser(null);
        }
      } catch {
        setUser(null);
      } finally {
        setLoadingUser(false);
      }
    })();
  }, []);

  // Logout
  const handleLogout = async () => {
    try {
      await fetch("http://localhost:5000/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
      router.push("/");
      setUser(null);
    } catch (err) {
      console.error("Logout failed", err);
    }
  };

  const handleProfileClick = () => router.push("/profile");

  // Portal helper
  const Modal: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    return createPortal(
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        {children}
      </div>,
      document.body
    );
  };

  return (
    <header
      className={`sticky top-0 z-40 border-b border-slate-700 transition-shadow duration-300 bg-slate-900/90`}
    >
      <div className="container mx-auto flex items-center justify-between px-8 lg:max-w-screen-xl">
        <div className="transform-gpu">
          <Logo />
        </div>

        {/* Navigation */}
        <nav className="hidden lg:flex flex-grow items-center gap-14 justify-center text-slate-300">
          {headerData.map((item, i) => (
            <MemoHeaderLink key={i} item={item} />
          ))}
          
          {/* More Dropdown for Admin */}
          {!loadingUser && user?.role === "admin" && (
            <div ref={moreDropdownRef} className="relative">
              <button
                onClick={() => setMoreDropdownOpen(!moreDropdownOpen)}
                className="text-lg flex items-center gap-2 relative px-2 py-1 capitalize transition-colors text-slate-200 hover:text-sky-400"
              >
                <span>More</span>
                <Icon icon="mdi:dots-horizontal" className="text-2xl" />
              </button>

              {moreDropdownOpen && (
                <div className="absolute left-1/2 -translate-x-1/2 mt-3 w-48 bg-slate-800 border border-slate-700 rounded-lg shadow-lg overflow-hidden">
                  <button
                    onClick={() => {
                      router.push("/admin/users");
                      setMoreDropdownOpen(false);
                    }}
                    className="w-full text-left px-4 py-3 hover:bg-slate-700 text-slate-300 hover:text-sky-400 transition-colors flex items-center gap-2"
                  >
                    <Icon icon="mdi:account-group" className="text-xl" />
                    <span>Users</span>
                  </button>
                  <button
                    onClick={() => {
                      router.push("/admin/assign-course");
                      setMoreDropdownOpen(false);
                    }}
                    className="w-full text-left px-4 py-3 hover:bg-slate-700 text-slate-300 hover:text-sky-400 transition-colors flex items-center gap-2"
                  >
                    <Icon icon="mdi:clipboard-text" className="text-xl" />
                    <span>Assignment</span>
                  </button>
                  <button
                    onClick={() => {
                      router.push("/admin/metadata");
                      setMoreDropdownOpen(false);
                    }}
                    className="w-full text-left px-4 py-3 hover:bg-slate-700 text-slate-300 hover:text-sky-400 transition-colors flex items-center gap-2"
                  >
                    <Icon icon="mdi:database-settings" className="text-xl" />
                    <span>Metadata</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-4">
          {loadingUser ? null : !user ? (
            <>
              <button
                onClick={() => setIsSignInOpen(true)}
                className="hidden lg:block bg-sky-400 text-white hover:bg-sky-400/15 hover:text-sky-400 px-6 py-3 rounded-full text-lg font-medium transition"
              >
                Sign In
              </button>
              <button
                onClick={() => setIsSignUpOpen(true)}
                className="hidden lg:block bg-sky-400/15 hover:bg-sky-900 text-sky-400 hover:text-white px-6 py-3 rounded-full text-lg font-medium transition"
              >
                Sign Up
              </button>
            </>
          ) : (
            <div ref={dropdownRef} className="relative hidden lg:block">
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 bg-sky-400 text-white px-6 py-3 rounded-full hover:bg-blue-500 transition"
              >
                <Icon icon="mdi:account-circle" className="text-2xl" />
                <span>{user.name || "Account"}</span>
                <Icon
                  icon={dropdownOpen ? "mdi:chevron-up" : "mdi:chevron-down"}
                  className="text-xl"
                />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-3 w-48 bg-slate-800 border border-slate-700 rounded-lg shadow-lg overflow-hidden">
                  <button
                    onClick={handleProfileClick}
                    className="w-full text-left px-4 py-3 hover:bg-slate-700 text-slate-400"
                  >
                    Profile
                  </button>
                  <button
                    onClick={() => {
                      setIsChangePasswordOpen(true);
                      setDropdownOpen(false);
                    }}
                    className="w-full text-left px-4 py-3 hover:bg-slate-700 text-slate-400"
                  >
                    Change Password
                  </button>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-3 text-red-500 hover:bg-slate-700"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Mobile toggle */}
          <button
            onClick={() => setNavbarOpen(!navbarOpen)}
            className="block lg:hidden p-2 rounded-lg"
          >
            <span className="block w-6 h-0.5 bg-white"></span>
            <span className="block w-6 h-0.5 bg-white mt-1.5"></span>
            <span className="block w-6 h-0.5 bg-white mt-1.5"></span>
          </button>
        </div>
      </div>

      {/* Modals */}
      {isSignInOpen && (
        <Modal>
          <div
            ref={signInRef}
            className="relative mx-auto w-full max-w-md rounded-lg bg-slate-800 p-8 text-center"
          >
            <button
              onClick={() => setIsSignInOpen(false)}
              className="absolute top-0 right-0 mr-4 mt-4"
            >
              <Icon
                icon="tabler:currency-xrp"
                className="text-white hover:text-sky-400 text-24"
              />
            </button>
            <Signin
              onLoginSuccess={() => {
                setIsSignInOpen(false);
                router.refresh();
              }}
              setUser={setUser}
            />
          </div>
        </Modal>
      )}

      {isSignUpOpen && (
        <Modal>
          <div
            ref={signUpRef}
            className="relative mx-auto w-full max-w-md rounded-lg bg-slate-800 p-8 text-center"
          >
            <button
              onClick={() => setIsSignUpOpen(false)}
              className="absolute top-0 right-0 mr-4 mt-4"
            >
              <Icon
                icon="tabler:currency-xrp"
                className="text-white hover:text-sky-400 text-24"
              />
            </button>
            <SignUp
              onSignupSuccess={() => {
                setIsSignUpOpen(false);
                setIsSignInOpen(true);
              }}
            />
          </div>
        </Modal>
      )}

      {isChangePasswordOpen && (
        <Modal>
          <div
            ref={changePasswordRef}
            className="relative mx-auto w-full max-w-md rounded-lg bg-slate-800 p-8 text-center"
          >
            <button
              onClick={() => setIsChangePasswordOpen(false)}
              className="absolute top-0 right-0 mr-4 mt-4"
            >
              <Icon
                icon="tabler:currency-xrp"
                className="text-white hover:text-sky-400 text-24"
              />
            </button>
            <h2 className="text-2xl font-semibold mb-6 text-white">
              Change Password
            </h2>
            <ChangePassword onClose={() => setIsChangePasswordOpen(false)} />
          </div>
        </Modal>
      )}
    </header>
  );
};

export default Header;
