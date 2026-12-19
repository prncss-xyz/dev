import { strict as assert } from 'node:assert'

import { expect, type Locator, type Page, test } from '@playwright/test'
import { buildBasePath } from '@prncss-xyz/react-utils'

type Geometry = { height: number; top: number }
type Step = readonly [scrollY: number, top: number]

function scrollAndWait(value: number) {
	return new Promise<number>((resolve) => {
		window.addEventListener('scroll', () => resolve(window.scrollY), {
			once: true,
		})
		window.scrollTo(0, value)
	})
}

async function scrollTo(page: Page, y: number) {
	const scrolled = await page.evaluate(scrollAndWait, y)
	expect(scrolled).toBeCloseTo(y, 0)
}

function positionOf(header: Locator) {
	return header.evaluate((element) => element.getBoundingClientRect().top)
}

async function expectTop(header: Locator, y: number) {
	await expect.poll(() => positionOf(header)).toBeCloseTo(y, 0)
}

async function measure(header: Locator): Promise<Geometry> {
	const box = await header.boundingBox()
	assert(box)
	return { height: box.height, top: box.y }
}

function distances({ height, top }: Geometry) {
	const third = Math.round(height / 3)
	const sixth = Math.round(height / 6)
	const deep = top + height + 150
	const revealed = deep - third + sixth - Math.ceil(height)
	return { half: Math.round(height / 2), third, sixth, deep, revealed }
}

function hideSteps(geometry: Geometry): Step[] {
	const { half, third, sixth, deep } = distances(geometry)
	const { height, top } = geometry
	return [
		[top + half, -half],
		[deep, -height],
		[deep - third, -height + third],
		[deep - third + sixth, -height + third - sixth],
	]
}

function revealSteps(geometry: Geometry): Step[] {
	const { half, revealed } = distances(geometry)
	return [
		[revealed, 0],
		[revealed - 30, 0],
		[revealed - 30 + half, -half],
		[0, geometry.top],
	]
}

async function openHome(page: Page, width: number) {
	await page.setViewportSize({ width, height: 400 })
	await page.goto(buildBasePath(process.env))
	await page.waitForLoadState('networkidle')
}

for (const width of [1280, 390]) {
	test(`navbar follows scroll direction at ${width}px`, async ({ page }) => {
		await openHome(page, width)
		const header = page.getByRole('banner')
		const geometry = await measure(header)
		for (const [y, top] of [...hideSteps(geometry), ...revealSteps(geometry)]) {
			await scrollTo(page, y)
			await expectTop(header, top)
		}
		expect((await measure(header)).height).toBe(geometry.height)
	})
}
