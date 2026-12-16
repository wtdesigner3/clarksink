'use client';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination, EffectFade } from 'swiper/modules';
import { ChevronLeft, ChevronRight, Pause, Play, Volume2, VolumeX, X, Quote } from 'lucide-react';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/effect-fade';

gsap.registerPlugin(ScrollTrigger);

function resolveAsset(src, folder) {
  if (!src) return '/uploads/noprd-img.jpg';
  if (src.startsWith('http') || src.startsWith('/')) return src;
  return folder ? `/uploads/${folder}/${src}` : `/uploads/${src}`;
}

function ProductCard({ product }) {
  const imgSrc = resolveAsset(product.image, 'product');

  return (
    <div className="col-lg-3 col-md-4 col-sm-6 col-6 ec-product-content mb-4 d-flex">
      <div className="ec-product-inner w-100 h-100 d-flex flex-column text-center border rounded p-2 p-md-3 bg-white">
        <div className="ec-pro-image-outer">
          <div className="ec-pro-image">
            <Link href={`/product-detail/${product.url}`} className="image">
              <img
                className="main-image"
                src={imgSrc}
                alt={product.name}
                loading="lazy"
                decoding="async"
              />
            </Link>
          </div>
        </div>
        <div className="ec-pro-content mt-auto d-flex flex-column align-items-center text-center pt-2 pt-md-3">
          <h5 className="ec-pro-title text-center mb-3">
            <Link href={`/product-detail/${product.url}`}>{product.name}</Link>
          </h5>
          <Link
            href={`/product-detail/${product.url}`}
            className="b-btn d-inline-flex align-items-center justify-content-center"
            style={{ whiteSpace: 'nowrap', lineHeight: 1 }}
          >
            View Product
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function HomeClient({ data }) {
  const rootRef = useRef(null);
  const [activeTab, setActiveTab] = useState('new');
  const [imageSwiper, setImageSwiper] = useState(null);
  const [textSwiper, setTextSwiper] = useState(null);
  const [guidingSwiper, setGuidingSwiper] = useState(null);
  const [testiSwiper, setTestiSwiper] = useState(null);
  const [activeAwardModal, setActiveAwardModal] = useState(null);
  const [galleryFilter, setGalleryFilter] = useState('all');
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const [heroSwiper, setHeroSwiper] = useState(null);
  const [heroIndex, setHeroIndex] = useState(0);
  const [isHeroPaused, setIsHeroPaused] = useState(false);
  const [isHeroMuted, setIsHeroMuted] = useState(false);
  const userToggledMuteRef = useRef(false);
  const heroVideoRefs = useRef([]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray('.gsap-reveal').forEach((el) => {
        gsap.fromTo(
          el,
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            ease: 'power2.out',
            scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          }
        );
      });

      gsap.utils.toArray('.counter-value[data-count]').forEach((el) => {
        const target = Number(el.getAttribute('data-count')) || 0;
        const obj = { val: 0 };
        gsap.to(obj, {
          val: target,
          duration: 1.8,
          ease: 'power2.out',
          scrollTrigger: { trigger: '#counter', start: 'top 85%', once: true },
          onUpdate: () => {
            el.textContent = Math.round(obj.val).toString();
          },
        });
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const heroSlides =
    data.heroBanners?.length > 0
      ? data.heroBanners
      : [
          {
            _id: 'default-hero',
            heading: 'Precision Crafted Kitchen Sinks',
            subheading: 'Engineered for modern Indian kitchens',
            alt: 'CRAFTING EXCELLENCE SINCE 1981',
            url: '/product-category/kitchen-sinks',
            image: '',
            videoUrl: '',
          },
        ];

  function toggleHeroMute() {
    userToggledMuteRef.current = true;
    setIsHeroMuted((prev) => {
      const next = !prev;
      heroVideoRefs.current.forEach((vid) => {
        if (!vid) return;
        vid.muted = next;
        if (!next && vid.paused && !isHeroPaused) {
          vid.play().catch(() => {});
        }
      });
      return next;
    });
  }

  useEffect(() => {
    const activeVid = heroVideoRefs.current[heroIndex];
    if (!activeVid) return;
    activeVid.muted = isHeroMuted;
    activeVid.volume = 1;
    if (!isHeroPaused && activeVid.paused) {
      activeVid.play().catch(() => {
        // Browser blocked unmuted autoplay before user gesture; play muted until first interaction
        if (!isHeroMuted && !userToggledMuteRef.current) {
          activeVid.muted = true;
          setIsHeroMuted(true);
          activeVid.play().catch(() => {});

          const unlockAudio = (e) => {
            if (userToggledMuteRef.current) return;
            if (e?.target?.closest?.('.clark-hero-mute-btn')) return;
            heroVideoRefs.current.forEach((vid) => {
              if (!vid) return;
              vid.muted = false;
              vid.volume = 1;
              if (vid.paused && !isHeroPaused) {
                vid.play().catch(() => {});
              }
            });
            setIsHeroMuted(false);
            window.removeEventListener('pointerdown', unlockAudio, true);
            window.removeEventListener('touchstart', unlockAudio, true);
            window.removeEventListener('keydown', unlockAudio, true);
          };

          window.addEventListener('pointerdown', unlockAudio, { once: true, capture: true });
          window.addEventListener('touchstart', unlockAudio, { once: true, capture: true });
          window.addEventListener('keydown', unlockAudio, { once: true, capture: true });
        }
      });
    }
  }, [heroIndex, isHeroMuted, isHeroPaused]);

  function toggleHeroPlayback() {
    setIsHeroPaused((prev) => {
      const next = !prev;
      heroVideoRefs.current.forEach((vid) => {
        if (!vid) return;
        if (next) {
          vid.pause();
        } else {
          vid.play().catch(() => {});
        }
      });
      if (heroSwiper?.autoplay) {
        if (next) {
          heroSwiper.autoplay.stop();
        } else {
          heroSwiper.autoplay.start();
        }
      }
      return next;
    });
  }

  const dealerBannerImg = data.homeBanners?.[0]?.image
    ? resolveAsset(data.homeBanners[0].image, 'banner')
    : '/uploads/banner/1749726517_banner.jpg';

  const arrivals = data.newArrivals || [];
  const standard = data.standards?.[0];

  const tabProducts =
    activeTab === 'new'
      ? data.exclusiveProducts
      : activeTab === 'best'
      ? data.bestSellerProducts
      : data.specialOfferProducts;

  return (
    <div ref={rootRef}>
      {/* 1. Video / Hero Banner Section */}
      <section className="clark-hero-section position-relative overflow-hidden">
        <Swiper
          modules={[Autoplay, EffectFade]}
          effect="fade"
          fadeEffect={{ crossFade: true }}
          onSwiper={setHeroSwiper}
          onSlideChange={(s) => setHeroIndex(s.realIndex)}
          autoplay={heroSlides.length > 1 ? { delay: 6000, disableOnInteraction: false } : false}
          loop={heroSlides.length > 1}
          speed={800}
          className="clark-hero-swiper"
        >
          {heroSlides.map((slide, idx) => {
            const media = slide.videoUrl || resolveAsset(slide.image, 'banner');
            const isVid = /\.(mp4|webm|ogg)$/i.test(media || '');
            const ctaHref = slide.url || '/product-category/kitchen-sinks';
            const eyebrowText =
              slide.alt && !/^banner\s*alt$/i.test(slide.alt.trim())
                ? slide.alt.trim()
                : 'CRAFTING EXCELLENCE SINCE 1981';

            return (
              <SwiperSlide key={slide._id || idx} className="clark-hero-slide">
                {isVid ? (
                  <video
                    ref={(el) => {
                      heroVideoRefs.current[idx] = el;
                    }}
                    autoPlay
                    muted={isHeroMuted}
                    loop
                    playsInline
                    preload="metadata"
                    className="clark-hero-media"
                  >
                    <source src={media} type="video/mp4" />
                  </video>
                ) : (
                  <img
                    src={media}
                    alt={slide.heading || 'Clark Sinks'}
                    className="clark-hero-media"
                  />
                )}

                <div className="clark-hero-overlay" />

                {/* Bottom Content Row */}
                <div className="clark-hero-content">
                  <div className="clark-hero-left">
                    <span className="clark-hero-eyebrow">{eyebrowText}</span>
                    <h1 className="clark-hero-title">
                      {slide.heading || 'Precision Crafted Kitchen Sinks'}
                    </h1>
                  </div>

                  <div className="clark-hero-right">
                    <p className="clark-hero-subtitle">
                      {slide.subheading || 'Engineered for modern Indian kitchens with German & Indian expertise.'}
                    </p>
                    <Link href={ctaHref} className="clark-hero-cta">
                      EXPLORE RANGE
                    </Link>
                  </div>
                </div>
              </SwiperSlide>
            );
          })}
        </Swiper>

        {/* Left / Right Navigation Arrows */}
        <button
          type="button"
          className="clark-hero-arrow clark-hero-arrow--prev"
          aria-label="Previous slide"
          onClick={() => heroSwiper?.slidePrev()}
        >
          <ChevronLeft size={18} />
        </button>
        <button
          type="button"
          className="clark-hero-arrow clark-hero-arrow--next"
          aria-label="Next slide"
          onClick={() => heroSwiper?.slideNext()}
        >
          <ChevronRight size={18} />
        </button>

        {/* Bottom Center Progress Bars & Pause/Play Control */}
        <div className="clark-hero-controls">
          <div className="clark-hero-bars">
            {heroSlides.map((slide, idx) => (
              <button
                key={slide._id || idx}
                type="button"
                aria-label={`Go to slide ${idx + 1}`}
                className={`clark-hero-bar ${heroIndex === idx ? 'is-active' : ''}`}
                onClick={() => {
                  if (!heroSwiper) return;
                  if (heroSlides.length > 1) {
                    heroSwiper.slideToLoop(idx);
                  } else {
                    heroSwiper.slideTo(idx);
                  }
                }}
              />
            ))}
          </div>
          <button
            type="button"
            className="clark-hero-pause"
            aria-label={isHeroPaused ? 'Play hero' : 'Pause hero'}
            onClick={toggleHeroPlayback}
          >
            {isHeroPaused ? <Play size={11} /> : <Pause size={11} />}
          </button>
          <button
            type="button"
            className="clark-hero-pause clark-hero-mute-btn"
            aria-label={isHeroMuted ? 'Unmute video' : 'Mute video'}
            onClick={toggleHeroMute}
          >
            {isHeroMuted ? <VolumeX size={11} /> : <Volume2 size={11} />}
          </button>
        </div>
      </section>

      {/* 2. Browse By Categories */}
      <section className="section ec-category-section section-space-p gsap-reveal">
        <div className="container">
          <div className="row">
            <div className="col-md-12 section-title-block">
              <div className="section-title">
                <h2 className="ec-title">
                  Browse By <span className="head-line">Categories</span>
                </h2>
                <p className="sub-title">Check out our feature products.</p>
              </div>
            </div>
          </div>

          <div className="row mt-2">
            {data.categories?.map((cat) => (
              <div key={cat._id} className="col-md-3 col-6 mb-4 d-flex">
                <div className="glassBox w-100">
                  <Link href={`/product-category/${cat.url}`}>
                    <div className="glassBox__imgBox">
                      <img
                        src={resolveAsset(cat.image, 'category')}
                        alt={cat.name}
                        loading="lazy"
                        decoding="async"
                      />
                      <h3 className="glassBox__title text-dark fw-semibold">{cat.name}</h3>
                    </div>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Our Process / New Arrival Synced Slider (Exact Slick fade + slide parity) */}
      {arrivals.length > 0 && (
        <div className="our-process gsap-reveal">
          <div className="container-fluid">
            <div className="row align-items-center">
              <div className="col-lg-6">
                <div className="our-process-image">
                  <figure className="image-anime reveal">
                    <div className="slider-single">
                      <Swiper
                        modules={[EffectFade]}
                        effect="fade"
                        fadeEffect={{ crossFade: true }}
                        onSwiper={setImageSwiper}
                        allowTouchMove={false}
                        speed={700}
                        loop={arrivals.length > 1}
                      >
                        {arrivals.map((item) => {
                          const media = resolveAsset(item.image, 'newarrival');
                          const isVid = /\.(mp4|webm|ogg)$/i.test(media || '');
                          return (
                            <SwiperSlide key={item._id}>
                              {isVid ? (
                                <video className="img-fluid w-100" controls>
                                  <source src={media} type="video/mp4" />
                                </video>
                              ) : (
                                <img className="img-fluid w-100" src={media} alt={item.title || 'New Arrival'} />
                              )}
                            </SwiperSlide>
                          );
                        })}
                      </Swiper>
                    </div>
                  </figure>
                </div>
              </div>
              <div className="col-lg-6">
                <div className="slider-nav px-3 px-md-5 mx-0 mx-md-2 position-relative">
                  <Swiper
                    modules={[Autoplay]}
                    onSwiper={setTextSwiper}
                    onSlideChange={(s) => {
                      if (imageSwiper && !imageSwiper.destroyed && imageSwiper.realIndex !== s.realIndex) {
                        imageSwiper.slideToLoop(s.realIndex);
                      }
                    }}
                    autoplay={{ delay: 3500, disableOnInteraction: false }}
                    speed={700}
                    loop={arrivals.length > 1}
                  >
                    {arrivals.map((item) => (
                      <SwiperSlide key={item._id}>
                        <div className="cat-look">
                          <div className="section-title mb-2">
                            <div><small>{item.title}</small></div>
                            <h3 className="pt-3 pb-3">{item.subtitle}</h3>
                          </div>
                          <div dangerouslySetInnerHTML={{ __html: item.content }} />
                          <div className="mt-4 mb-4">
                            <Link href="/product-category/kitchen-sinks" className="b-btn">
                              Explore Now
                            </Link>
                          </div>
                        </div>
                      </SwiperSlide>
                    ))}
                  </Swiper>
                  {arrivals.length > 1 && (
                    <>
                      <button
                        type="button"
                        aria-label="Previous slide"
                        onClick={() => {
                          if (!textSwiper || textSwiper.destroyed) return;
                          textSwiper.slidePrev();
                        }}
                        className="arrival-prev-arrow prev-arrow2 border-0"
                        style={{ backgroundColor: '#dd2b1c', color: '#ffffff', zIndex: 20, transform: 'translateY(-50%)', cursor: 'pointer' }}
                      >
                        <ChevronLeft size={20} />
                      </button>
                      <button
                        type="button"
                        aria-label="Next slide"
                        onClick={() => {
                          if (!textSwiper || textSwiper.destroyed) return;
                          textSwiper.slideNext();
                        }}
                        className="arrival-next-arrow next-arrow2 border-0"
                        style={{ backgroundColor: '#dd2b1c', color: '#ffffff', zIndex: 20, transform: 'translateY(-50%)', cursor: 'pointer' }}
                      >
                        <ChevronRight size={20} />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. Standard Content Section */}
      {standard && (
        <section className="section ec-test-section my-5 pt-5 pt-lg-0 gsap-reveal">
          <div className="container-fluid">
            <div className="row align-items-center">
              <div className="col-md-6 px-3 px-md-5 py-3 py-md-0">
                <h2 className="fw-bold" style={{ fontWeight: 700 }} dangerouslySetInnerHTML={{ __html: standard.title }} />
                <div className="py-3" dangerouslySetInnerHTML={{ __html: standard.content }} />
                <div className="mt-4 mb-4">
                  <Link href="/about" className="b-btn">Explore Now</Link>
                </div>
              </div>
              <div className="col-md-6">
                <img
                  src={resolveAsset(standard.image, 'standard')}
                  alt={standard.title}
                  className="img-fluid clark-standard-img"
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 5. Become Our Dealer Today CTA (Parallax without transform so background-attachment: fixed works) */}
      <section
        style={{
          backgroundImage: `url('${dealerBannerImg}')`,
          backgroundAttachment: 'fixed',
          backgroundPosition: 'center',
          backgroundSize: 'cover',
          position: 'relative',
        }}
        className="outer-cta"
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.35)',
            zIndex: 0,
          }}
        />
        <div className="col-12 dealer-divs position-relative clark-dealer-inner" style={{ zIndex: 1 }}>
          <div className="inner-divs">
            <h2 className="ec-title text-white clark-dealer-title">
              Become Our Dealer Today
            </h2>
            <p className="text-white clark-dealer-subtitle">
              Earn Huge Profits.
            </p>
            <div className="inner-content">
              <div className="mt-3 mt-lg-5 mx-auto text-center">
                <Link href="/register" className="mx-auto text-center b-btn" style={{ borderRadius: '100px' }}>
                  Register Now
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Exclusive Products Tabbed Section */}
      <section className="section ec-product-tab section-space-p gsap-reveal">
        <div className="container">
          <div className="row">
            <div className="col-md-12 section-title-block">
              <div className="section-title">
                <h2 className="ec-title">
                  Exclusive <span className="head-line">Products</span>
                </h2>
                <p className="sub-title">Check out our exclusive products.</p>
              </div>
              <div className="section-btn">
                <ul className="ec-pro-tab-nav nav">
                  <li className="nav-item">
                    <button
                      type="button"
                      className={`nav-link border-0 ${activeTab === 'new' ? 'active' : 'bg-transparent'}`}
                      style={activeTab === 'new' ? { backgroundColor: '#dd2b1c', color: '#ffffff' } : undefined}
                      onClick={() => setActiveTab('new')}
                    >
                      New Arrivals
                    </button>
                  </li>
                  <li className="nav-item">
                    <button
                      type="button"
                      className={`nav-link border-0 ${activeTab === 'offer' ? 'active' : 'bg-transparent'}`}
                      style={activeTab === 'offer' ? { backgroundColor: '#dd2b1c', color: '#ffffff' } : undefined}
                      onClick={() => setActiveTab('offer')}
                    >
                      Special Offer
                    </button>
                  </li>
                  <li className="nav-item">
                    <button
                      type="button"
                      className={`nav-link border-0 ${activeTab === 'best' ? 'active' : 'bg-transparent'}`}
                      style={activeTab === 'best' ? { backgroundColor: '#dd2b1c', color: '#ffffff' } : undefined}
                      onClick={() => setActiveTab('best')}
                    >
                      Best Sellers
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="row mt-4">
            {tabProducts?.slice(0, 8).map((prod) => (
              <ProductCard key={prod._id} product={prod} />
            ))}
          </div>
        </div>
      </section>

      {/* 7. Our Reach & Counters */}
      {(data.whyChooseUs?.length > 0 || data.ourReach?.length > 0) && (
        <section className="ec-page-content section-space-p gsap-reveal" style={{ backgroundColor: '#f5f5f5' }}>
          <div className="container">
            <div className="row">
              <div className="col-md-12 section-title-block">
                <div className="section-title">
                  <h2 className="ec-title">
                    Our <span className="head-line">Reach</span>
                  </h2>
                  <p className="sub-title">Explore our world of sinks..</p>
                </div>
              </div>
            </div>
            <div className="fact-counter" id="counter">
              <div className="row">
                {data.whyChooseUs.map((why) => (
                  <div key={why._id} className="counter-column col-lg-4 col-md-6 col-sm-12">
                    <div className="count-box">
                      <div className="count">
                        <span className="counter-value" data-count={why.number}>
                          0
                        </span>
                        {why.symbol}
                      </div>
                      <h4 className="counter-title">{why.title}</h4>
                    </div>
                  </div>
                ))}
              </div>

              {data.ourReach.length > 0 && (
                <div className="row mt-5">
                  <div className="col-md-6 d-flex flex-column justify-content-evenly">
                    {data.ourReach.map((reach) => (
                      <div key={reach._id} className="ec_ser_content ec_ser_content_1">
                        <div className="ec_ser_inner">
                          <div className="ec-service-image">
                            <img
                              src={resolveAsset(reach.image, 'our_reach')}
                              className="svg_img"
                              style={{ width: '52px', height: '52px', objectFit: 'contain' }}
                              alt={reach.title}
                            />
                          </div>
                          <div className="ec-service-desc">
                            <h2>{reach.title}</h2>
                            <p>{reach.subtitle}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="col-md-6 d-flex align-items-center justify-content-center">
                    <div id="map" className="w-100" style={{ minHeight: '340px' }} />
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* 8. Guiding Principles Carousel */}
      {data.guidingPrinciples?.length > 0 && (
        <section className="ec-page-content section-space-p bbgallery pb-5 gsap-reveal">
          <div className="container">
            <div className="row">
              <div className="col-md-12 section-title-block">
                <div className="section-title">
                  <h2 className="ec-title">
                    Guiding <span className="head-line">Principles</span>
                  </h2>
                  <p className="sub-title">Success Stories: Our Journey to Excellence</p>
                </div>
              </div>
            </div>
            <div className="position-relative g-slider">
              <Swiper
                modules={[Autoplay, Pagination]}
                onSwiper={setGuidingSwiper}
                spaceBetween={0}
                slidesPerView={1}
                autoplay={{ delay: 3500, disableOnInteraction: false }}
                pagination={{ clickable: true }}
                loop={data.guidingPrinciples.length > 1}
              >
                {data.guidingPrinciples.map((g) => (
                  <SwiperSlide key={g._id}>
                    <img
                      className="img-fluid rounded w-100"
                      src={resolveAsset(g.image, 'guiding')}
                      alt="Guiding Principle"
                      loading="lazy"
                    />
                  </SwiperSlide>
                ))}
              </Swiper>
              <button
                type="button"
                aria-label="Previous slide"
                onClick={() => guidingSwiper && !guidingSwiper.destroyed && guidingSwiper.slidePrev()}
                className="guiding-prev-arrow prev-arrow2 border-0"
                style={{ backgroundColor: '#dd2b1c', color: '#ffffff', zIndex: 20, transform: 'translateY(-50%)', cursor: 'pointer', left: '12px' }}
              >
                <ChevronLeft size={20} />
              </button>
              <button
                type="button"
                aria-label="Next slide"
                onClick={() => guidingSwiper && !guidingSwiper.destroyed && guidingSwiper.slideNext()}
                className="guiding-next-arrow next-arrow2 border-0"
                style={{ backgroundColor: '#dd2b1c', color: '#ffffff', zIndex: 20, transform: 'translateY(-50%)', cursor: 'pointer', right: '12px' }}
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* 9. Our Achievements Gallery (Filter Tabs + Lightbox Zoom) */}
      {data.galleryItems?.length > 0 && (() => {
        const galleryCats = Array.from(
          new Set(data.galleryItems.map((i) => i.category).filter(Boolean))
        );
        const visibleGallery =
          galleryFilter === 'all'
            ? data.galleryItems
            : data.galleryItems.filter((i) => i.category === galleryFilter);

        return (
          <section className="ec-page-content section-space-p bbgallery gsap-reveal" id="gallery" style={{ backgroundColor: '#f5f5f5' }}>
            <div className="container">
              <div className="row">
                <div className="col-md-12 section-title-block">
                  <div className="section-title">
                    <h2 className="ec-title">
                      Our <span className="head-line">Achievements</span>
                    </h2>
                    <p className="sub-title">Success Stories: Our Journey to Excellence</p>
                  </div>
                </div>
              </div>

              <div className="row mb-3">
                <div className="d-flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setGalleryFilter('all')}
                    className={`btn btn-default filter-button menu-item ${galleryFilter === 'all' ? 'active-tab' : ''}`}
                  >
                    All
                  </button>
                  {galleryCats.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setGalleryFilter(cat)}
                      className={`btn btn-default filter-button menu-item ${galleryFilter === cat ? 'active-tab' : ''}`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div id="image-gallery" className="row">
                {visibleGallery.map((img, idx) => (
                  <div key={img._id} className="gallery_product col-lg-2 col-md-3 col-6 mb-3">
                    <div
                      className="img-wrapper"
                      style={{ cursor: 'pointer' }}
                      onClick={() => setLightboxIdx(idx)}
                    >
                      <img
                        src={resolveAsset(img.image, 'gallery')}
                        alt={img.title || 'Achievement'}
                        className="img-responsive w-100"
                        loading="lazy"
                      />
                      <div className="img-overlay">
                        <i className="fa fa-plus-circle" aria-hidden="true" />
                      </div>
                    </div>
                    {img.title && <p className="text-center small mt-1">{img.title}</p>}
                  </div>
                ))}
              </div>
            </div>
          </section>
        );
      })()}

      {/* 10. Our Accolades Carousel (Owl replacement) */}
      {data.awards?.length > 0 && (
        <section className="section ec-test-section section-space-mt mb-0 section-space-mb gsap-reveal" style={{ backgroundColor: '#ffffff' }}>
          <div className="container py-5">
            <div className="row">
              <div className="col-md-12 section-title-block">
                <div className="section-title">
                  <h2 className="ec-title">
                    Our <span className="head-line">Accolades</span>
                  </h2>
                  <p className="sub-title">Certificates and Awards</p>
                </div>
              </div>
            </div>
            <div className="certificate-slider">
              <Swiper
                modules={[Autoplay, Pagination]}
                spaceBetween={20}
                slidesPerView={2}
                slidesPerGroup={1}
                breakpoints={{
                  600: { slidesPerView: 3, slidesPerGroup: 1 },
                  1000: { slidesPerView: 6, slidesPerGroup: 1 },
                }}
                autoplay={{ delay: 2500, disableOnInteraction: false }}
                pagination={{ clickable: true }}
                loop={data.awards.length > 6}
              >
                {data.awards.map((award) => (
                  <SwiperSlide key={award._id}>
                    <button
                      type="button"
                      onClick={() => setActiveAwardModal(award)}
                      className="w-100 bg-white p-2 rounded-1"
                      style={{
                        border: '1.5px solid #d1d5db',
                        boxShadow: '0 2px 6px rgba(0,0,0,0.05)',
                        cursor: 'pointer',
                      }}
                    >
                      <img
                        src={resolveAsset(award.image, 'awards')}
                        alt={award.alt || award.title || 'Award'}
                        className="img-fluid"
                        style={{ height: '160px', width: '100%', objectFit: 'contain' }}
                        loading="lazy"
                      />
                    </button>
                  </SwiperSlide>
                ))}
              </Swiper>
            </div>
          </div>
        </section>
      )}

      {/* 11. Customer Testimonials Slick Carousel (.s-slider replacement) */}
      {data.testimonials?.length > 0 && (
        <section className="testimonial-three ec-test-section pt-5 pb-5 gsap-reveal" id="testimonials" style={{ backgroundColor: '#f5f5f5' }}>
          <div className="container">
            <div className="row align-items-center">
              <div className="col-xl-4">
                <div className="section-title">
                  <h2 className="ec-title">
                    Customer <span className="head-line">Testimonials</span>
                  </h2>
                  <p className="sub-title">What our clients say about us!</p>
                </div>
              </div>
              <div className="col-xl-8 position-relative">
                <Swiper
                  modules={[Autoplay]}
                  onSwiper={setTestiSwiper}
                  spaceBetween={20}
                  slidesPerView={1}
                  breakpoints={{ 600: { slidesPerView: 2 } }}
                  autoplay={{ delay: 4000, disableOnInteraction: false }}
                  loop={data.testimonials.length > 2}
                  style={{ padding: '10px 6px' }}
                >
                  {data.testimonials.map((t) => (
                    <SwiperSlide key={t._id} style={{ height: 'auto' }}>
                      <div className="testimonial-three__single h-100">
                        <div className="testimonial-three__single-inner h-100 d-flex flex-column" style={{ minHeight: '250px' }}>
                          <div className="testimonial-three__single-top">
                            <div className="rating-box">
                              {Array.from({ length: t.stars || 5 }).map((_, i) => (
                                <i key={i} className="ecicon eci-star text-warning me-1" />
                              ))}
                            </div>
                            <div className="icon-box">
                              <Quote size={24} className="text-danger opacity-50" />
                            </div>
                          </div>
                          <p className="flex-grow-1">{t.detail}</p>
                          <div className="testimonial-three__single-bottom mt-auto">
                            <div className="author-info">
                              <h2>- {t.name}</h2>
                              <p>{t.designation}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </SwiperSlide>
                  ))}
                </Swiper>
                <button
                  type="button"
                  aria-label="Previous testimonial"
                  onClick={() => testiSwiper && !testiSwiper.destroyed && testiSwiper.slidePrev()}
                  className="testi-prev-arrow prev-arrow2 border-0"
                  style={{ backgroundColor: '#dd2b1c', color: '#ffffff', zIndex: 20, transform: 'translateY(-50%)', cursor: 'pointer', left: '4px' }}
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  type="button"
                  aria-label="Next testimonial"
                  onClick={() => testiSwiper && !testiSwiper.destroyed && testiSwiper.slideNext()}
                  className="testi-next-arrow next-arrow2 border-0"
                  style={{ backgroundColor: '#dd2b1c', color: '#ffffff', zIndex: 20, transform: 'translateY(-50%)', cursor: 'pointer', right: '4px' }}
                >
                  <ChevronRight size={20} />
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 12. Latest Blogs Carousel (Exact .ec-blog-block layout) */}
      {data.blogs?.length > 0 && (
        <section className="ec-page-content section-space-p gsap-reveal" style={{ backgroundColor: '#ffffff' }}>
          <div className="container">
            <div className="row">
              <div className="col-md-12 section-title-block">
                <div className="section-title">
                  <h2 className="ec-title">
                    Latest <span className="head-line">Blogs</span>
                  </h2>
                  <p className="sub-title">Latest Articles and Blogs</p>
                </div>
              </div>
            </div>
            <div className="certificate-slider">
              <Swiper
                modules={[Autoplay, Pagination]}
                spaceBetween={20}
                slidesPerView={1}
                breakpoints={{
                  600: { slidesPerView: 2 },
                  1000: { slidesPerView: 3 },
                }}
                autoplay={{ delay: 4000, disableOnInteraction: false }}
                pagination={{ clickable: true }}
                loop={data.blogs.length > 3}
              >
                {data.blogs.map((blog) => {
                  const plainDesc = (blog.description || '').replace(/<[^>]*>/g, '').trim();
                  const excerpt = plainDesc.length > 160 ? `${plainDesc.slice(0, 160)}...` : plainDesc;
                  const dateStr = blog.publishedAt
                    ? new Date(blog.publishedAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: '2-digit',
                        year: 'numeric',
                      })
                    : '';

                  return (
                    <SwiperSlide key={blog._id}>
                      <div className="item ec-blog-block">
                        <div className="ec-blog-inner">
                          <div className="mb-4 ec-blog-image">
                            <Link href={`/blog-details/${blog.url}`}>
                              <img
                                className="blog-image w-100"
                                src={resolveAsset(blog.image, 'blogs')}
                                alt={blog.title}
                                style={{ height: '210px', objectFit: 'cover' }}
                                loading="lazy"
                                onError={(e) => { e.currentTarget.src = '/uploads/noprd-img.jpg'; }}
                              />
                            </Link>
                          </div>
                          <div className="ec-blog-content">
                            <h5 className="ec-blog-title">
                              <Link href={`/blog-details/${blog.url}`}>{blog.title}</Link>
                            </h5>
                            <div className="ec-blog-date">
                              By <span>Admin</span> {dateStr ? `/ ${dateStr}` : ''}
                            </div>
                            <div className="ec-blog-desc">{excerpt}</div>
                            <div className="ec-blog-btn">
                              <Link href={`/blog-details/${blog.url}`} className="btn btn-primary">
                                Read More
                              </Link>
                            </div>
                          </div>
                        </div>
                      </div>
                    </SwiperSlide>
                  );
                })}
              </Swiper>
            </div>
          </div>
        </section>
      )}

      {/* 13. Latest Vlogs Carousel (2-column YouTube embed) */}
      {data.vlogs?.length > 0 && (
        <section className="ec-page-content section-space-p gsap-reveal" style={{ backgroundColor: '#f5f5f5' }}>
          <div className="container">
            <div className="row">
              <div className="col-md-12 section-title-block">
                <div className="section-title">
                  <h2 className="ec-title">
                    Latest <span className="head-line">Vlogs</span>
                  </h2>
                  <p className="sub-title">Latest Videos and Vlogs</p>
                </div>
              </div>
            </div>
            <div className="certificate-slider">
              <Swiper
                modules={[Autoplay, Pagination]}
                spaceBetween={20}
                slidesPerView={1}
                breakpoints={{ 768: { slidesPerView: 2 } }}
                autoplay={{ delay: 4500, disableOnInteraction: false }}
                pagination={{ clickable: true }}
                loop={data.vlogs.length > 2}
              >
                {data.vlogs.map((vlog) => (
                  <SwiperSlide key={vlog._id}>
                    <div className="item">
                      <iframe
                        style={{ width: '100%', aspectRatio: '16 / 9', display: 'block' }}
                        src={`https://www.youtube.com/embed/${vlog.subtitle}`}
                        title={vlog.title || 'Clark Sinks Vlog'}
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        loading="lazy"
                      />
                    </div>
                  </SwiperSlide>
                ))}
              </Swiper>
            </div>
          </div>
        </section>
      )}

      {/* Gallery Lightbox Modal (Portaled to document.body above sticky header) */}
      {lightboxIdx !== null && typeof document !== 'undefined' && (() => {
        const visibleGallery =
          galleryFilter === 'all'
            ? data.galleryItems || []
            : (data.galleryItems || []).filter((i) => i.category === galleryFilter);
        const current = visibleGallery[lightboxIdx];
        if (!current) return null;

        return createPortal(
          <div
            style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.9)',
              zIndex: 2147483647,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '24px',
            }}
            onClick={() => setLightboxIdx(null)}
          >
            <button
              type="button"
              aria-label="Close lightbox"
              onClick={() => setLightboxIdx(null)}
              style={{
                position: 'fixed',
                top: '20px',
                right: '24px',
                width: '44px',
                height: '44px',
                borderRadius: '50%',
                border: 'none',
                backgroundColor: '#dd2b1c',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                zIndex: 2147483647,
              }}
            >
              <X size={22} />
            </button>

            <button
              type="button"
              aria-label="Previous image"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIdx((prev) =>
                  prev === null ? null : (prev - 1 + visibleGallery.length) % visibleGallery.length
                );
              }}
              style={{
                position: 'fixed',
                left: '24px',
                top: '50%',
                transform: 'translateY(-50%)',
                width: '44px',
                height: '44px',
                borderRadius: '50%',
                border: 'none',
                backgroundColor: '#dd2b1c',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                zIndex: 2147483647,
              }}
            >
              <ChevronLeft size={22} />
            </button>

            <div className="text-center" onClick={(e) => e.stopPropagation()}>
              <img
                src={resolveAsset(current.image, 'gallery')}
                alt={current.title || 'Achievement'}
                style={{
                  maxHeight: '82vh',
                  maxWidth: '84vw',
                  objectFit: 'contain',
                  borderRadius: '8px',
                  boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
                }}
              />
              {current.title && (
                <p className="text-white mt-3 mb-0 fw-medium">{current.title}</p>
              )}
            </div>

            <button
              type="button"
              aria-label="Next image"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIdx((prev) => (prev === null ? null : (prev + 1) % visibleGallery.length));
              }}
              style={{
                position: 'fixed',
                right: '24px',
                top: '50%',
                transform: 'translateY(-50%)',
                width: '44px',
                height: '44px',
                borderRadius: '50%',
                border: 'none',
                backgroundColor: '#dd2b1c',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                zIndex: 2147483647,
              }}
            >
              <ChevronRight size={22} />
            </button>
          </div>,
          document.body
        );
      })()}

      {/* Award Modal */}
      {activeAwardModal && (
        <div
          className="modal fade show d-block"
          style={{ backgroundColor: 'rgba(0,0,0,0.7)', zIndex: 10000 }}
          onClick={() => setActiveAwardModal(null)}
        >
          <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content position-relative p-2">
              <button
                type="button"
                className="btn-close position-absolute"
                style={{ top: '10px', right: '10px', zIndex: 2 }}
                onClick={() => setActiveAwardModal(null)}
              />
              <img
                src={resolveAsset(activeAwardModal.image, 'awards')}
                alt={activeAwardModal.alt || 'Award'}
                className="img-fluid"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
