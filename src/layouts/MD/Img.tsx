import * as stylex from '@stylexjs/stylex'
import { type ComponentProps } from 'react'

import { Img as BaseImg } from '../images/Img'

const styles = stylex.create({
	base: {
		maxHeight: '50vh',
	},
})

export function Img({ style, ...rest }: ComponentProps<typeof BaseImg>) {
	return <BaseImg {...rest} style={[styles.base, style]} />
}
