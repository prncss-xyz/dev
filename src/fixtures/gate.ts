export function createGate() {
	const { promise, resolve } = Promise.withResolvers<void>()
	return { opened: promise, open: resolve }
}
