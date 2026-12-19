const end = performance.now() + 5000

function targetInMain(effect) {
	const main = document.querySelector('main')
	return Boolean(effect?.target && main?.contains(effect.target))
}

function describeFade(effect, opacity) {
	return {
		opacity,
		duration: effect.getTiming().duration,
		heading: effect.target.querySelector('h1')?.textContent,
		blendMode: getComputedStyle(effect.target).mixBlendMode,
	}
}

function toFades(animation) {
	const effect = animation.effect
	if (!targetInMain(effect)) return []
	const opacity = effect.getKeyframes().map((frame) => frame.opacity)
	if (opacity.some((value) => value === undefined)) return []
	return [describeFade(effect, opacity)]
}

function observeFade() {
	const fades = document.getAnimations().flatMap(toFades)
	if (fades.length >= 2) {
		document.documentElement.dataset.pageFades = JSON.stringify(fades)
		return
	}
	if (performance.now() < end) requestAnimationFrame(observeFade)
}

observeFade()
