'use client'

import { Select } from '@base-ui/react/select'
import * as stylex from '@stylexjs/stylex'

import { Row } from '@/layouts/Box'
import { devSizes } from '@/layouts/tokens/devSizes.stylex'

import {
	ignoreNull,
	SelectField,
	SelectOption,
	SelectPopup,
} from './controlParts.dev'
import type { ControlsProps } from './controlsProps.dev'
import { stylingMessages } from './stylingMessages.dev'
import type { Palette } from './StylingPalette'

const styles = stylex.create({
	swatch: (color: string) => ({
		backgroundColor: color,
		width: devSizes.swatch,
		height: devSizes.swatch,
	}),
})

function paletteLabel(palette: Palette) {
	return palette.classic === null
		? stylingMessages.originalPalette
		: stylingMessages.classicPalette(palette.classic)
}

function Swatches({ colors }: { colors: readonly string[] }) {
	return (
		<Row aria-hidden='true'>
			{colors.map((color) => (
				<span key={color} {...stylex.props(styles.swatch(color))} />
			))}
		</Row>
	)
}

function PaletteTrigger({ selected }: { selected: Palette }) {
	return (
		<SelectField label={stylingMessages.palette}>
			<Row gap='4' align='center'>
				<Swatches colors={selected.colors} />
				<Select.Value /> <Select.Icon>▾</Select.Icon>
			</Row>
		</SelectField>
	)
}

function PaletteOption({ palette }: { palette: Palette }) {
	return (
		<SelectOption value={palette}>
			<Row gap='4' align='center'>
				<Swatches colors={palette.colors} />
				<Select.ItemText>{paletteLabel(palette)}</Select.ItemText>
			</Row>
		</SelectOption>
	)
}

type PaletteListProps = Pick<ControlsProps, 'palettes' | 'container'>

function PaletteList({ palettes, container }: PaletteListProps) {
	return (
		<SelectPopup container={container}>
			{palettes.map((palette) => (
				<PaletteOption key={palette.classic ?? 'original'} palette={palette} />
			))}
		</SelectPopup>
	)
}

export function PaletteSelect(props: ControlsProps) {
	return (
		<Select.Root<Palette>
			value={props.selected}
			onValueChange={ignoreNull(props.onSelect)}
			itemToStringLabel={paletteLabel}
		>
			<PaletteTrigger selected={props.selected} />
			<PaletteList {...props} />
		</Select.Root>
	)
}
