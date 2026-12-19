import * as stylex from '@stylexjs/stylex'
import { type ComponentProps } from 'react'

import { NavLink } from '@/components/NavLink'

import { fontSizes } from '../tokens/fontSizes.stylex'
import { fontWeights } from '../tokens/fontWeights.stylex'
import { type ReElemProps } from './types'

const styles = stylex.create({
	base: {
		fontSize: fontSizes[2],
		fontWeight: fontWeights.bold,
	},
})

function isInternal(href: string | undefined): href is string {
	return !!href && (href.startsWith('/') || href.startsWith('.'))
}

function ExternalLink({ children, ...props }: ComponentProps<'a'>) {
	return (
		<a target='_blank' rel='noreferrer' {...props}>
			{children}
		</a>
	)
}

export function A({ children, href, style, ...rest }: ReElemProps<'a'>) {
	const props = { ...rest, children, ...stylex.props([styles.base, style]) }
	if (isInternal(href)) return <NavLink to={href} {...props} />
	return <ExternalLink href={href} {...props} />
}
