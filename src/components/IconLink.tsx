import type { IconType } from 'react-icons'

import { Row } from '@/layouts/Box'

type IconLinkProps = {
	href: string
	title: string
	Icon: IconType
	type?: string
}

const linkProps = {
	target: '_blank',
	rel: 'noreferrer',
	align: 'baseline',
	justify: 'center',
	color: 'text',
} as const

export function IconLink({ href, title, Icon, type }: IconLinkProps) {
	const props = { ...linkProps, href, title, 'aria-label': title, type }
	return (
		<Row as='a' {...props}>
			<Icon aria-hidden='true' focusable='false' size={24} />
		</Row>
	)
}
