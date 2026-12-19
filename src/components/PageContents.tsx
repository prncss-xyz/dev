'use client'

import * as stylex from '@stylexjs/stylex'
import { type ReactNode, type RefObject, useLayoutEffect, useRef } from 'react'
import { useRouter } from 'waku'

import { Col } from '@/layouts/Box'
import { animationDurations } from '@/layouts/tokens/animationDurations.stylex'

const styles = stylex.create({
	layers: { position: 'relative', isolation: 'isolate' },
	content: {
		animationDuration: animationDurations.normal,
	},
	crossfade: {
		// StyleX's validator does not yet recognize plus-lighter.
		// oxlint-disable-next-line stylex/valid-styles
		mixBlendMode: 'plus-lighter',
	},
	outgoing: {
		position: 'absolute',
		top: 0,
		left: 0,
		width: '100%',
		pointerEvents: 'none',
	},
})

type Crossfade = {
	layers: HTMLElement
	content: HTMLElement
	outgoing: HTMLElement
	duration: number
}

type Fade = Pick<Crossfade, 'content' | 'outgoing'> & {
	blendClasses: string[]
	animations: Animation[]
}

function mountOutgoing(layers: HTMLElement, outgoing: HTMLElement) {
	const { className } = stylex.props(styles.outgoing)
	if (className) outgoing.classList.add(...className.split(' '))
	outgoing.inert = true
	outgoing.setAttribute('aria-hidden', 'true')
	layers.append(outgoing)
}

function getBlendClasses() {
	return stylex.props(styles.crossfade).className?.split(' ') ?? []
}

function fadeAnimations({
	content,
	outgoing,
	duration,
}: Omit<Crossfade, 'layers'>) {
	const options = { duration, easing: 'linear', fill: 'both' as const }
	return [
		outgoing.animate({ opacity: [1, 0] }, options),
		content.animate({ opacity: [0, 1] }, options),
	]
}

function createCleanup(fade: Fade) {
	let cleanedUp = false
	return function cleanup() {
		if (cleanedUp) return
		cleanedUp = true
		fade.content.classList.remove(...fade.blendClasses)
		fade.outgoing.classList.remove(...fade.blendClasses)
		fade.animations.forEach((animation) => animation.cancel())
		fade.outgoing.remove()
	}
}

function whenFinished(animations: Animation[], callback: () => void) {
	void Promise.all(animations.map((animation) => animation.finished)).then(
		callback,
		callback,
	)
}

function startCrossfade(crossfade: Crossfade) {
	const { layers, content, outgoing } = crossfade
	mountOutgoing(layers, outgoing)
	const blendClasses = getBlendClasses()
	content.classList.add(...blendClasses)
	outgoing.classList.add(...blendClasses)
	const animations = fadeAnimations(crossfade)
	const cleanup = createCleanup({ content, outgoing, blendClasses, animations })
	whenFinished(animations, cleanup)
	return cleanup
}

type Snapshot = { path: string; snapshot: HTMLElement }
type SnapshotRef = RefObject<Snapshot | null>
type Page = { content: HTMLElement; layers: HTMLElement; path: string }

function observeContent(content: HTMLElement, capture: () => void) {
	const observer = new MutationObserver(capture)
	// Keep the copy current when descendants update without a route change.
	observer.observe(content, {
		childList: true,
		subtree: true,
		characterData: true,
		attributes: true,
	})
	return observer
}

function startCapturing({ content, path }: Page, previousPage: SnapshotRef) {
	function capture() {
		const snapshot = content.cloneNode(true) as HTMLElement
		previousPage.current = { path, snapshot }
	}
	capture()
	return observeContent(content, capture)
}

function transition(previous: Snapshot | null, page: Page) {
	const { content, layers, path } = page
	const duration =
		Number.parseFloat(getComputedStyle(content).animationDuration) * 1000
	if (!previous || previous.path === path || duration <= 0) return
	const outgoing = previous.snapshot
	return startCrossfade({ layers, content, outgoing, duration })
}

function enterPage(page: Page, previousPage: SnapshotRef) {
	const previous = previousPage.current
	const observer = startCapturing(page, previousPage)
	const clearAnimation = transition(previous, page)
	return () => {
		observer.disconnect()
		clearAnimation?.()
	}
}

type ElementRef = RefObject<HTMLElement | null>

function usePageTransition(layersRef: ElementRef, contentRef: ElementRef) {
	const previousPage = useRef<Snapshot | null>(null)
	const { path } = useRouter()
	useLayoutEffect(() => {
		const content = contentRef.current
		const layers = layersRef.current
		if (!content || !layers) return
		return enterPage({ content, layers, path }, previousPage)
	}, [path, contentRef, layersRef])
}

// Waku's route children resolve through context, so retaining the ReactNode
// would render the new page twice. Keep a DOM copy of the committed page.
export function PageContents({ children }: { children: ReactNode }) {
	const layersRef = useRef<HTMLDivElement>(null)
	const contentRef = useRef<HTMLDivElement>(null)
	usePageTransition(layersRef, contentRef)
	return (
		<Col ref={layersRef} grow='1' style={styles.layers}>
			<Col ref={contentRef} grow='1' style={styles.content}>
				{children}
			</Col>
		</Col>
	)
}
