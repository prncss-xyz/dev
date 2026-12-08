'use client'

import { Box, type BoxProps } from '../Box'
import { createJsonPre } from '../MD/JsonPre'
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
