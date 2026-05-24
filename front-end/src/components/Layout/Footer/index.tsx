import Logo from "../Header/Logo";
import { Icon } from "@iconify/react";

const Footer = () => {
  return (
    <footer className="bg-slate-900 border-t border-slate-800">
      <div className="container mx-auto max-w-screen-xl px-4 pb-8">
        {/* Top content */}
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 flex items-center mb-2">
          {/* Logo */}
          <div>
            <Logo />
          </div>

          {/* Address */}
          <div className="flex gap-4">
            <Icon
              icon="tabler:map-pin"
              className="text-sky-400 text-2xl shrink-0"
            />
            <div>
              <h5 className="text-white font-medium">Address</h5>
              <p className="text-slate-400 text-sm">Ton Duc Thang University</p>
            </div>
          </div>

          {/* Phone */}
          <div className="flex gap-4">
            <Icon
              icon="tabler:phone"
              className="text-sky-400 text-2xl shrink-0"
            />
            <div>
              <h5 className="text-white font-medium">Phone</h5>
              <p className="text-slate-400 text-sm">+84 345 678 911</p>
            </div>
          </div>

          {/* Email */}
          <div className="flex gap-4">
            <Icon
              icon="tabler:mail"
              className="text-sky-400 text-2xl shrink-0"
            />
            <div>
              <h5 className="text-white font-medium">Email</h5>
              <p className="text-slate-400 text-sm">dev.trungnhat@gmail.com</p>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col gap-3 text-center lg:flex-row lg:justify-between lg:text-left">
          <p className="text-slate-500 text-sm">
            © 2025 Agency. All rights reserved.
            <span className="block lg:inline"> — Duc Trung & Nhat Huy</span>
          </p>

          <p className="text-slate-500 text-sm">
            Distributed by Duc Trung - Nhat Huy
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
