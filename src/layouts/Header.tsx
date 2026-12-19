'use client'

import * as stylex from '@stylexjs/stylex'
import {
	type ReactNode,
	type RefObject,
	useLayoutEffect,
	useRef,
	useState,
} from 'react'

const styles = stylex.create({
	header: (hidden: number) => ({
		position: 'sticky',
		top: -hidden,
	}),
})

type HeaderProps = {
	children?: ReactNode
	style?: stylex.StyleXStyles
}

type SetHidden = (offset: number) => void

// Clamp overscroll so bouncing at either end cannot reverse the navbar.
function scrollPosition() {
	return Math.max(
		0,
		Math.min(
			window.scrollY,
			document.documentElement.scrollHeight - window.innerHeight,
		),
	)
}

type Scroll = {
	offset: number
	previous: number
	current: number
	height: number
}

// Each pixel scrolled reveals or hides one pixel, including on reversal.
function nextOffset({ offset, previous, current, height }: Scroll) {
	return Math.max(0, Math.min(height, offset + current - previous, current))
}

function createUpdate(header: HTMLElement, setHidden: SetHidden) {
	let previous = scrollPosition()
	let offset = Math.min(previous, header.getBoundingClientRect().height)
	setHidden(offset)
	return function update() {
		const current = scrollPosition()
		const height = header.getBoundingClientRect().height
		offset = nextOffset({ offset, previous, current, height })
		previous = current
		setHidden(offset)
	}
}

function observe(header: HTMLElement, update: () => void) {
	const observer = new ResizeObserver(update)
	observer.observe(header)
	window.addEventListener('scroll', update, { passive: true })
	window.addEventListener('resize', update)
	return () => {
		observer.disconnect()
		window.removeEventListener('scroll', update)
		window.removeEventListener('resize', update)
	}
}

function useHidden(ref: RefObject<HTMLElement | null>) {
	const [hidden, setHidden] = useState(0)
	useLayoutEffect(() => {
		const header = ref.current
		if (!header) return
		return observe(header, createUpdate(header, setHidden))
	}, [ref])
	return hidden
}

export function Header({ children, style }: HeaderProps) {
	const ref = useRef<HTMLElement>(null)
	const hidden = useHidden(ref)
	return (
		<header ref={ref} {...stylex.props(style, styles.header(hidden))}>
			{children}
		</header>
	)
}
