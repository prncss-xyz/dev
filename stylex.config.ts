// Lightning CSS feature flag for `light-dark()`.
// Equivalent to `Features.LightDark` from `lightningcss`.
const LIGHTNING_CSS_FEATURE_LIGHT_DARK = 1 << 20

export const stylexLightningCssOptions = {
	exclude: LIGHTNING_CSS_FEATURE_LIGHT_DARK,
	minify: true,
} as const

export function stylexRootCssInjectionTarget(fileName: string) {
	return /(^|\/)_root-[^/]+\.css$/.test(fileName)
}

export function stylexStorybookCssInjectionTarget(fileName: string) {
	return /(^|\/)preview-[^/]+\.css$/.test(fileName)
}

type BundleHook = (this: unknown, options: unknown, bundle: object) => unknown

type IsTarget = (fileName: string) => boolean
type HookName = 'generateBundle' | 'writeBundle'

function restrictHook(hook: BundleHook, isTarget: IsTarget): BundleHook {
	return function (options, bundle) {
		if (!Object.keys(bundle).some(isTarget)) return
		return hook.call(this, options, bundle)
	}
}

/**
 * Restricts StyleX's CSS injection to bundles that contain the injection target.
 * Without it, every Vite environment lacking the target (Waku's client and SSR builds)
 * falls back to its first CSS asset and receives a second copy of the stylesheet.
 */
export function stylexInjectOnlyIntoTarget<P extends object>(
	plugin: P,
	isTarget: IsTarget,
): P {
	const hooks = plugin as Partial<Record<HookName, BundleHook>>
	for (const name of ['generateBundle', 'writeBundle'] as const) {
		const hook = hooks[name]
		if (hook) hooks[name] = restrictHook(hook, isTarget)
	}
	return plugin
}
