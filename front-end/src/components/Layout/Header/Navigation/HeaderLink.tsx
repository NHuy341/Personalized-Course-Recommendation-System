"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { HeaderItem } from "../../../../types/menu";
import { usePathname } from "next/navigation";

const HeaderLink: React.FC<{ item: HeaderItem }> = ({ item }) => {
  const [submenuOpen, setSubmenuOpen] = useState(false);
  const path = usePathname();
  const [isActive, setIsActive] = useState(false);

  // Check if the current path matches the link or any submenu link
  useEffect(() => {
    const isLinkActive =
      path === `/${item.href}` ||
      (item.submenu && item.submenu.some(subItem => path === subItem.href)) ||
      false;
    setIsActive(isLinkActive);
  }, [path, item.href, item.submenu]);

  const handleMouseEnter = () => {
    if (item.submenu) setSubmenuOpen(true);
  };

  const handleMouseLeave = () => {
    setSubmenuOpen(false);
  };

  return (
    <div
      className="relative"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <Link
        href={`/${item.href}`}
        className={`text-lg flex items-center gap-1 relative px-2 py-1 capitalize transition-colors ${isActive
          ? "text-white after:absolute after:w-8 after:h-1 after:bg-sky-400 after:rounded-full after:-bottom-1"
          : "text-slate-200 hover:text-sky-400"
          }`}
      >
        {item.label}
        {item.submenu && (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="1em"
            height="1em"
            viewBox="0 0 24 24"
          >
            <path
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="m7 10 5 5 5-5"
            />
          </svg>
        )}
      </Link>

      {submenuOpen && item.submenu && (
        <div
          className="absolute left-0 mt-0.5 w-60 bg-slate-800 text-slate-200 shadow-lg rounded-lg"
          data-aos="fade-up"
          data-aos-duration="500"
        >
          {item.submenu.map((subItem, index) => {
            const isSubItemActive = path === subItem.href;
            return (
              <Link
                key={index}
                href={subItem.href}
                className={`block px-4 py-2 rounded transition-colors ${isSubItemActive
                  ? "bg-sky-400 text-white"
                  : "hover:bg-sky-400 hover:text-white"
                  }`}
              >
                {subItem.label}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default HeaderLink;
