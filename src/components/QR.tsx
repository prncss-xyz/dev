import * as stylex from '@stylexjs/stylex'
import qr from 'qrcode'
import { type ComponentProps } from 'react'

import { Box, Col } from '@/layouts/Box'
import { basePath, baseUrl } from '@/meta'

const styles = stylex.create({
	qr: {
		objectFit: 'cover',
	},
})

type QRCodeProps = Omit<ComponentProps<'img'>, 'src'> & { href: string }

async function QRCode({ alt, href, ...props }: QRCodeProps) {
	const url = new URL(href.replace(/^\//, basePath), baseUrl).href
	const svgString = await qr.toString(url, { type: 'svg' })
	return (
		<img
			{...props}
			alt={alt}
			src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgString)}`}
		/>
	)
}

export function QRView({ href, name }: { href: string; name: string }) {
	const link = href.replace(/^\//, basePath)
	return (
		<Col align='center' gap='5'>
			<QRCode alt={name} href={href} {...stylex.props(styles.qr)} />
			<Box fontSize='4' fontWeight='bold' as='a' href={link}>
				{name}
			</Box>
		</Col>
	)
}
