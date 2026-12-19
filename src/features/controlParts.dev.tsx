'use client'

import { Select } from '@base-ui/react/select'
import * as stylex from '@stylexjs/stylex'
import type { ReactNode } from 'react'

import { Col } from '@/layouts/Box'
import { borderRadii } from '@/layouts/tokens/borderRadii.stylex'
import { colors } from '@/layouts/tokens/colors.stylex'
import { devSizes } from '@/layouts/tokens/devSizes.stylex'
import { spaces } from '@/layouts/tokens/spaces.stylex'
import { zIndices } from '@/layouts/tokens/zIndices.stylex'

import type { Container } from './controlsProps.dev'

export const controlStyles = stylex.create({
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
	selectTrigger: {
		backgroundColor: colors.background,
		color: colors.text,
		borderRadius: borderRadii[1],
		padding: spaces[4],
		cursor: 'pointer',
	},
})

export function ignoreNull<T>(onChange: (value: T) => void) {
	return (value: T | null) => {
		if (value !== null) onChange(value)
	}
}

type FieldProps = { label: string; children: ReactNode }

export function SelectField({ label, children }: FieldProps) {
	return (
		<Col gap='3'>
			<Select.Label>{label}</Select.Label>
			<Select.Trigger {...stylex.props(controlStyles.selectTrigger)}>
				{children}
			</Select.Trigger>
		</Col>
	)
}

type PopupProps = { container: Container; children: ReactNode }

export function SelectPopup({ container, children }: PopupProps) {
	return (
		<Select.Portal container={container}>
			<Select.Positioner {...stylex.props(controlStyles.positioner)}>
				<Select.Popup {...stylex.props(controlStyles.popup)}>
					<Select.List>{children}</Select.List>
				</Select.Popup>
			</Select.Positioner>
		</Select.Portal>
	)
}

export function SelectOption(props: Select.Item.Props) {
	return <Select.Item {...props} {...stylex.props(controlStyles.option)} />
}
