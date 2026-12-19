function toLinear(channel: number) {
	const c = channel / 255
	return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}

function fromLinear(c: number) {
	const v = c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055
	return Math.round(Math.min(1, Math.max(0, v)) * 255)
}

function channel(hex: string, index: number) {
	return toLinear(parseInt(hex.slice(index, index + 2), 16))
}

function hue(hex: string) {
	const r = channel(hex, 1)
	const g = channel(hex, 3)
	const b = channel(hex, 5)
	const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
	const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
	const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
	const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
	const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
	return Math.atan2(bb, a)
}

function linearRgb(lightness: number, a: number, b: number) {
	const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3
	const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3
	const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3
	return [
		4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
		-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
		-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
	]
}

/**
 * Returns the sRGB hex color with the given OKLCH lightness and chroma and the
 * hue of `hex`, clipped to the sRGB gamut.
 */
export function tint(hex: string, lightness: number, chroma: number) {
	const h = hue(hex)
	const a = chroma * Math.cos(h)
	const b = chroma * Math.sin(h)
	return (
		'#' +
		linearRgb(lightness, a, b)
			.map((c) => fromLinear(c).toString(16).padStart(2, '0'))
			.join('')
	)
}
