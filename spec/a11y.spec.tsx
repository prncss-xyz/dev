import type { Page } from '@playwright/test'
import { buildBasePath } from '@prncss-xyz/react-utils'

import { type AxeResults, expect, test } from '@/fixtures/a11y'

// Path-absolute route prefix under the waku basePath. `buildBasePath`
// already appends a trailing '/', so subroutes are joined without a
// leading slash to avoid double-slashes.
const root = buildBasePath(process.env)

const blockList = ['rss.xml']

type Analyze = () => Promise<AxeResults>

type Crawl = {
	page: Page
	analyzeAxe: Analyze
	colorScheme: string
	origin: string
	rootPath: string
	visited: Set<string>
	queue: string[]
}

function normalizePageUrl(href: string, rootPath: string) {
	const url = new URL(href)
	const pathname =
		url.pathname !== rootPath && url.pathname.endsWith('/')
			? url.pathname.slice(0, -1)
			: url.pathname

	return `${url.origin}${pathname}${url.search}`
}

function isInternalPageUrl(href: string, origin: string, rootPath: string) {
	try {
		const url = new URL(href)
		return (
			(url.protocol === 'http:' || url.protocol === 'https:') &&
			url.origin === origin &&
			url.pathname.startsWith(rootPath)
		)
	} catch {
		return false
	}
}

function contrastIncomplete(incomplete: AxeResults['incomplete']) {
	return incomplete
		.filter((result) => result.id === 'color-contrast')
		.flatMap((result) =>
			result.nodes.map((node) => ({
				target: node.target,
				reason: node.failureSummary,
			})),
		)
}

function expectContrastDetermined(results: AxeResults, context: string) {
	expect
		.soft(
			contrastIncomplete(results.incomplete),
			`Color contrast could not be determined on ${context}`,
		)
		.toEqual([])
}

function expectContrastVerified(results: AxeResults, context: string) {
	expect
		.soft(results.passes, `Color contrast was not verified on ${context}`)
		.toEqual(
			expect.arrayContaining([
				expect.objectContaining({ id: 'color-contrast' }),
			]),
		)
}

function expectAccessible(results: AxeResults, context: string) {
	expectContrastDetermined(results, context)
	expectContrastVerified(results, context)
	expect
		.soft(results.violations, `Accessibility violations found on ${context}`)
		.toEqual([])
}

function claimRoute(crawl: Crawl, url: string) {
	const key = normalizePageUrl(url, crawl.rootPath)
	const pathname = new URL(key).pathname
	const { rootPath } = crawl
	const route = pathname.startsWith(rootPath)
		? pathname.slice(rootPath.length)
		: pathname
	if (blockList.includes(route) || crawl.visited.has(key)) return undefined
	crawl.visited.add(key)
	return pathname
}

function discoverLinks(page: Page) {
	return page.evaluate(() =>
		Array.from(
			document.querySelectorAll<HTMLAnchorElement>('a[href], area[href]'),
		)
			.map((element) => element.href)
			.filter((href) => href !== ''),
	)
}

function enqueueNew(crawl: Crawl, discovered: string[]) {
	for (const href of discovered) {
		if (!isInternalPageUrl(href, crawl.origin, crawl.rootPath)) continue
		const normalized = normalizePageUrl(href, crawl.rootPath)
		if (!crawl.visited.has(normalized)) crawl.queue.push(href)
	}
}

async function crawlPage(crawl: Crawl, url: string) {
	const pathname = claimRoute(crawl, url)
	if (pathname === undefined) return
	// oxlint-disable-next-line no-console
	console.log('visiting', pathname)
	await crawl.page.goto(url)
	const context = `${pathname} in ${crawl.colorScheme} mode`
	expectAccessible(await crawl.analyzeAxe(), context)
	enqueueNew(crawl, await discoverLinks(crawl.page))
}

async function crawlAll(crawl: Crawl) {
	for (
		let url = crawl.queue.shift();
		url !== undefined;
		url = crawl.queue.shift()
	) {
		await crawlPage(crawl, url)
	}
}

type Fixtures = { page: Page; analyzeAxe: Analyze }

function createCrawl(fixtures: Fixtures, colorScheme: string): Crawl {
	const { href, origin, pathname: rootPath } = new URL(fixtures.page.url())
	const base = { ...fixtures, colorScheme, origin, rootPath }
	return { ...base, visited: new Set(), queue: [href] }
}

for (const colorScheme of ['light', 'dark'] as const) {
	test.describe(`accessibility (axe, ${colorScheme})`, () => {
		test.use({ colorScheme })
		test('crawled pages have no WCAG violations', async ({
			page,
			analyzeAxe,
		}) => {
			await page.goto(root)
			await crawlAll(createCrawl({ page, analyzeAxe }, colorScheme))
		})
	})
}
