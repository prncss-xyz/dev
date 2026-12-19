import { mdToText } from '@prncss-xyz/react-utils/node'
import { allBlogs, settings } from 'content-collections'
import { Feed } from 'feed'

import { mdToHtml } from '@/layouts/elements/MD'
import { basePath, baseUrl } from '@/meta'

const { title, description } = settings

type Post = (typeof allBlogs)[number]

function createFeed() {
	return new Feed({
		title,
		description,
		id: baseUrl,
		link: `${baseUrl}${basePath}`,
		language: 'en',
		copyright: `All rights reserved ${new Date().getFullYear()}`,
		updated: new Date(),
		author: { name: title },
	})
}

function sortedPosts() {
	return allBlogs.toSorted(
		(a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
	)
}

async function renderPost(post: Post) {
	const [content, description] = await Promise.all([
		mdToHtml(post.content),
		mdToText(post.content),
	])
	return { content, description }
}

async function feedItem(post: Post) {
	const url = `${baseUrl}${basePath}blog/${post._meta.path}`
	return {
		...(await renderPost(post)),
		title: post.title,
		id: url,
		link: url,
		date: new Date(post.date),
	}
}

export async function GET() {
	const feed = createFeed()
	for (const post of sortedPosts()) feed.addItem(await feedItem(post))
	return new Response(feed.rss2(), {
		headers: {
			'Content-Type': 'application/rss+xml; charset=utf-8',
		},
	})
}

export async function getConfig() {
	return {
		render: 'static',
	} as const
}
