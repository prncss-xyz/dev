import { strict as assert } from 'node:assert'
import { Buffer } from 'node:buffer'
import { createHash } from 'node:crypto'
import { mkdir, readFile, readdir, rename, writeFile } from 'node:fs/promises'
import path from 'node:path'

const browserUserAgent =
	'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
const fetchHeaders = { 'user-agent': browserUserAgent }
const fontUrlPattern = /url\((['"]?)([^'")]+)\1\)/g
const fontFacePattern = /(?:\/\*[\s\S]*?\*\/\s*)?@font-face\s*{[^}]*}/g
const bundledAssetsDirectory = path.resolve('dist/server/assets')

async function fetchOnce(url: string) {
	const response = await fetch(url, { headers: fetchHeaders })
	if (response.ok) return response
	throw new Error(`Failed to fetch webfont resource ${url}: ${response.status}`)
}

async function fetchOk(url: string, attempts = 3): Promise<Response> {
	try {
		return await fetchOnce(url)
	} catch (error) {
		if (attempts === 1) throw error
		await new Promise((resolve) => setTimeout(resolve, 250))
		return fetchOk(url, attempts - 1)
	}
}

function parseRange(range: string) {
	const [start, end = start] = range.trim().replace(/^U\+/i, '').split('-')
	assert(start !== undefined && end !== undefined)
	return [Number.parseInt(start, 16), Number.parseInt(end, 16)] as const
}

function codePointOf(character: string) {
	const codePoint = character.codePointAt(0)
	assert(codePoint !== undefined)
	return codePoint
}

function supportsText(fontFace: string, text: string) {
	const unicodeRange = fontFace.match(/unicode-range:\s*([^;}]+)/)?.[1]
	if (!unicodeRange) return true
	const ranges = unicodeRange.split(',').map(parseRange)
	return [...text].some((character) => {
		const codePoint = codePointOf(character)
		return ranges.some(([start, end]) => codePoint >= start && codePoint <= end)
	})
}

function selectFontCss(css: string, fontFamily: string, text: string) {
	return (css.match(fontFacePattern) ?? [])
		.filter(
			(fontFace) =>
				new RegExp(`font-family:\\s*['"]?${fontFamily}['"]?`).test(fontFace) &&
				/font-style:\s*normal/.test(fontFace) &&
				/font-weight:\s*400/.test(fontFace) &&
				supportsText(fontFace, text),
		)
		.join('\n')
}

async function readBundledCss() {
	const cssFiles = (await readdir(bundledAssetsDirectory)).filter((file) =>
		file.endsWith('.css'),
	)
	return Promise.all(
		cssFiles.map((file) =>
			readFile(path.join(bundledAssetsDirectory, file), 'utf8'),
		),
	)
}

async function loadBundledWebfontCss(fontFamily: string) {
	try {
		const candidates = await readBundledCss()
		return candidates.find((css) => css.includes(`font-family:${fontFamily}`))
	} catch {
		return
	}
}

type LoadFont = (url: string) => Promise<{ data: Buffer; mime: string }>

function capturedUrl(match: RegExpMatchArray) {
	const url = match[2]
	assert(url !== undefined)
	return url
}

async function loadEmbeddedFonts(fontUrls: string[], loadFont: LoadFont) {
	const entries: (readonly [string, string])[] = []
	for (const fontUrl of fontUrls) {
		const { data, mime } = await loadFont(fontUrl)
		entries.push([fontUrl, `data:${mime};base64,${data.toString('base64')}`])
	}
	return new Map(entries)
}

async function embedFontUrls(css: string, loadFont: LoadFont) {
	const fontUrls = [
		...new Set([...css.matchAll(fontUrlPattern)].map(capturedUrl)),
	]
	const embeddedFonts = await loadEmbeddedFonts(fontUrls, loadFont)
	return css.replace(fontUrlPattern, (_match, _quote, fontUrl: string) => {
		return `url('${embeddedFonts.get(fontUrl)}')`
	})
}

async function readBundledFont(fontUrl: string) {
	const filename = path.basename(new URL(fontUrl, 'http://local').pathname)
	const data = await readFile(path.join(bundledAssetsDirectory, filename))
	return { data, mime: 'font/woff2' }
}

async function fetchFont(fontUrl: string) {
	const response = await fetchOk(fontUrl)
	const data = Buffer.from(await response.arrayBuffer())
	return { data, mime: response.headers.get('content-type') ?? 'font/woff2' }
}

type WebfontRequest = { cssUrl: string; fontFamily: string; text: string }

async function downloadEmbeddedWebfontCss(request: WebfontRequest) {
	const { cssUrl, fontFamily, text } = request
	const bundledCss = await loadBundledWebfontCss(fontFamily)
	const sourceCss = bundledCss || (await (await fetchOk(cssUrl)).text())
	const css = selectFontCss(sourceCss, fontFamily, text)
	return embedFontUrls(css, bundledCss ? readBundledFont : fetchFont)
}

function cachePathFor({ cssUrl, fontFamily, text }: WebfontRequest) {
	const cacheKey = createHash('sha256')
		.update(`${cssUrl}\0${fontFamily}\0${text}`)
		.digest('hex')
		.slice(0, 16)
	return path.join(
		path.resolve('node_modules/.vite'),
		`mermaid-webfont-${cacheKey}.css`,
	)
}

async function writeCache(cachePath: string, css: string) {
	const temporaryPath = `${cachePath}.${process.pid}.tmp`
	await mkdir(path.dirname(cachePath), { recursive: true })
	await writeFile(temporaryPath, css)
	await rename(temporaryPath, cachePath)
}

async function readOrCreate(cachePath: string, create: () => Promise<string>) {
	try {
		return await readFile(cachePath, 'utf8')
	} catch {
		const css = await create()
		await writeCache(cachePath, css)
		return css
	}
}

export async function embedWebfontCss(
	cssUrl: string,
	fontFamily: string,
	text: string,
) {
	const request = { cssUrl, fontFamily, text }
	return readOrCreate(cachePathFor(request), () =>
		downloadEmbeddedWebfontCss(request),
	)
}
