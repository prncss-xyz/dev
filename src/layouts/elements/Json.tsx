import { Box, type BoxProps } from '../Box'
import { JsonPre } from './JsonPre'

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
