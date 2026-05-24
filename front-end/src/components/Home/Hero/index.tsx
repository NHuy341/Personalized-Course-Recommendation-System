import Image from "next/image";
import { Icon } from "@iconify/react/dist/iconify.js";
import { getImagePrefix } from "@/utils/util";

const Hero = () => {
  return (
    <section
      id="home-section"
      className="bg-gradient-to-r from-[#0F172A] to-[#1E293B] text-[#E2E8F0] border-b border-slate-700"
    >
      <div className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md px-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6">
          {/* LEFT CONTENT */}
          <div className="mt-4 col-span-6 flex flex-col gap-8">
            <div className="flex gap-2 mx-auto lg:mx-0 items-center">
              <Icon
                icon="solar:verified-check-bold"
                className="text-blue-400 text-xl"
              />
              <p className="text-blue-300/90 text-sm font-semibold text-center lg:text-start">
                10$ discount for your first course
              </p>
            </div>

            <h1 className="text-white text-4xl sm:text-5xl font-bold pt-5 lg:pt-0 leading-tight">
              Learn professional programming.
            </h1>

            <h3 className="text-[#94A3B8] text-lg pt-5 lg:pt-0 max-w-md">
              Develop skills with experienced teachers. Meet fellow learners
              with the same passion to grow together.
            </h3>

            {/* INPUT SEARCH */}
            <div className="relative rounded-full pt-5 lg:pt-0">
              <input
                type="text"
                name="q"
                className="py-6 lg:py-8 pl-8 pr-20 text-lg w-full text-[#E2E8F0] bg-[#1E293B] border border-blue-500/40 rounded-full focus:outline-none shadow-lg placeholder-[#94A3B8]"
                placeholder="search courses..."
                autoComplete="off"
              />
              <button className="bg-blue-600 hover:bg-blue-700 p-5 rounded-full absolute right-2 top-2 transition">
                <Icon
                  icon="solar:magnifer-linear"
                  className="text-white text-4xl"
                />
              </button>
            </div>

            {/* FEATURES */}
            <div className="flex items-center justify-between pt-10 lg:pt-4 text-[#CBD5E1]">
              {["Flexible", "Learning path", "Community"].map((item, index) => (
                <div key={index} className="flex gap-2 items-center">
                  <Icon
                    icon="mdi:check-circle"
                    className="text-sky-400 w-6 h-6"
                  />

                  <p className="text-sm sm:text-lg font-normal">{item}</p>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT IMAGE */}
          <div className="col-span-6 flex justify-center">
            <Image
              src={`${getImagePrefix()}images/banner/nhat-trung.png`}
              alt="nothing"
              width={1000}
              height={805}
              className="rounded-3xl shadow-2xl shadow-blue-900/50"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
