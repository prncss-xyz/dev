import { execSync } from 'node:child_process'

import { expect, type Locator, type Page, test } from '@playwright/test'
import { buildBasePath } from '@prncss-xyz/react-utils'

function git(command: string) {
	return execSync(`git ${command}`, { encoding: 'utf8' }).trim()
}
const branch = git('branch --show-current') || git('rev-parse --short HEAD')

const classicPalettes = [
	[148, 'rgb(202, 239, 246)', 'rgb(38, 30, 6)'],
	[167, 'rgb(207, 237, 255)', 'rgb(42, 28, 7)'],
	[188, 'rgb(211, 240, 220)', 'rgb(26, 35, 12)'],
	[208, 'rgb(204, 238, 252)', 'rgb(36, 31, 7)'],
] as const

const exported = {
	palette: { classic: 148, colors: ['#d6b43e', '#fcb315', '#0093a5'] },
	hueIntensity: 4,
	baseFont: 'Inter',
	headingFont: 'Lora',
}

async function openHome(page: Page) {
	await page.goto(buildBasePath(process.env))
	await page.waitForLoadState('networkidle')
}

async function openControls(page: Page) {
	await openHome(page)
	await page.getByRole('button', { name: 'Styling' }).click()
}

function combobox(page: Page, name: string) {
	return page.getByRole('combobox', { name })
}

function slider(page: Page) {
	return page.getByRole('slider', { name: 'Hue intensity' })
}

function areas(page: Page) {
	const main = page.getByRole('main')
	const header = page.getByRole('banner')
	return {
		main,
		header,
		panel: main.locator('..'),
		frame: header.locator('..'),
	}
}

async function expectColor(locators: Locator[], color: string) {
	for (const locator of locators) {
		await expect(locator).toHaveCSS('background-color', color)
	}
}

async function expectSchemes(page: Page, light: string, dark: string) {
	const { main, header, frame } = areas(page)
	await expectColor([main, header, frame], light)
	await page.emulateMedia({ colorScheme: 'dark' })
	await expectColor([main, header], dark)
	await page.emulateMedia({ colorScheme: 'light' })
}

async function chooseClassic(page: Page, number: number) {
	const palette = combobox(page, 'Palette')
	await palette.click()
	const option = page.getByRole('option', { name: `Classic #${number}` })
	await expect(option.locator('span').first()).toBeVisible()
	await option.click()
	await expect(palette).toContainText(`Classic #${number}`)
}

async function expectClassic(
	page: Page,
	entry: (typeof classicPalettes)[number],
) {
	const [number, light, dark] = entry
	await chooseClassic(page, number)
	const pattern = new RegExp(`hex-pattern-${number}\\.svg`)
	await expect(areas(page).panel).toHaveCSS('background-image', pattern)
	await expectSchemes(page, light, dark)
}

async function expectIntensity(page: Page) {
	await slider(page).fill('10')
	await expect(page.getByRole('status')).toHaveText('10')
	await expect(areas(page).main).toHaveCSS(
		'background-color',
		'rgb(197, 239, 255)',
	)
}

async function expectOriginal(page: Page) {
	const { main, header, panel } = areas(page)
	await combobox(page, 'Palette').click()
	await page.getByRole('option', { name: 'Original' }).click()
	await expect(slider(page)).toBeDisabled()
	await expect(panel).toHaveCSS('background-image', /hex-pattern\.svg/)
	await expectColor([main, header], 'rgb(226, 232, 240)')
	await page.keyboard.press('Escape')
	await expect(combobox(page, 'Palette')).not.toBeVisible()
}

function fontSelects(page: Page) {
	const base = combobox(page, 'Base font')
	return { base, heading: combobox(page, 'Heading font') }
}

async function expectFonts(page: Page, body: RegExp, title: RegExp) {
	const main = page.getByRole('main')
	const bodyText = main.getByRole('paragraph').first()
	await expect(bodyText).toHaveCSS('font-family', body)
	await expect(main.getByRole('heading').first()).toHaveCSS(
		'font-family',
		title,
	)
}

async function pickFont(page: Page, select: Locator, font: string) {
	await select.click()
	await page.getByRole('option', { name: font }).click()
}

async function chooseInter(page: Page) {
	const { base, heading } = fontSelects(page)
	await base.click()
	const inter = page.getByRole('option', { name: 'Inter' })
	await expect(inter.getByText('Inter')).toHaveCSS('font-family', /Inter/)
	await inter.click()
	await expectFonts(page, /Inter/, /Inter/)
	await expect(heading).toContainText('Inter')
}

async function expectDefaultFonts(page: Page) {
	const { base, heading } = fontSelects(page)
	await expect(base).toContainText('Nunito')
	await expect(heading).toContainText('Nunito')
}

async function chooseLora(page: Page) {
	await pickFont(page, fontSelects(page).heading, 'Lora')
	await expectFonts(page, /Inter/, /Lora/)
}

async function chooseFira(page: Page) {
	const { base, heading } = fontSelects(page)
	await pickFont(page, base, 'Fira Sans')
	await expectFonts(page, /Fira Sans/, /Lora/)
	await expect(heading).toContainText('Lora')
}

async function chooseAll(page: Page) {
	const { base, heading } = fontSelects(page)
	await pickFont(page, combobox(page, 'Palette'), 'Classic #148')
	await slider(page).fill('4')
	await pickFont(page, base, 'Inter')
	await pickFont(page, heading, 'Lora')
}

async function readClipboard(page: Page) {
	return JSON.parse(await page.evaluate(() => navigator.clipboard.readText()))
}

async function expectExported(page: Page) {
	await page.getByRole('button', { name: 'Export' }).click()
	await expect(page.getByText('Choices copied')).toBeVisible()
	await expect.poll(() => readClipboard(page)).toEqual(exported)
}

async function expectReset(page: Page) {
	await page.getByRole('button', { name: 'Reset' }).click()
	await expect(combobox(page, 'Palette')).toContainText('Classic #208')
	await expect(slider(page)).toHaveValue('8')
	await expectDefaultFonts(page)
	await expectFonts(page, /Nunito/, /Nunito/)
}

test('shows the git branch in the trigger, closed and open', async ({
	page,
}) => {
	await openHome(page)
	const name = `Styling (branch: ${branch})`
	const trigger = page.getByRole('button', { name, exact: true })
	await expect(trigger).toHaveAttribute('title', name)
	await expect(trigger).toContainText(branch)
	await trigger.click()
	await expect(combobox(page, 'Palette')).toBeVisible()
	await expect(trigger).toContainText(branch)
})

test('switches the background pattern between palettes', async ({ page }) => {
	await openControls(page)
	await expect(combobox(page, 'Palette')).toContainText('Classic #208')
	await expect(page.getByRole('status')).toHaveText('8')
	for (const entry of classicPalettes) await expectClassic(page, entry)
	await expectIntensity(page)
	await expectOriginal(page)
})

test('links matching fonts and preserves a distinct heading font', async ({
	page,
}) => {
	await openControls(page)
	await expectDefaultFonts(page)
	await chooseInter(page)
	await chooseLora(page)
	await chooseFira(page)
})

test('exports choices and resets to defaults', async ({ page, context }) => {
	await context.grantPermissions(['clipboard-read', 'clipboard-write'])
	await openControls(page)
	await chooseAll(page)
	await expectExported(page)
	await expectReset(page)
})
