'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { CardBody, CardContainer, CardItem } from '@/components/ui/3d-card'
import trio from './assets/trio-480.webp'
import retina from './assets/trio-960.webp'
import styles from './artwork.module.css'

export default function Artwork() {
  const art = useRef<HTMLDivElement>(null)
  const [interactive, setInteractive] = useState(false)

  useEffect(() => {
    const frame = art.current!
    const media = matchMedia(
      '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
    )
    const update = () => {
      const size = 24 * parseFloat(getComputedStyle(document.documentElement).fontSize)
      setInteractive(media.matches && frame.getBoundingClientRect().width >= size)
    }
    const observer = new ResizeObserver(update)
    observer.observe(frame)
    observer.observe(document.documentElement)
    media.addEventListener('change', update)
    return () => {
      media.removeEventListener('change', update)
      observer.disconnect()
    }
  }, [])

  const characters = (
    <picture className={styles.characters}>
      <source media="(min-resolution: 1.5dppx)" srcSet={retina.src} />
      <Image
        src={trio}
        alt="ACT、CONNECT 和 THINK 拥抱在一起"
        unoptimized
        loading="eager"
        fetchPriority="high"
        draggable={false}
      />
    </picture>
  )
  const marks = (
    <span className={styles.marks} aria-hidden="true">
      <svg viewBox="0 0 500 280" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M76 79 54 64M97 58 85 33M66 105 38 100" stroke="var(--neo-blue)" strokeWidth="6" />
        <path
          d="M430 26Q431 55 456 59Q432 62 427 91Q425 63 401 59Q426 55 430 26Z"
          fill="var(--neo-gold)"
          stroke="currentColor"
          strokeWidth="3.5"
        />
        <path d="M467 80v18m-9-9h18" stroke="currentColor" strokeWidth="3.5" />
        <path
          d="M49 205q-3 17-19 18 16 2 17 19 3-16 19-18-16-2-17-19Z"
          fill="var(--neo-mint)"
          stroke="currentColor"
          strokeWidth="3"
        />
      </svg>
    </span>
  )
  return (
    <div className={styles.art} ref={art}>
      {interactive ? (
        <CardContainer>
          <CardBody className={styles.layers}>
            <CardItem translateZ={16}>{characters}</CardItem>
            <CardItem translateZ={32} aria-hidden="true">
              {marks}
            </CardItem>
          </CardBody>
        </CardContainer>
      ) : (
        <>
          {characters}
          {marks}
        </>
      )}
    </div>
  )
}
