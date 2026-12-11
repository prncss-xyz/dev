import {
	configSingle,
	createMessageCtx,
	intl,
	plural,
} from '@prncss-xyz/react-utils'

export const createMessages = configSingle('en')

const getCtx = createMessageCtx({
	plural: plural(),
	number: intl('NumberFormat', {}, 'format'),
})

export const globalMessages = createMessages(getCtx, {
	backToBlog: 'Back to blog',
	comingSoon: 'Coming soon.',
})
