import {
	configSingle,
	createMessageCtx,
	dumper,
	intl,
	plural,
} from '@prncss-xyz/react-utils'

export const createMessages = configSingle(
	'en',
	import.meta.env.MODE === 'test' ? dumper() : undefined,
)

const getCtx = createMessageCtx({
	plural: plural(),
	number: intl('NumberFormat', {}, 'format'),
})

export const globalMessages = createMessages(getCtx, {
	backToBlog: 'Back to blog',
	comingSoon: 'Coming soon.',
	rssFeed: 'RSS feed',
	qrTitle: (_ctx, title: string) => `QR CODE - ${title}`,
	styling: 'Styling',
	palette: 'Palette',
	originalPalette: 'Original',
	classicPalette: (_ctx, number: number) => `Classic #${number}`,
	hueIntensity: 'Hue intensity',
})
