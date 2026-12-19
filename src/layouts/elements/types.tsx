import * as stylex from '@stylexjs/stylex'
import { type ComponentProps, type ElementType } from 'react'

export type ReElemProps<T extends ElementType> = Omit<
	ComponentProps<T>,
	'style' | 'classname'
> & {
	style?: stylex.StyleXStyles
}
