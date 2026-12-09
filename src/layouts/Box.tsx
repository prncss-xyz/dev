import { Box, type BoxProps } from './Box.gen'

export { Box, type BoxProps }

export function Row<E extends React.ElementType = 'div'>(props: BoxProps<E>) {
	return <Box flex='row' {...props} />
}

export function Col<E extends React.ElementType = 'div'>({
	...rest
}: BoxProps<E>) {
	return <Box flex='col' {...rest} />
}
