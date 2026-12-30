import { useEffect, useState } from 'react'
import { api } from '../api/client'

const FALLBACK_HERO_SLIDES = [
  {
    variant: 'h1',
    headline: 'Welcome to the Synergy Global Partner Portal',
    subtitle: 'Connecting partners. Creating opportunities.',
    image_url: '/images/hero/slide-1-energy-skyline.jpg',
  },
  {
    variant: 'h2',
    headline: 'Innovation That Moves Business Forward.',
    subtitle:
      'Explore next-generation energy and technology solutions designed to create impact, drive efficiency and unlock new possibilities.',
    image_url: '/images/hero/slide-2-ev-station.jpg',
  },
  {
    variant: 'h2',
    headline: 'Stronger Together. Growing Together.',
    subtitle:
      'Build meaningful connections, strengthen partnerships and achieve more through a shared vision for success.',
    image_url: '/images/hero/slide-3-partnership.jpg',
  },
  {
    variant: 'h2',
    headline: 'Turning Opportunities Into Growth.',
    subtitle:
      'Discover new business opportunities, access innovative solutions and expand your reach with the Synergy partner ecosystem.',
    image_url: '/images/hero/slide-4-industrial-energy.jpg',
  },
  {
    variant: 'h2',
    headline: 'Everything You Need. All in One Place.',
    subtitle:
      'Access essential resources, product insights, marketing materials and dedicated support to make your partnership more rewarding.',
    image_url: '/images/hero/slide-5-control-room.jpg',
  },
]

export default function HeroCarousel() {
  const [slides, setSlides] = useState(FALLBACK_HERO_SLIDES)
  const [slide, setSlide] = useState(0)

  useEffect(() => {
    let active = true
    api
      .heroSlides()
      .then((items) => {
        if (active && Array.isArray(items) && items.length > 0) {
          setSlides(items)
        }
      })
      .catch(() => {
        // Keep bundled fallback slides if API is temporarily unavailable.
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    const timer = setInterval(() => {
      setSlide((current) => (current + 1) % slides.length)
    }, 3000)
    return () => clearInterval(timer)
  }, [slides.length])

  const activeIdx = slide % slides.length

  return (
    <section className="hero-carousel" aria-label="Partner Portal highlights">
      {slides.map((item, idx) => (
        <div
          key={item.id ?? item.headline}
          className={`hero-carousel__slide${idx === activeIdx ? ' is-active' : ''}`}
          style={{ backgroundImage: `url(${item.image_url})` }}
          aria-hidden={idx !== activeIdx}
        >
          <div className="hero-carousel__copy">
            <h1 className={item.variant === 'h2' ? 'hero-carousel__heading--h2' : ''}>
              {item.headline}
            </h1>
            <p>{item.subtitle}</p>
          </div>
        </div>
      ))}
    </section>
  )
}
