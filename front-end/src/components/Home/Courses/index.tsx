"use client";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Icon } from "@iconify/react/dist/iconify.js";
import { getImagePrefix } from "@/utils/util";

interface ApiCourse {
  _id: string;
  title: string;
  description: string;
  category: string;
  level: string;
  price: number;
  ratingAvg: number;
  durationHours: number;
  totalEnrollments: number;
  thumbnailUrl?: string;
}

interface CourseItem {
  _id: string;
  imgSrc: string;
  title: string;
  description: string;
  rating: number;
  price: number;
  classes: number;
  students: number;
}

const Courses = () => {
  const [courseData, setCourseData] = useState<CourseItem[]>([]);

  const settings = {
    dots: true,
    infinite: false,
    slidesToShow: 3,
    slidesToScroll: 2,
    arrows: true,
    autoplay: true,
    speed: 500,
    cssEase: "linear",
    responsive: [
      {
        breakpoint: 1200,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 1,
          infinite: true,
          dots: false,
        },
      },
      {
        breakpoint: 600,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
          infinite: true,
          dots: false,
        },
      },
    ],
  };

  const renderStars = (rating: number) => {
    const fullStars = Math.floor(rating);
    const halfStars = rating % 1 >= 0.5 ? 1 : 0;
    const emptyStars = 5 - fullStars - halfStars;

    return (
      <>
        {Array(fullStars)
          .fill(0)
          .map((_, idx) => (
            <Icon
              key={`full-${idx}`}
              icon="tabler:star-filled"
              className="text-yellow-500 text-xl inline-block"
            />
          ))}
        {halfStars > 0 && (
          <Icon
            key="half"
            icon="tabler:star-half-filled"
            className="text-yellow-500 text-xl inline-block"
          />
        )}
        {Array(emptyStars)
          .fill(0)
          .map((_, idx) => (
            <Icon
              key={`empty-${idx}`}
              icon="tabler:star-filled"
              className="text-gray-400 text-xl inline-block"
            />
          ))}
      </>
    );
  };

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/courses");
        if (!res.ok) throw new Error("Failed to fetch courses");

        const data: ApiCourse[] = await res.json();

        const mapped: CourseItem[] = data.map((c) => ({
          _id: c._id,
          imgSrc: c.thumbnailUrl || "/images/course-placeholder.jpg",
          title: c.title,
          description: c.description,
          rating: c.ratingAvg ?? 0,
          price: c.price ?? 0,
          classes: c.durationHours ?? 0,
          students: c.totalEnrollments ?? 0,
        }));

        setCourseData(mapped);
      } catch (err) {
        console.error(err);
        setCourseData([]);
      }
    };

    fetchCourses();
  }, []);

  return (
    <section id="courses" className="bg-slate-900 border-b border-slate-700">
      <div className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md px-4 ">
        <div className="sm:flex justify-between items-center mb-8">
          <h2 className="text-white text-4xl lg:text-5xl font-semibold mb-5 sm:mb-0">
            Popular courses.
          </h2>
          <Link
            href={"/courses"}
            className="text-sky-400 text-lg font-medium hover:tracking-widest duration-500"
          >
            Explore courses&nbsp;&gt;&nbsp;
          </Link>
        </div>

        <Slider {...settings}>
          {courseData.map((items, i) => (
            <div key={i}>
              <div className="bg-slate-800 m-3 mb-12 px-3 pt-3 pb-12 shadow-lg rounded-2xl h-full">
                <div className="relative rounded-3xl h-[350px] overflow-hidden">
                  <Image
                    src={`${getImagePrefix()}${items.imgSrc}`}
                    alt="course-image"
                    fill
                    className="object-cover"
                  />
                </div>

                <div className="px-3 pt-6">
                  <Link
                    href={`/courses/${items._id}`}
                    className="text-2xl font-bold text-slate-200 inline-block max-w-[75%] truncate"
                  >
                    {items.title}
                  </Link>
                  <h3 className="text-base font-normal pt-6 text-slate-400 line-clamp-2 mr-4">
                    {items.description}
                  </h3>
                  <div className="flex justify-between items-center py-6 border-b border-slate-700">
                    <div className="flex items-center gap-4">
                      <h3 className="text-sky-400 text-2xl font-medium">
                        {items.rating}
                      </h3>
                      <div className="flex">{renderStars(items.rating)}</div>
                    </div>
                    <h3 className="text-3xl font-medium text-slate-200">
                      {items.price}$
                    </h3>
                  </div>
                  <div className="flex justify-between pt-6">
                    <div className="flex gap-4">
                      <Icon
                        icon="solar:notebook-minimalistic-outline"
                        className="text-sky-400 text-xl inline-block me-2"
                      />
                      <h3 className="text-base font-medium text-slate-400">
                        {items.classes} classes
                      </h3>
                    </div>
                    <div className="flex gap-4">
                      <Icon
                        icon="solar:users-group-rounded-linear"
                        className="text-sky-400 text-xl inline-block me-2"
                      />
                      <h3 className="text-base font-medium text-slate-400">
                        {items.students} students
                      </h3>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </Slider>
      </div>
    </section>
  );
};

export default Courses;
