import React, { useEffect, useState } from "react";

interface ImageCarouselProps {
  images: string[];
  autoPlay?: boolean;
  interval?: number;
}

const ImageCarousel: React.FC<ImageCarouselProps> = ({
  images,
  autoPlay = true,
  interval = 3000,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  useEffect(() => {
    if (!autoPlay) return;
    const slider = setInterval(nextSlide, interval);
    return () => clearInterval(slider);
  }, [currentIndex, autoPlay, interval]);

  return (
    <div className="container my-4">
      <div
        className="position-relative overflow-hidden rounded shadow"
        style={{ maxWidth: "1200px", margin: "0 auto" }}
      >
        <img
          src={images[currentIndex]}
          alt={`Slide ${currentIndex + 1}`}
          className="img-fluid"
          style={{
            width: "100%",
            height: "350px",
            objectFit: "cover",
            transition: "opacity 0.5s ease-in-out",
          }}
          loading="lazy"
        />

        <button
          className="btn btn-dark position-absolute top-50 start-0 translate-middle-y rounded-circle px-3 py-2 shadow"
          onClick={prevSlide}
          aria-label="Previous Slide"
        >
          ❮
        </button>

        <button
          className="btn btn-dark position-absolute top-50 end-0 translate-middle-y rounded-circle px-3 py-2 shadow"
          onClick={nextSlide}
          aria-label="Next Slide"
        >
          ❯
        </button>
      </div>

      <div className="d-flex justify-content-center mt-3 gap-2 flex-wrap">
        {images.map((img, idx) => (
          <img
            key={idx}
            src={img}
            alt={`Thumbnail ${idx + 1}`}
            loading="lazy"
            onClick={() => setCurrentIndex(idx)}
            className={`rounded shadow-sm border ${
              idx === currentIndex ? "border-primary border-3" : "border-light"
            }`}
            style={{
              width: "50px",
              height: "50px",
              objectFit: "cover",
              cursor: "pointer",
              transition: "transform 0.2s",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.1)")}
            onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
          />
        ))}
      </div>

      <style>
        {`
          @media (max-width: 768px) {
            img.img-fluid {
              height: 200px;
            }
          }
          @media (max-width: 576px) {
            img.img-fluid {
              height: 150px;
            }
          }
        `}
      </style>
    </div>
  );
};

export default ImageCarousel;
