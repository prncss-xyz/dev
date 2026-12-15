import { settings } from 'content-collections'

import { QRView } from '@/components/QR'
import { Col } from '@/layouts/Box'
import { globalMessages } from '@/messages'

const { title } = settings

export default async function QRPage() {
	return (
		<Col p='5'>
			<title>{globalMessages.qrTitle(title)}</title>
			<QRView href='/' name={title} />
		</Col>
	)
}

export async function getConfig() {
	return {
		render: 'static',
	} as const
}
