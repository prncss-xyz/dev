'use client'

import { Popover } from '@base-ui/react/popover'
import * as stylex from '@stylexjs/stylex'
import { useId, useState } from 'react'
import { FaPalette } from 'react-icons/fa6'
import { branch } from 'virtual:git-branch'

import { Col, Row } from '@/layouts/Box'
import { borderRadii } from '@/layouts/tokens/borderRadii.stylex'
import { colors } from '@/layouts/tokens/colors.stylex'
import { devSizes } from '@/layouts/tokens/devSizes.stylex'
import { spaces } from '@/layouts/tokens/spaces.stylex'
import { zIndices } from '@/layouts/tokens/zIndices.stylex'
import { buildGoogleFontsCss2Url } from '@/utils/fontConstants'

import { controlStyles } from './controlParts.dev'
import type { ControlsProps } from './controlsProps.dev'
import { fonts } from './fonts.dev'
import { FontSelect } from './FontSelect.dev'
import { PaletteSelect } from './PaletteSelect.dev'
import { stylingMessages } from './stylingMessages.dev'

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
})

const positionerProps = {
	side: 'top',
	align: 'end',
	sideOffset: 8,
	positionMethod: 'fixed',
} as const

const rangeProps = { type: 'range', min: 1, max: 10, step: 1 } as const

function fontHref({ name, weights, italics }: (typeof fonts)[number]) {
	return buildGoogleFontsCss2Url(encodeURIComponent(name), weights, italics)
}

function FontLinks() {
	return fonts
		.filter((font) => font.name !== 'Nunito')
		.map((font) => (
			<link key={font.name} rel='stylesheet' href={fontHref(font)} />
		))
}

function BranchLabel() {
	return (
		<Row gap='4' align='center'>
			<FaPalette aria-hidden />
			<span {...stylex.props(styles.branch)}>{branch}</span>
		</Row>
	)
}

function ControlsTrigger() {
	const name = stylingMessages.styling(branch)
	return (
		<Popover.Trigger
			aria-label={name}
			title={name}
			{...stylex.props(styles.trigger)}
		>
			<BranchLabel />
		</Popover.Trigger>
	)
}

function fontBindings(props: ControlsProps) {
	return {
		base: [stylingMessages.baseFont, props.baseFont, props.onBaseFont],
		heading: [
			stylingMessages.headingFont,
			props.headingFont,
			props.onHeadingFont,
		],
	} as const
}

type FontFieldProps = ControlsProps & { kind: 'base' | 'heading' }

function FontField({ kind, ...props }: FontFieldProps) {
	const [label, value, onChange] = fontBindings(props)[kind]
	return (
		<FontSelect
			label={label}
			value={value}
			onChange={onChange}
			container={props.container}
		/>
	)
}

function IntensityLabel({ id, level }: { id: string; level: number }) {
	return (
		<Row justify='between'>
			<label htmlFor={id}>{stylingMessages.hueIntensity}</label>
			<output htmlFor={id}>{level}</output>
		</Row>
	)
}

type LevelInputProps = Pick<ControlsProps, 'level' | 'selected' | 'onLevel'> & {
	id: string
}

function LevelInput(props: LevelInputProps) {
	return (
		<input
			id={props.id}
			{...rangeProps}
			value={props.level}
			disabled={!props.selected.style}
			onChange={(event) => props.onLevel(event.currentTarget.valueAsNumber)}
		/>
	)
}

function IntensitySlider(props: ControlsProps) {
	const id = useId()
	return (
		<Col gap='3'>
			<IntensityLabel id={id} level={props.level} />
			<LevelInput {...props} id={id} />
		</Col>
	)
}

function ControlButton(props: { onClick: () => void; children: string }) {
	return (
		<button
			type='button'
			{...stylex.props(controlStyles.selectTrigger)}
			onClick={props.onClick}
		>
			{props.children}
		</button>
	)
}

function exportData(props: ControlsProps) {
	const { selected, level, baseFont, headingFont } = props
	const palette = { classic: selected.classic, colors: selected.colors }
	return { palette, hueIntensity: level, baseFont, headingFont }
}

function copySettings(props: ControlsProps, setStatus: (s: string) => void) {
	void navigator.clipboard
		.writeText(JSON.stringify(exportData(props), null, 2))
		.then(
			() => setStatus(stylingMessages.exportSuccess),
			() => setStatus(stylingMessages.exportFailure),
		)
}

type ActionRowProps = { onReset: () => void; onExport: () => void }

function ActionRow({ onReset, onExport }: ActionRowProps) {
	return (
		<Row gap='3'>
			<ControlButton onClick={onReset}>{stylingMessages.reset}</ControlButton>
			<ControlButton onClick={onExport}>{stylingMessages.export}</ControlButton>
		</Row>
	)
}

function Actions(props: ControlsProps) {
	const [exportStatus, setExportStatus] = useState('')
	function onExport() {
		copySettings(props, setExportStatus)
	}
	return (
		<>
			<ActionRow onReset={props.onReset} onExport={onExport} />
			{exportStatus && <output>{exportStatus}</output>}
		</>
	)
}

function ControlsBody(props: ControlsProps) {
	return (
		<Col gap='3'>
			<FontField {...props} kind='base' />
			<FontField {...props} kind='heading' />
			<PaletteSelect {...props} />
			<IntensitySlider {...props} />
			<Actions {...props} />
		</Col>
	)
}

function ControlsPopup(props: ControlsProps) {
	return (
		<Popover.Positioner
			{...positionerProps}
			{...stylex.props(controlStyles.positioner)}
		>
			<Popover.Popup {...stylex.props(controlStyles.popup)}>
				<ControlsBody {...props} />
			</Popover.Popup>
		</Popover.Positioner>
	)
}

/**
 * Development-only popover choosing the site palette and its hue intensity.
 * Loaded lazily so production builds neither bundle nor style it.
 */
export function StylingPaletteControls(props: ControlsProps) {
	return (
		<Popover.Root>
			<FontLinks />
			<ControlsTrigger />
			<Popover.Portal container={props.container}>
				<ControlsPopup {...props} />
			</Popover.Portal>
		</Popover.Root>
	)
}
