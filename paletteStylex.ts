import { strict as assert } from 'node:assert'
import { fileURLToPath } from 'node:url'

import stylex from '@stylexjs/unplugin'

const stylexAliases = {
	'@/*': [fileURLToPath(new URL('./src/*', import.meta.url))],
}

const paletteModule =
	/\/(StylingPaletteControls|controlParts|FontSelect|PaletteSelect)\.tsx$|\/devSizes\.stylex\.ts$/

type StylexPlugin = ReturnType<typeof stylex.vite>

function filterStylex(plugin: StylexPlugin, palette: boolean) {
	const transform = plugin.transform
	assert(typeof transform === 'function')
	plugin.transform = function (...args: Parameters<typeof transform>) {
		assert(typeof args[1] === 'string')
		if (paletteModule.test(args[1]) !== palette) return null
		return transform.apply(this, args)
	}
	return plugin
}

export function paletteStylex(
	runtimeInjection: boolean,
	options: Parameters<typeof stylex.vite>[0] = {},
) {
	const config = { ...options, runtimeInjection, aliases: stylexAliases }
	return filterStylex(stylex.vite(config), runtimeInjection)
}
