'use client'

import { createJsonPre } from '@prncss-xyz/react-utils'

import { Box, type BoxProps } from '../Box'
import { shikiThemes } from './shiki'

export const JsonPre = createJsonPre(shikiThemes)

export function Json({
	u,
	...rest
}: { u: unknown } & Omit<BoxProps<'div'>, 'children'>) {
	return (
		<Box monospace fontSize={2} p={4} {...rest}>
			<JsonPre u={u} />
		</Box>
	)
}
