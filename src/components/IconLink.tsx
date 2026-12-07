import type { IconType } from 'react-icons'

import { Row } from '@/layouts/Box'

export function IconLink({
	href,
	title,
	Icon,
	type,
}: {
	href: string
	title: string
	Icon: IconType
	type?: string
}) {
	return (
		<Row
			as='a'
			href={href}
			target='_blank'
			rel='noreferrer'
			title={title}
			aria-label={title}
			type={type}
			align='baseline'
			justify='center'
			color='text'
		>
			<Icon aria-hidden='true' focusable='false' size={24} />
		</Row>
	)
}
