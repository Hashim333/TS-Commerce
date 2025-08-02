import React, { useEffect, useState } from 'react';

interface ImageCarouselProps {
  images: string[];
}

const ImageCarousel: React.FC<ImageCarouselProps> = ({ images }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const prevSlide = () => {
    setCurrentIndex((prev) =>
      prev === 0 ? images.length - 1 : prev - 1
    );
  };

  const nextSlide = () => {
    setCurrentIndex((prev) =>
      prev === images.length - 1 ? 0 : prev + 1
    );
  };

  useEffect(()=>{
    const interval=setInterval(()=>{
        nextSlide();
    },3000);
    return ()=>clearInterval(interval);

  },[currentIndex]);
  return (
    <div className="container my-4">
      <div className="position-relative overflow-hidden" style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <img
          src={images[currentIndex]}
          alt={`Slide ${currentIndex + 1}`}
          className="img-fluid rounded shadow"
          style={{ width: '100%', height: '350px', objectFit: 'cover' }}
        />
        <button
          className="btn btn-dark position-absolute top-50 start-0 translate-middle-y"
          onClick={prevSlide}
        >
          ❮
        </button>
        <button
          className="btn btn-dark position-absolute top-50 end-0 translate-middle-y"
          onClick={nextSlide}
        >
          ❯
        </button>
      </div>

      {/* Thumbnail navigation */}
      <div className="d-flex justify-content-center mt-3 gap-2 flex-wrap">
        {images.map((img, idx) => (
          <img
            key={idx}
            src={img}
            alt={`Thumbnail ${idx + 1}`}
            onClick={() => setCurrentIndex(idx)}
            className={`rounded border ${idx === currentIndex ? 'border-primary border-2' : ''}`}
            style={{ width: '60px', height: '60px', objectFit: 'cover', cursor: 'pointer' }}
          />
        ))}
      </div>
    </div>
  );
};

export default ImageCarousel;
