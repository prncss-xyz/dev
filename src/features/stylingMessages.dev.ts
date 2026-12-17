import { createMessages, getCtx } from '@/messages'

export const stylingMessages = createMessages(getCtx, {
	styling: (_ctx, branch: string) => `Styling (branch: ${branch})`,
	palette: 'Palette',
	hueIntensity: 'Hue intensity',
	originalPalette: 'Original',
	classicPalette: (_ctx, number: number) => `Classic #${number}`,
})
