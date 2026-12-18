import { execSync } from 'node:child_process'

import { expect, test } from '@playwright/test'
import { buildBasePath } from '@prncss-xyz/react-utils'

function git(command: string) {
	return execSync(`git ${command}`, { encoding: 'utf8' }).trim()
}
const branch = git('branch --show-current') || git('rev-parse --short HEAD')

test('shows the git branch in the trigger, closed and open', async ({
	page,
}) => {
	await page.goto(buildBasePath(process.env))
	await page.waitForLoadState('networkidle')
	const name = `Styling (branch: ${branch})`
	const trigger = page.getByRole('button', { name, exact: true })
	await expect(trigger).toHaveAttribute('title', name)
	await expect(trigger).toContainText(branch)
	await trigger.click()
	await expect(page.getByRole('combobox', { name: 'Palette' })).toBeVisible()
	await expect(trigger).toContainText(branch)
})

test('switches the background pattern between palettes', async ({ page }) => {
	await page.goto(buildBasePath(process.env))
	await page.waitForLoadState('networkidle')
	const trigger = page.getByRole('button', { name: 'Styling' })
	await trigger.click()
	const palette = page.getByRole('combobox', { name: 'Palette' })
	await expect(palette).toContainText('Classic #208')
	await expect(page.getByRole('status')).toHaveText('8')
	const main = page.getByRole('main')
	const panel = main.locator('..')
	const header = page.getByRole('banner')
	const frame = header.locator('..')
	for (const [number, light, dark] of [
		[148, 'rgb(202, 239, 246)', 'rgb(38, 30, 6)'],
		[167, 'rgb(207, 237, 255)', 'rgb(42, 28, 7)'],
		[188, 'rgb(211, 240, 220)', 'rgb(26, 35, 12)'],
		[208, 'rgb(204, 238, 252)', 'rgb(36, 31, 7)'],
	] as const) {
		await palette.click()
		const option = page.getByRole('option', { name: `Classic #${number}` })
		await expect(option.locator('span').first()).toBeVisible()
		await option.click()
		await expect(palette).toContainText(`Classic #${number}`)
		await expect(panel).toHaveCSS(
			'background-image',
			new RegExp(`hex-pattern-${number}\\.svg`),
		)
		await expect(main).toHaveCSS('background-color', light)
		await expect(header).toHaveCSS('background-color', light)
		await expect(frame).toHaveCSS('background-color', light)
		await page.emulateMedia({ colorScheme: 'dark' })
		await expect(main).toHaveCSS('background-color', dark)
		await expect(header).toHaveCSS('background-color', dark)
		await page.emulateMedia({ colorScheme: 'light' })
	}
	const intensity = page.getByRole('slider', { name: 'Hue intensity' })
	await intensity.fill('10')
	await expect(page.getByRole('status')).toHaveText('10')
	await expect(main).toHaveCSS('background-color', 'rgb(197, 239, 255)')
	await palette.click()
	await page.getByRole('option', { name: 'Original' }).click()
	await expect(intensity).toBeDisabled()
	await expect(panel).toHaveCSS('background-image', /hex-pattern\.svg/)
	await expect(main).toHaveCSS('background-color', 'rgb(226, 232, 240)')
	await expect(header).toHaveCSS('background-color', 'rgb(226, 232, 240)')
	await page.keyboard.press('Escape')
	await expect(palette).not.toBeVisible()
})

test('links matching fonts and preserves a distinct heading font', async ({
	page,
}) => {
	await page.goto(buildBasePath(process.env))
	await page.waitForLoadState('networkidle')
	await page.getByRole('button', { name: 'Styling' }).click()
	const base = page.getByRole('combobox', { name: 'Base font' })
	const heading = page.getByRole('combobox', { name: 'Heading font' })
	const bodyText = page.getByRole('main').getByRole('paragraph').first()
	const title = page.getByRole('main').getByRole('heading').first()
	await expect(base).toContainText('Nunito')
	await expect(heading).toContainText('Nunito')
	await base.click()
	const inter = page.getByRole('option', { name: 'Inter' })
	await expect(inter.getByText('Inter')).toHaveCSS('font-family', /Inter/)
	await inter.click()
	await expect(bodyText).toHaveCSS('font-family', /Inter/)
	await expect(title).toHaveCSS('font-family', /Inter/)
	await expect(heading).toContainText('Inter')
	await heading.click()
	await page.getByRole('option', { name: 'Lora' }).click()
	await expect(bodyText).toHaveCSS('font-family', /Inter/)
	await expect(title).toHaveCSS('font-family', /Lora/)
	await base.click()
	await page.getByRole('option', { name: 'Fira Sans' }).click()
	await expect(bodyText).toHaveCSS('font-family', /Fira Sans/)
	await expect(title).toHaveCSS('font-family', /Lora/)
	await expect(heading).toContainText('Lora')
})

test('exports choices and resets to defaults', async ({ page, context }) => {
	await context.grantPermissions(['clipboard-read', 'clipboard-write'])
	await page.goto(buildBasePath(process.env))
	await page.waitForLoadState('networkidle')
	await page.getByRole('button', { name: 'Styling' }).click()
	const palette = page.getByRole('combobox', { name: 'Palette' })
	const base = page.getByRole('combobox', { name: 'Base font' })
	const heading = page.getByRole('combobox', { name: 'Heading font' })
	await palette.click()
	await page.getByRole('option', { name: 'Classic #148' }).click()
	await page.getByRole('slider', { name: 'Hue intensity' }).fill('4')
	await base.click()
	await page.getByRole('option', { name: 'Inter' }).click()
	await heading.click()
	await page.getByRole('option', { name: 'Lora' }).click()
	await page.getByRole('button', { name: 'Export' }).click()
	await expect(page.getByText('Choices copied')).toBeVisible()
	await expect
		.poll(async () =>
			JSON.parse(await page.evaluate(() => navigator.clipboard.readText())),
		)
		.toEqual({
			palette: { classic: 148, colors: ['#d6b43e', '#fcb315', '#0093a5'] },
			hueIntensity: 4,
			baseFont: 'Inter',
			headingFont: 'Lora',
		})
	await page.getByRole('button', { name: 'Reset' }).click()
	await expect(palette).toContainText('Classic #208')
	await expect(page.getByRole('slider', { name: 'Hue intensity' })).toHaveValue(
		'8',
	)
	await expect(base).toContainText('Nunito')
	await expect(heading).toContainText('Nunito')
	await expect(page.getByRole('main').getByRole('paragraph').first()).toHaveCSS(
		'font-family',
		/Nunito/,
	)
	await expect(page.getByRole('main').getByRole('heading').first()).toHaveCSS(
		'font-family',
		/Nunito/,
	)
})
