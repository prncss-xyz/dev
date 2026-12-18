'use client'

import * as stylex from '@stylexjs/stylex'
import { lazy, Suspense, useRef, useState, type ReactNode } from 'react'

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
	const [selected, setSelected] = useState<Palette>(defaultPalette)
	const [level, setLevel] = useState(defaultLevel)
	const [baseFont, setBaseFont] = useState(defaultFont)
	const [headingFont, setHeadingFont] = useState(defaultFont)
	const frameRef = useRef<HTMLDivElement>(null)
	return (
		<Col
			ref={frameRef}
			fontFamily='base'
			style={[
				styles.frame,
				(baseFont !== defaultFont || headingFont !== defaultFont) &&
					styles.fonts(
						`"${baseFont}", sans-serif`,
						`"${headingFont}", sans-serif`,
					),
				selected.style &&
					styles.tint(contentBackground(selected.colors, level)),
			]}
			w='full'
			grow='1'
			align='center'
		>
			{header}
			<Col
				style={[styles.panel, selected.style]}
				w='full'
				grow='1'
				pb='6'
				gap='7'
				align='center'
				justify='start'
			>
				{children}
				{StylingPaletteControls && (
					<Suspense>
						<StylingPaletteControls
							container={frameRef}
							baseFont={baseFont}
							headingFont={headingFont}
							onBaseFont={(font) => {
								setHeadingFont((heading) =>
									heading === baseFont ? font : heading,
								)
								setBaseFont(font)
							}}
							onHeadingFont={setHeadingFont}
							onReset={() => {
								setSelected(defaultPalette)
								setLevel(defaultLevel)
								setBaseFont(defaultFont)
								setHeadingFont(defaultFont)
							}}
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
