'use client'

import * as stylex from '@stylexjs/stylex'
import {
	lazy,
	useSyncExternalStore,
	Suspense,
	useRef,
	useState,
	type Dispatch,
	type ReactNode,
	type RefObject,
	type SetStateAction,
} from 'react'
import { useRouter } from 'waku'

import { Col } from '@/layouts/Box'
import { breakpoints } from '@/layouts/tokens/breakpoints.stylex'
import { colors } from '@/layouts/tokens/colors.stylex'
import { fontFamilies } from '@/layouts/tokens/fontFamilies.stylex'
import { spaces } from '@/layouts/tokens/spaces.stylex'
import { tint } from '@/utils/tint'

const originalColors = ['#303030', '#686868', '#484848'] as const

const styles = stylex.create({
	frame: {
		paddingTop: {
			default: spaces[4],
			[breakpoints.md]: spaces[7],
		},
		backgroundColor: colors.background,
	},
	panel: {
		paddingTop: { default: spaces[7], [breakpoints.md]: spaces[8] },
		backgroundColor: originalColors[0],
		backgroundImage: `url("${stylex.env.basePath}images/hex-pattern.svg")`,
		backgroundPosition: '0 -44.500383px',
		backgroundRepeat: 'repeat',
	},
	classic148: {
		backgroundImage: `url("${stylex.env.basePath}images/hex-pattern-148.svg")`,
	},
	classic167: {
		backgroundImage: `url("${stylex.env.basePath}images/hex-pattern-167.svg")`,
	},
	classic188: {
		backgroundImage: `url("${stylex.env.basePath}images/hex-pattern-188.svg")`,
	},
	classic208: {
		backgroundImage: `url("${stylex.env.basePath}images/hex-pattern-208.svg")`,
	},
	fonts: (base: string, heading: string) => ({
		[fontFamilies.base]: base,
		[fontFamilies.heading]: heading,
	}),
	tint: (background: string) => ({
		[colors.background]: background,
	}),
})

const palettes = [
	{
		classic: null,
		colors: originalColors,
		style: null,
	},
	{
		classic: 148,
		colors: ['#d6b43e', '#fcb315', '#0093a5'],
		style: styles.classic148,
	},
	{
		classic: 167,
		colors: ['#c2ae93', '#a7d4e4', '#064f6e'],
		style: styles.classic167,
	},
	{
		classic: 188,
		colors: ['#788860', '#97acc8', '#96d1aa'],
		style: styles.classic188,
	},
	{
		classic: 208,
		colors: ['#f5ecc2', '#099197', '#007190'],
		style: styles.classic208,
	},
] as const

const defaultPalette = palettes[4]
const defaultLevel = 8
const defaultFont = 'Nunito'

export type Palette = (typeof palettes)[number]

const StylingPaletteControls = lazy(() =>
	import('./StylingPaletteControls').then((module) => ({
		default: module.StylingPaletteControls,
	})),
)

const lightLightness = 0.9288
const darkLightness = 0.1596
const darkLightnessPerLevel = 0.01
const chromaPerLevel = 0.005

function contentBackground(
	[dark, , light]: readonly [string, string, string],
	level: number,
) {
	const chroma = level * chromaPerLevel
	return `light-dark(${tint(light, lightLightness, chroma)}, ${tint(dark, darkLightness + level * darkLightnessPerLevel, chroma)})`
}

type StylingState = {
	selected: Palette
	level: number
	baseFont: string
	headingFont: string
}

type SetStylingState = Dispatch<SetStateAction<StylingState>>

const initialState: StylingState = {
	selected: defaultPalette,
	level: defaultLevel,
	baseFont: defaultFont,
	headingFont: defaultFont,
}

const frameProps = {
	fontFamily: 'base',
	w: 'full',
	grow: '1',
	align: 'center',
} as const

const panelProps = {
	w: 'full',
	grow: '1',
	pb: '6',
	gap: '7',
	align: 'center',
	justify: 'start',
} as const

function withBaseFont(state: StylingState, baseFont: string) {
	const { headingFont } = state
	const follows = headingFont === state.baseFont
	return { ...state, baseFont, headingFont: follows ? baseFont : headingFont }
}

function createHandlers(setState: SetStylingState) {
	function patch(change: Partial<StylingState>) {
		setState((state) => ({ ...state, ...change }))
	}
	return {
		onBaseFont: (font: string) => setState((s) => withBaseFont(s, font)),
		onHeadingFont: (headingFont: string) => patch({ headingFont }),
		onReset: () => setState(initialState),
		onSelect: (selected: Palette) => patch({ selected }),
		onLevel: (level: number) => patch({ level }),
	}
}

function useStyling() {
	const [state, setState] = useState(initialState)
	const controls = { ...state, ...createHandlers(setState), palettes }
	return { state, controls }
}

function fontStyle(baseFont: string, headingFont: string) {
	const changed = baseFont !== defaultFont || headingFont !== defaultFont
	return (
		changed &&
		styles.fonts(`"${baseFont}", sans-serif`, `"${headingFont}", sans-serif`)
	)
}

function frameStyle({ baseFont, headingFont, selected, level }: StylingState) {
	return [
		styles.frame,
		fontStyle(baseFont, headingFont),
		selected.style && styles.tint(contentBackground(selected.colors, level)),
	]
}

type Controls = ReturnType<typeof useStyling>['controls']
type ContainerRef = RefObject<HTMLElement | null>

type PanelProps = {
	state: StylingState
	controls: Controls
	container: ContainerRef
	children: ReactNode
}

function subscribeHydration() {
	return () => {}
}
function clientSnapshot() {
	return true
}
function serverSnapshot() {
	return false
}

function useControlsActive() {
	const { path } = useRouter()
	const hydrated = useSyncExternalStore(
		subscribeHydration,
		clientSnapshot,
		serverSnapshot,
	)
	const [active, setActive] = useState(false)
	if (hydrated && (import.meta.env.DEV || path === '/dev') && !active)
		setActive(true)
	return active
}

function DevControls(props: { controls: Controls; container: ContainerRef }) {
	const active = useControlsActive()
	if (!active) return null
	return (
		<Suspense>
			<StylingPaletteControls container={props.container} {...props.controls} />
		</Suspense>
	)
}

function Panel({ children, state, ...rest }: PanelProps) {
	return (
		<Col style={[styles.panel, state.selected.style]} {...panelProps}>
			{children}
			<DevControls {...rest} />
		</Col>
	)
}

type StylingPaletteProps = { header: ReactNode; children: ReactNode }

export function StylingPalette({ header, children }: StylingPaletteProps) {
	const { state, controls } = useStyling()
	const frameRef = useRef<HTMLDivElement>(null)
	return (
		<Col ref={frameRef} style={frameStyle(state)} {...frameProps}>
			{header}
			<Panel state={state} controls={controls} container={frameRef}>
				{children}
			</Panel>
		</Col>
	)
}
