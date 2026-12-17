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
	await expect(page.getByRole('radiogroup', { name: 'Palette' })).toBeVisible()
	await expect(trigger).toContainText(branch)
})

test('switches the background pattern between palettes', async ({ page }) => {
	await page.goto(buildBasePath(process.env))
	await page.waitForLoadState('networkidle')
	const trigger = page.getByRole('button', { name: 'Styling' })
	await trigger.click()
	const original = page
		.getByRole('radiogroup', { name: 'Palette' })
		.getByRole('radio', { name: 'Original' })
	await expect(page.getByRole('radio', { name: 'Classic #208' })).toBeChecked()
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
		const option = page.getByRole('radio', { name: `Classic #${number}` })
		await option.click()
		await expect(option).toBeChecked()
		await expect(option).toHaveCSS('outline-style', 'solid')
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
	await original.click()
	await expect(intensity).toBeDisabled()
	await expect(panel).toHaveCSS('background-image', /hex-pattern\.svg/)
	await expect(main).toHaveCSS('background-color', 'rgb(226, 232, 240)')
	await expect(header).toHaveCSS('background-color', 'rgb(226, 232, 240)')
	await page.keyboard.press('Escape')
	await expect(original).not.toBeVisible()
})
