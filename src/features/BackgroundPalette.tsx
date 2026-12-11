'use client'

import * as stylex from '@stylexjs/stylex'
import { useState, type ReactNode } from 'react'

import { Col, Row } from '@/layouts/Box'
import { borderRadii } from '@/layouts/tokens/borderRadii.stylex'
import { breakpoints } from '@/layouts/tokens/breakpoints.stylex'
import { colors } from '@/layouts/tokens/colors.stylex'
import { spaces } from '@/layouts/tokens/spaces.stylex'

const styles = stylex.create({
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
	option: {
		backgroundColor: {
			default: 'transparent',
			':hover': colors.accentBg,
		},
		color: colors.text,
		borderColor: {
			default: null,
			':is([aria-pressed="true"])': colors.text,
		},
		borderRadius: borderRadii[1],
		padding: spaces[4],
		cursor: 'pointer',
		textAlign: 'left',
	},
	swatch: (color: string) => ({
		backgroundColor: color,
		width: '20px',
		height: '20px',
	}),
})

const palettes = [
	{ name: 'Original', colors: ['#303030', '#686868', '#484848'], style: null },
	{
		name: 'Classic #148',
		colors: ['#d6b43e', '#fcb315', '#0093a5'],
		style: styles.classic148,
	},
	{
		name: 'Classic #167',
		colors: ['#c2ae93', '#a7d4e4', '#064f6e'],
		style: styles.classic167,
	},
	{
		name: 'Classic #188',
		colors: ['#788860', '#97acc8', '#96d1aa'],
		style: styles.classic188,
	},
	{
		name: 'Classic #208',
		colors: ['#f5ecc2', '#099197', '#007190'],
		style: styles.classic208,
	},
] as const

export function BackgroundPalette({ children }: { children: ReactNode }) {
	const [selected, setSelected] = useState<(typeof palettes)[number]>(
		palettes[0],
	)
	return (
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
			<button
				type='button'
				popoverTarget='background-palettes'
				{...stylex.props(styles.trigger)}
			>
				Background colors
			</button>
			<div
				id='background-palettes'
				popover='auto'
				{...stylex.props(styles.popover)}
			>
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
										<span key={color} {...stylex.props(styles.swatch(color))} />
									))}
								</Row>
								{palette.name}
							</Row>
						</button>
					))}
				</Col>
			</div>
		</Col>
	)
}
