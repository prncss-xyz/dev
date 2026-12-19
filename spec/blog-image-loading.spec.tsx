import { expect, type Page, test } from '@playwright/test'
import { buildBasePath } from '@prncss-xyz/react-utils'

import { createGate } from '@/fixtures/gate'

const root = buildBasePath(process.env)

function measureImage(element: Element) {
	const { height, width } = element.getBoundingClientRect()
	return { complete: (element as HTMLImageElement).complete, height, width }
}

async function getBlogImageState(page: Page) {
	const placeholder = await page.$eval(
		'main img[aria-hidden="true"]',
		measureImage,
	)
	const image = await page.$eval('main img:not([aria-hidden])', measureImage)
	const viewportHeight = await page.evaluate(() => window.innerHeight)
	return { image, placeholder, viewportHeight }
}

type BlogImageState = Awaited<ReturnType<typeof getBlogImageState>>

async function holdImages(page: Page) {
	const requested = createGate()
	const release = createGate()
	await page.route('**/gen/*.webp', async (route) => {
		requested.open()
		await release.opened
		await route.continue()
	})
	return { requested: requested.opened, release: release.open }
}

function expectLoading(state: BlogImageState) {
	expect(state.image.complete).toBe(false)
	expect(state.placeholder.height).toBeGreaterThan(state.viewportHeight * 0.45)
	expect(state.placeholder.width).toBeGreaterThan(300)
}

function expectLoaded(state: BlogImageState) {
	expect(state.image.complete).toBe(true)
	expect(state.placeholder.height).toBeCloseTo(state.image.height, 0)
	expect(state.placeholder.width).toBeCloseTo(state.image.width, 0)
}

test('blog image placeholder reserves full rendered image size while loading', async ({
	page,
}) => {
	const held = await holdImages(page)
	await page.goto(`${root}blog/hello-world`, { waitUntil: 'domcontentloaded' })
	await held.requested
	await page.waitForSelector('main img[aria-hidden="true"]')
	expectLoading(await getBlogImageState(page))
	held.release()
	await page.waitForLoadState('networkidle')
	expectLoaded(await getBlogImageState(page))
})
