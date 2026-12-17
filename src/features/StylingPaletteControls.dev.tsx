'use client'

import { Fieldset } from '@base-ui/react/fieldset'
import { Popover } from '@base-ui/react/popover'
import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import * as stylex from '@stylexjs/stylex'
import { useId, type RefObject } from 'react'
import { FaPalette } from 'react-icons/fa6'
import { branch } from 'virtual:git-branch'

import { Col, Row } from '@/layouts/Box'
import { borderRadii } from '@/layouts/tokens/borderRadii.stylex'
import { borderWidth } from '@/layouts/tokens/borderWidth.stylex'
import { colors } from '@/layouts/tokens/colors.stylex'
import { devSizes } from '@/layouts/tokens/devSizes.stylex'
import { sizes } from '@/layouts/tokens/sizes.stylex'
import { spaces } from '@/layouts/tokens/spaces.stylex'
import { zIndices } from '@/layouts/tokens/zIndices.stylex'

import { stylingMessages } from './stylingMessages.dev'
import type { Palette } from './StylingPalette'

const styles = stylex.create({
	trigger: {
		position: 'fixed',
		bottom: spaces[5],
		right: spaces[5],
		zIndex: zIndices.overlay,
		borderRadius: borderRadii.round,
		backgroundColor: colors.background,
		color: colors.text,
		padding: spaces[4],
		cursor: 'pointer',
	},
	branch: {
		maxWidth: devSizes.branchName,
		overflow: 'hidden',
		textOverflow: 'ellipsis',
		whiteSpace: 'nowrap',
	},
	positioner: {
		zIndex: zIndices.overlay,
	},
	popup: {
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
		outlineColor: colors.text,
		outlineStyle: {
			default: null,
			':is([data-checked])': 'solid',
		},
		outlineWidth: borderWidth.medium,
		borderRadius: borderRadii[1],
		padding: spaces[4],
		cursor: 'pointer',
	},
	swatch: (color: string) => ({
		backgroundColor: color,
		width: sizes.swatch,
		height: sizes.swatch,
	}),
})

/**
 * Development-only popover choosing the site palette and its hue intensity.
 * Loaded lazily so production builds neither bundle nor style it.
 */
export function StylingPaletteControls({
	container,
	palettes,
	selected,
	onSelect,
	level,
	onLevel,
}: {
	container: RefObject<HTMLElement | null>
	palettes: readonly Palette[]
	selected: Palette
	onSelect: (palette: Palette) => void
	level: number
	onLevel: (level: number) => void
}) {
	const intensityId = useId()
	const triggerName = stylingMessages.styling(branch)
	return (
		<Popover.Root>
			<Popover.Trigger
				aria-label={triggerName}
				title={triggerName}
				{...stylex.props(styles.trigger)}
			>
				<Row gap='4' align='center'>
					<FaPalette aria-hidden />
					<span {...stylex.props(styles.branch)}>{branch}</span>
				</Row>
			</Popover.Trigger>
			<Popover.Portal container={container}>
				<Popover.Positioner
					side='top'
					align='end'
					sideOffset={8}
					positionMethod='fixed'
					{...stylex.props(styles.positioner)}
				>
					<Popover.Popup {...stylex.props(styles.popup)}>
						<Col gap='3'>
							<Fieldset.Root
								render={
									<RadioGroup value={selected} onValueChange={onSelect} />
								}
							>
								<Col gap='3'>
									<Fieldset.Legend>{stylingMessages.palette}</Fieldset.Legend>
									{palettes.map((palette) => (
										<Radio.Root
											key={palette.classic ?? 'original'}
											value={palette}
											render={<div />}
											{...stylex.props(styles.option)}
										>
											<Row gap='4' align='center'>
												<Row aria-hidden='true'>
													{palette.colors.map((color) => (
														<span
															key={color}
															{...stylex.props(styles.swatch(color))}
														/>
													))}
												</Row>
												{palette.classic === null
													? stylingMessages.originalPalette
													: stylingMessages.classicPalette(palette.classic)}
											</Row>
										</Radio.Root>
									))}
								</Col>
							</Fieldset.Root>
							<Col gap='3'>
								<Row justify='between'>
									<label htmlFor={intensityId}>
										{stylingMessages.hueIntensity}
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
										onLevel(event.currentTarget.valueAsNumber)
									}
								/>
							</Col>
						</Col>
					</Popover.Popup>
				</Popover.Positioner>
			</Popover.Portal>
		</Popover.Root>
	)
}
