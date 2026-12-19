import { FaBluesky, FaGithub, FaLinkedin, FaRss } from 'react-icons/fa6'

import { IconLink } from '@/components/IconLink'
import { Row } from '@/layouts/Box'
import { links } from '@/links'
import { globalMessages } from '@/messages'
import { basePath } from '@/meta'

const mediaIcons = {
	LinkedIn: FaLinkedin,
	GitHub: FaGithub,
	BlueSky: FaBluesky,
} as const

function MediaLinks() {
	return links.map((link) => (
		<IconLink
			key={link.type}
			title={link.type}
			Icon={mediaIcons[link.type]}
			href={link.payload}
		/>
	))
}

function RssLink() {
	return (
		<IconLink
			href={basePath + 'rss.xml'}
			title={globalMessages.rssFeed}
			Icon={FaRss}
			type='application/rss+xml'
		/>
	)
}

export function LinkIcons() {
	return (
		<Row gap='4'>
			<MediaLinks />
			<RssLink />
		</Row>
	)
}
