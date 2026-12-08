import * as stylex from '@stylexjs/stylex'

import { basePath } from '@/meta'

import { Box, type BoxProps } from '../../Box'
import { createResponsiveImage } from './createResponsiveImage'
import { ImageWithPlaceHolder } from './ImageWithPlaceHolder'

const getResponsiveImage = createResponsiveImage({
	output: {
		dir:
			process.env.NODE_ENV === 'development'
				? './public/gen/'
				: './dist/public/gen/',
		publicPrefix: `${basePath}gen/`,
	},
})

const styles = stylex.create({
	container: {
		display: 'inline-grid',
		flexGrow: 0,
		placeItems: 'center',
		width: '100%',
	},
	image: {
		display: 'block',
		height: 'auto',
		maxHeight: 'inherit',
		maxWidth: '100%',
		objectFit: 'contain',
		width: 'auto',
	},
})

/**
 * Size constraints (`style`, `maxH`, `maxW`, ...) apply to the container and
 * propagate to the image, whether it is responsive or a fallback.
 */
export async function Img({
	alt,
	src,
	style,
	...rest
}: BoxProps<'span'> & { alt?: string; src?: string }) {
	if (!src) return null
	const image = src.startsWith('data:')
		? null
		: await getResponsiveImage(src, alt).catch(() => null)
	if (image)
		return (
			<ImageWithPlaceHolder
				image={image}
				imgStyle={styles.image}
				{...rest}
				style={[styles.container, style]}
			/>
		)
	return (
		<Box as='span' {...rest} style={[styles.container, style]}>
			<img alt={alt} src={src} {...stylex.props(styles.image)} />
		</Box>
	)
}
