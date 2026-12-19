import type { RefObject } from 'react'

import type { Palette } from './StylingPalette'

export type Container = RefObject<HTMLElement | null>

export type ControlsProps = {
	container: Container
	baseFont: string
	headingFont: string
	onBaseFont: (font: string) => void
	onHeadingFont: (font: string) => void
	onReset: () => void
	palettes: readonly Palette[]
	selected: Palette
	onSelect: (palette: Palette) => void
	level: number
	onLevel: (level: number) => void
}
