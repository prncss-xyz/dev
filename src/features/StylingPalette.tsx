'use client'

import * as stylex from '@stylexjs/stylex'
import { useId, useState, type ReactNode } from 'react'
import { FaPalette } from 'react-icons/fa6'

import { Col, Row } from '@/layouts/Box'
import { borderRadii } from '@/layouts/tokens/borderRadii.stylex'
import { breakpoints } from '@/layouts/tokens/breakpoints.stylex'
import { colors } from '@/layouts/tokens/colors.stylex'
import { spaces } from '@/layouts/tokens/spaces.stylex'
import { globalMessages } from '@/messages'
import { tint } from '@/utils/tint'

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
		backgroundColor: '#303030',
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
	trigger: {
		position: 'fixed',
		bottom: spaces[5],
		right: spaces[5],
		zIndex: 20,
		borderRadius: borderRadii[1],
		backgroundColor: colors.background,
		color: colors.text,
		padding: spaces[4],
		cursor: 'pointer',
	},
	popover: {
		position: 'fixed',
		inset: 'auto',
		bottom: '60px',
		right: spaces[5],
		margin: 0,
		borderRadius: borderRadii[1],
		backgroundColor: colors.background,
		color: colors.text,
		padding: spaces[5],
	},
	fieldset: {
		borderStyle: 'none',
		padding: 0,
		minWidth: 0,
	},
	legend: {
		padding: 0,
		paddingBottom: spaces[3],
	},
	option: {
		backgroundColor: {
			default: 'transparent',
			':hover': colors.accentBg,
		},
		color: colors.text,
		outlineColor: colors.text,
		outlineStyle: {
			default: null,
			':is([aria-pressed="true"])': 'solid',
		},
		outlineWidth: '2px',
		borderRadius: borderRadii[1],
		padding: spaces[4],
		cursor: 'pointer',
		textAlign: 'left',
	},
	tint: (background: string) => ({
		[colors.background]: background,
	}),
	swatch: (color: string) => ({
		backgroundColor: color,
		width: '20px',
		height: '20px',
	}),
})

const palettes = [
	{
		name: globalMessages.originalPalette,
		colors: ['#303030', '#686868', '#484848'],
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
	const [selected, setSelected] = useState<(typeof palettes)[number]>(
		palettes[4],
	)
	const [level, setLevel] = useState(8)
	const intensityId = useId()
	return (
		<Col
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
				{import.meta.env.DEV && (
					<>
						<button
							type='button'
							popoverTarget='styling-palette'
							aria-label={globalMessages.styling}
							title={globalMessages.styling}
							{...stylex.props(styles.trigger)}
						>
							<FaPalette aria-hidden />
						</button>
						<div
							id='styling-palette'
							popover='auto'
							{...stylex.props(styles.popover)}
						>
							<Col gap={3}>
								<fieldset {...stylex.props(styles.fieldset)}>
									<legend {...stylex.props(styles.legend)}>
										{globalMessages.palette}
									</legend>
									<Col gap={3}>
										{palettes.map((palette) => (
											<button
												key={palette.name}
												type='button'
												aria-pressed={selected === palette}
												onClick={() => setSelected(palette)}
												{...stylex.props(styles.option)}
											>
												<Row gap={4} align='center'>
													<Row aria-hidden='true'>
														{palette.colors.map((color) => (
															<span
																key={color}
																{...stylex.props(styles.swatch(color))}
															/>
														))}
													</Row>
													{palette.name}
												</Row>
											</button>
										))}
									</Col>
								</fieldset>
								<Col gap={3}>
									<Row justify='between'>
										<label htmlFor={intensityId}>
											{globalMessages.hueIntensity}
										</label>
										<output htmlFor={intensityId}>{level}</output>
									</Row>
									<input
										id={intensityId}
										type='range'
										min={1}
										max={10}
										step={1}
										value={level}
										disabled={!selected.style}
										onChange={(event) =>
											setLevel(event.currentTarget.valueAsNumber)
										}
									/>
								</Col>
							</Col>
						</div>
					</>
				)}
			</Col>
		</Col>
	)
}
