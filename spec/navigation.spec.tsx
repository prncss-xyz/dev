import { fileURLToPath } from 'node:url'

import { expect, type Locator, type Page, test } from '@playwright/test'
import { buildBasePath } from '@prncss-xyz/react-utils'

import { createGate } from '@/fixtures/gate'

const root = buildBasePath(process.env)
const observeFadesScript = fileURLToPath(
	new URL('./observe-fades.js', import.meta.url),
)

type Fade = {
	opacity: string[]
	duration: number
	heading: string
	blendMode: string
}

function link(page: Page, name: string) {
	return page.getByRole('link', { name, exact: true })
}

function heading(page: Page, name: string) {
	return page.getByRole('heading', { name, exact: true })
}

async function openPage(page: Page, route: string) {
	await page.goto(root + route)
	await page.waitForLoadState('networkidle')
}

async function openRoot(page: Page) {
	await openPage(page, '')
	const content = page.locator('main > div > div:not([inert])')
	await expect(content).toHaveCSS('mix-blend-mode', 'normal')
	return content
}

async function holdRsc(page: Page) {
	const gate = createGate()
	await page.route('**/RSC/**', async (route) => {
		await gate.opened
		await route.continue()
	})
	return gate.open
}

async function whileHeld(release: () => void, check: () => Promise<void>) {
	try {
		await check()
	} finally {
		release()
	}
}

async function expectPending(page: Page) {
	await expect(link(page, 'blog')).toHaveAttribute('aria-current', 'page')
	await expect(link(page, 'about')).toHaveAttribute('aria-current', 'page')
	await expect(heading(page, 'About Me')).toBeVisible()
}

async function readFades(page: Page): Promise<Fade[]> {
	const html = page.locator('html')
	await expect(html).toHaveAttribute('data-page-fades', /opacity/)
	return JSON.parse((await html.getAttribute('data-page-fades')) || '[]')
}

function fadeMatcher(opacity: string[], title: string) {
	return {
		opacity,
		duration: expect.any(Number),
		heading: title,
		blendMode: 'plus-lighter',
	}
}

function expectFades(fades: Fade[]) {
	const expected = [
		fadeMatcher(['1', '0'], 'About Me'),
		fadeMatcher(['0', '1'], 'Blog'),
	]
	expect(fades).toEqual(expect.arrayContaining(expected))
	const [duration] = fades.map((fade) => fade.duration)
	expect(duration).toBeGreaterThan(0)
	for (const fade of fades) expect(fade.duration).toBe(duration)
}

async function expectTransitionDone(page: Page, content: Locator) {
	await expect(page).toHaveURL(new RegExp(`${root}blog$`))
	await expect(heading(page, 'Blog')).toBeVisible()
	expectFades(await readFades(page))
	await expect(heading(page, 'About Me')).not.toBeVisible()
	await expect(content).toHaveCSS('mix-blend-mode', 'normal')
}

function animationDurationOf(element: Element) {
	return getComputedStyle(element).animationDuration
}

async function expectReducedMotion(page: Page) {
	await page.emulateMedia({ reducedMotion: 'reduce' })
	const main = page.locator('main > div > div').first()
	expect(await main.evaluate(animationDurationOf)).toBe('0s')
}

async function expectBack(page: Page, content: Locator) {
	await expectReducedMotion(page)
	await page.goBack()
	await expect(link(page, 'about')).toHaveAttribute('aria-current', 'page')
	await expect(page).toHaveURL(new RegExp(`${root}$`))
	await expect(heading(page, 'About Me')).toBeVisible()
	await expect(heading(page, 'Blog')).not.toBeVisible()
	await expect(content).toHaveCSS('mix-blend-mode', 'normal')
}

async function expectPendingAbout(page: Page) {
	await expect(link(page, 'about')).toHaveAttribute('aria-current', 'page')
	await expect(heading(page, 'Blog')).toBeVisible()
}

test('navigation highlights the destination before its page loads', async ({
	page,
}) => {
	const content = await openRoot(page)
	const release = await holdRsc(page)
	await page.addScriptTag({ path: observeFadesScript })
	await link(page, 'blog').click()
	await whileHeld(release, () => expectPending(page))
	await expectTransitionDone(page, content)
	await expectBack(page, content)
})

test('navigation highlights every link to the destination before its page loads', async ({
	page,
}) => {
	await openPage(page, 'blog')
	const release = await holdRsc(page)
	await expect(link(page, 'about')).not.toHaveAttribute('aria-current')
	await link(page, 'Juliette Lamarche').click()
	await whileHeld(release, () => expectPendingAbout(page))
	await expect(page).toHaveURL(new RegExp(`${root}$`))
})

test('blog post links back to the blog index', async ({ page }) => {
	await page.goto(root + 'blog/hello-world')
	await link(page, 'Back to blog').click()
	await expect(page).toHaveURL(new RegExp(`${root}blog$`))
	await expect(heading(page, 'Blog')).toBeVisible()
})
