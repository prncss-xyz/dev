import { createMessages, getCtx } from '@/messages'

export const stylingMessages = createMessages(getCtx, {
	styling: (_ctx, branch: string) => `Styling (branch: ${branch})`,
	palette: 'Palette',
	reset: 'Reset',
	export: 'Export',
	exportSuccess: 'Choices copied',
	exportFailure: 'Could not copy choices',
	baseFont: 'Base font',
	headingFont: 'Heading font',
	hueIntensity: 'Hue intensity',
	originalPalette: 'Original',
	classicPalette: (_ctx, number: number) => `Classic #${number}`,
})
