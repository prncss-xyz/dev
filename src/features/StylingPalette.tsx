'use client'

import * as stylex from '@stylexjs/stylex'
import { lazy, Suspense, useRef, useState, type ReactNode } from 'react'

import { Col } from '@/layouts/Box'
import { breakpoints } from '@/layouts/tokens/breakpoints.stylex'
import { colors } from '@/layouts/tokens/colors.stylex'
import { spaces } from '@/layouts/tokens/spaces.stylex'
import { globalMessages } from '@/messages'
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
	tint: (background: string) => ({
		[colors.background]: background,
	}),
})

const palettes = [
	{
		name: globalMessages.originalPalette,
		colors: originalColors,
		style: null,
	},
	{
		name: globalMessages.classicPalette(148),
		colors: ['#d6b43e', '#fcb315', '#0093a5'],
		style: styles.classic148,
	},
	{
		name: globalMessages.classicPalette(167),
		colors: ['#c2ae93', '#a7d4e4', '#064f6e'],
		style: styles.classic167,
	},
	{
		name: globalMessages.classicPalette(188),
		colors: ['#788860', '#97acc8', '#96d1aa'],
		style: styles.classic188,
	},
	{
		name: globalMessages.classicPalette(208),
		colors: ['#f5ecc2', '#099197', '#007190'],
		style: styles.classic208,
	},
] as const

export type Palette = (typeof palettes)[number]

const StylingPaletteControls = import.meta.env.DEV
	? lazy(() =>
			import('./StylingPaletteControls.dev').then((module) => ({
				default: module.StylingPaletteControls,
			})),
		)
	: null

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

export function StylingPalette({
	header,
	children,
}: {
	header: ReactNode
	children: ReactNode
}) {
	const [selected, setSelected] = useState<Palette>(palettes[4])
	const [level, setLevel] = useState(8)
	const frameRef = useRef<HTMLDivElement>(null)
	return (
		<Col
			ref={frameRef}
			style={[
				styles.frame,
				selected.style &&
					styles.tint(contentBackground(selected.colors, level)),
			]}
			w='full'
			grow={1}
			align='center'
		>
			{header}
			<Col
				style={[styles.panel, selected.style]}
				w='full'
				grow={1}
				pb={6}
				gap={7}
				align='center'
				justify='start'
			>
				{children}
				{StylingPaletteControls && (
					<Suspense>
						<StylingPaletteControls
							container={frameRef}
							palettes={palettes}
							selected={selected}
							onSelect={setSelected}
							level={level}
							onLevel={setLevel}
						/>
					</Suspense>
				)}
			</Col>
		</Col>
	)
}
