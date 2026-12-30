'use client'

import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useEffect } from 'react'

export default function SmoothScroll() {
    useEffect(() => {
        gsap.registerPlugin(ScrollTrigger)

        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        if (prefersReducedMotion) return

        const lenis = new Lenis({
            duration: 0.6,
            smoothWheel: true,
            wheelMultiplier: 1,
            touchMultiplier: 1.5,
            easing: (t) => 1 - Math.pow(1 - t, 2),
            prevent: (node) => {
                if (!(node instanceof HTMLElement)) return false
                if (node.closest('[data-lenis-prevent]')) return true
                const ta = node.closest('textarea')
                return Boolean(ta && ta.scrollHeight > ta.clientHeight)
            },
        })

        lenis.on('scroll', ScrollTrigger.update)

        let rafId = 0
        function raf(time: number) {
            lenis.raf(time)
            rafId = requestAnimationFrame(raf)
        }

        ;(window as unknown as { lenis?: Lenis }).lenis = lenis
        rafId = requestAnimationFrame(raf)

        return () => {
            cancelAnimationFrame(rafId)
            lenis.off('scroll', ScrollTrigger.update)
            ;(window as unknown as { lenis?: Lenis }).lenis = undefined
            lenis.destroy()
        }
    }, [])

    return null
}