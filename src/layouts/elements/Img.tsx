import { createImage, type ImageProps } from '@prncss-xyz/react-utils/images'

import { basePath } from '@/meta'

const ResponsiveImg = createImage({
	output: {
		dir:
			process.env.NODE_ENV === 'development'
				? './public/gen/'
				: './dist/public/gen/',
		publicPrefix: `${basePath}gen/`,
	},
})

/**
 * `createImage` imports its CSS indirectly and is not a component export, so
 * the RSC CSS transform cannot link it: load it explicitly.
 */
export function Img(props: ImageProps) {
	return (
		<>
			{import.meta.viteRsc.loadCss()}
			<ResponsiveImg {...props} />
		</>
	)
}
