import { allBlogs } from 'content-collections'
import { FaChevronLeft } from 'react-icons/fa6'

import { NavLink } from '@/components/NavLink'
import { PageMeta } from '@/components/PageMeta'
import { Box, Col, Row } from '@/layouts/Box'
import { MD } from '@/layouts/elements/MD'
import { globalMessages } from '@/messages'
import { getOne } from '@/utils/getOne'

const backLinkProps = {
	to: '/blog',
	title: globalMessages.backToBlog,
	'aria-label': globalMessages.backToBlog,
	color: 'muted',
} as const

function BackLink() {
	return (
		<Row>
			<Box as={NavLink} {...backLinkProps}>
				<FaChevronLeft aria-hidden='true' focusable='false' size={16} />
			</Box>
		</Row>
	)
}

export default async function BlogPage({ slug }: { slug: string }) {
	const blog = getOne(allBlogs, (blog) => blog.slug === slug)
	return (
		<Col p='5' grow='1'>
			<PageMeta {...blog} />
			<BackLink />
			<MD>{blog.content}</MD>
		</Col>
	)
}

export async function getConfig() {
	return {
		render: 'static',
		staticPaths: allBlogs.map((blog) => blog._meta.path),
	} as const
}
