"use client";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import React, { useEffect, useState } from "react";
import { Icon } from "@iconify/react/dist/iconify.js";

const Reviews = () => {
  const settings = {
    dots: true,
    dotsClass: "slick-dots",
    infinite: false,
    slidesToShow: 3,
    slidesToScroll: 2,
    arrows: true,
    autoplay: true,
    cssEase: "linear",
    responsive: [
      {
        breakpoint: 1200,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 1,
          infinite: true,
          dots: false,
        },
      },
      {
        breakpoint: 800,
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
          ))}{" "}
      </>
    );
  };

  const [testimonials, setTestimonials] = useState<any[]>([]);

  useEffect(() => {
    fetch("http://localhost:5000/api/reviews/testimonials")
      .then((res) => res.json())
      .then((res) => {
        console.log("testimonial res:", res);
        setTestimonials(res.data || res);
      })
      .catch(console.error);
  }, []);
  {
    testimonials.length === 0 && (
      <p className="text-center text-gray-400 py-10">No reviews yet</p>
    );
  }
  return (
    <section id="reviews" className="bg-slate-900 border-b border-slate-700">
      <div className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md px-4 ">
        <div className="sm:flex justify-between items-center">
          <h2 className="text-white text-4xl lg:text-5xl font-semibold">
            Reviews.
          </h2>
        </div>
        <Slider {...settings}>
          {testimonials.map((items, i) => (
            <div key={i} className="h-full">
              <div
                className="
                    bg-slate-800/90
                    rounded-2xl
                    p-8
                    mx-4
                    my-16
                    h-full
                    flex flex-col
                    justify-between
                    shadow-lg
                    hover:shadow-xl
                    transition-shadow
                    duration-300
                    border border-slate-700"
              >
                <div className="flex items-center justify-left gap-3 mb-4">
                  {/* Thumbnail */}
                  {items.thumbnailUrl ? (
                    <img
                      src={items.thumbnailUrl}
                      alt={items.title}
                      className="w-20 h-20 object-cover rounded-lg flex-shrink-0"
                    />
                  ) : (
                    <div className="w-20 h-20 bg-slate-700 rounded-lg flex items-center justify-center text-xs text-gray-400">
                      No image
                    </div>
                  )}

                  {/* Title */}
                  <h1 className="text-lg font-semibold text-white leading-snug">
                    {items.title}
                  </h1>
                </div>

                {/* Comment */}
                <p className="text-slate-300 text-center leading-relaxed italic mb-6">
                  “{items.comment}”
                </p>

                {/* Footer */}
                <div className="flex flex-col items-center gap-2 mt-auto">
                  {/* Stars */}
                  <div className="flex gap-1">{renderStars(items.rating)}</div>

                  {/* Divider */}
                  <div className="w-10 h-[1px] bg-slate-600 my-2" />

                  {/* Username */}
                  <span className="text-md font-medium text-slate-400">
                    {items.userName}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </Slider>
      </div>
    </section>
  );
};

export default Reviews;
