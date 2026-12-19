'use client'

import { Select } from '@base-ui/react/select'
import * as stylex from '@stylexjs/stylex'

import {
	ignoreNull,
	SelectField,
	SelectOption,
	SelectPopup,
} from './controlParts.dev'
import type { Container } from './controlsProps.dev'
import { fonts } from './fonts.dev'

const styles = stylex.create({
	fontPreview: (family: string) => ({ fontFamily: `"${family}", sans-serif` }),
})

const fontItems = fonts.map((font) => ({ value: font.name, label: font.name }))

type FontSelectProps = {
	label: string
	value: string
	onChange: (value: string) => void
	container: Container
}

function FontTrigger({ label, value }: { label: string; value: string }) {
	return (
		<SelectField label={label}>
			<Select.Value {...stylex.props(styles.fontPreview(value))} />{' '}
			<Select.Icon>▾</Select.Icon>
		</SelectField>
	)
}

function FontOption({ name }: { name: string }) {
	return (
		<SelectOption value={name}>
			<Select.ItemText {...stylex.props(styles.fontPreview(name))}>
				{name}
			</Select.ItemText>
		</SelectOption>
	)
}

function FontList({ container }: { container: Container }) {
	return (
		<SelectPopup container={container}>
			{fonts.map((font) => (
				<FontOption key={font.name} name={font.name} />
			))}
		</SelectPopup>
	)
}

export function FontSelect(props: FontSelectProps) {
	return (
		<Select.Root
			value={props.value}
			onValueChange={ignoreNull(props.onChange)}
			items={fontItems}
		>
			<FontTrigger label={props.label} value={props.value} />
			<FontList container={props.container} />
		</Select.Root>
	)
}
