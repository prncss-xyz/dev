'use client'

import { Popover } from '@base-ui/react/popover'
import { Select } from '@base-ui/react/select'
import * as stylex from '@stylexjs/stylex'
import { useId, useState, type RefObject } from 'react'
import { FaPalette } from 'react-icons/fa6'
import { branch } from 'virtual:git-branch'

import { Col, Row } from '@/layouts/Box'
import { borderRadii } from '@/layouts/tokens/borderRadii.stylex'
import { colors } from '@/layouts/tokens/colors.stylex'
import { devSizes } from '@/layouts/tokens/devSizes.stylex'
import { sizes } from '@/layouts/tokens/sizes.stylex'
import { spaces } from '@/layouts/tokens/spaces.stylex'
import { zIndices } from '@/layouts/tokens/zIndices.stylex'
import { buildGoogleFontsCss2Url } from '@/utils/fontConstants'

import { fonts } from './fonts.dev'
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
		maxHeight: devSizes.popupHeight,
		overflowY: 'auto',
		borderRadius: borderRadii[1],
		backgroundColor: colors.background,
		color: colors.text,
		padding: spaces[5],
	},
	option: {
		backgroundColor: {
			default: colors.background,
			':is([data-highlighted])': colors.accentBg,
		},
		color: colors.text,
		padding: spaces[4],
		cursor: 'pointer',
	},
	swatch: (color: string) => ({
		backgroundColor: color,
		width: sizes.swatch,
		height: sizes.swatch,
	}),
	fontPreview: (family: string) => ({ fontFamily: `"${family}", sans-serif` }),
	selectTrigger: {
		backgroundColor: colors.background,
		color: colors.text,
		borderRadius: borderRadii[1],
		padding: spaces[4],
		cursor: 'pointer',
	},
})

/**
 * Development-only popover choosing the site palette and its hue intensity.
 * Loaded lazily so production builds neither bundle nor style it.
 */
export function StylingPaletteControls({
	container,
	baseFont,
	headingFont,
	onBaseFont,
	onHeadingFont,
	onReset,
	palettes,
	selected,
	onSelect,
	level,
	onLevel,
}: {
	container: RefObject<HTMLElement | null>
	baseFont: string
	headingFont: string
	onBaseFont: (font: string) => void
	onHeadingFont: (font: string) => void
	onReset: () => void
	palettes: readonly Palette[]
	selected: Palette
	onSelect: (palette: Palette) => void
	level: number
	onLevel: (level: number) => void
}) {
	const [exportStatus, setExportStatus] = useState('')
	const intensityId = useId()
	const triggerName = stylingMessages.styling(branch)
	return (
		<Popover.Root>
			{fonts
				.filter((font) => font.name !== 'Nunito')
				.map((font) => (
					<link
						key={font.name}
						rel='stylesheet'
						href={buildGoogleFontsCss2Url(
							encodeURIComponent(font.name),
							font.weights,
							font.italics,
						)}
					/>
				))}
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
							{(
								[
									[stylingMessages.baseFont, baseFont, onBaseFont],
									[stylingMessages.headingFont, headingFont, onHeadingFont],
								] as const
							).map(([label, value, onChange]) => (
								<FontSelect
									key={label}
									label={label}
									value={value}
									onChange={onChange}
									container={container}
								/>
							))}
							<Select.Root<Palette>
								value={selected}
								onValueChange={(palette) => {
									if (palette !== null) onSelect(palette)
								}}
								itemToStringLabel={(palette) =>
									palette.classic === null
										? stylingMessages.originalPalette
										: stylingMessages.classicPalette(palette.classic)
								}
							>
								<Col gap='3'>
									<Select.Label>{stylingMessages.palette}</Select.Label>
									<Select.Trigger {...stylex.props(styles.selectTrigger)}>
										<Row gap='4' align='center'>
											<Row aria-hidden='true'>
												{selected.colors.map((color) => (
													<span
														key={color}
														{...stylex.props(styles.swatch(color))}
													/>
												))}
											</Row>
											<Select.Value /> <Select.Icon>▾</Select.Icon>
										</Row>
									</Select.Trigger>
								</Col>
								<Select.Portal container={container}>
									<Select.Positioner {...stylex.props(styles.positioner)}>
										<Select.Popup {...stylex.props(styles.popup)}>
											<Select.List>
												{palettes.map((palette) => (
													<Select.Item
														key={palette.classic ?? 'original'}
														value={palette}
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
															<Select.ItemText>
																{palette.classic === null
																	? stylingMessages.originalPalette
																	: stylingMessages.classicPalette(
																			palette.classic,
																		)}
															</Select.ItemText>
														</Row>
													</Select.Item>
												))}
											</Select.List>
										</Select.Popup>
									</Select.Positioner>
								</Select.Portal>
							</Select.Root>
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
							<Row gap='3'>
								<button
									type='button'
									{...stylex.props(styles.selectTrigger)}
									onClick={onReset}
								>
									{stylingMessages.reset}
								</button>
								<button
									type='button'
									{...stylex.props(styles.selectTrigger)}
									onClick={() => {
										void navigator.clipboard
											.writeText(
												JSON.stringify(
													{
														palette: {
															classic: selected.classic,
															colors: selected.colors,
														},
														hueIntensity: level,
														baseFont,
														headingFont,
													},
													null,
													2,
												),
											)
											.then(
												() => setExportStatus(stylingMessages.exportSuccess),
												() => setExportStatus(stylingMessages.exportFailure),
											)
									}}
								>
									{stylingMessages.export}
								</button>
							</Row>
							{exportStatus && <output>{exportStatus}</output>}
						</Col>
					</Popover.Popup>
				</Popover.Positioner>
			</Popover.Portal>
		</Popover.Root>
	)
}

function FontSelect({
	label,
	value,
	onChange,
	container,
}: {
	label: string
	value: string
	onChange: (value: string) => void
	container: RefObject<HTMLElement | null>
}) {
	return (
		<Select.Root
			value={value}
			onValueChange={(next) => {
				if (next !== null) onChange(next)
			}}
			items={fonts.map((font) => ({ value: font.name, label: font.name }))}
		>
			<Col gap='3'>
				<Select.Label>{label}</Select.Label>
				<Select.Trigger {...stylex.props(styles.selectTrigger)}>
					<Select.Value {...stylex.props(styles.fontPreview(value))} />{' '}
					<Select.Icon>▾</Select.Icon>
				</Select.Trigger>
			</Col>
			<Select.Portal container={container}>
				<Select.Positioner {...stylex.props(styles.positioner)}>
					<Select.Popup {...stylex.props(styles.popup)}>
						<Select.List>
							{fonts.map((font) => (
								<Select.Item
									key={font.name}
									value={font.name}
									{...stylex.props(styles.option)}
								>
									<Select.ItemText
										{...stylex.props(styles.fontPreview(font.name))}
									>
										{font.name}
									</Select.ItemText>
								</Select.Item>
							))}
						</Select.List>
					</Select.Popup>
				</Select.Positioner>
			</Select.Portal>
		</Select.Root>
	)
}
