import { createMarkdown } from '@prncss-xyz/react-utils/node'
import * as stylex from '@stylexjs/stylex'
import { type ComponentProps, Fragment } from 'react'

import { siteFontFamily, siteWebfontCssUrl } from '../../../fontConstants'
import { embedWebfontCss } from '../../utils/embedWebfontCss'
import { Box } from '../Box'
import { sizes } from '../tokens/sizes.stylex'
import { spaces } from '../tokens/spaces.stylex'
import { A } from './A'
import { Blockquote } from './Blockquote'
import { H1, H2, H3 } from './Heading'
import { Img as BaseImg } from './Img'
import { Li, Ol, Ul } from './list'
import { P } from './P'
import { shikiThemes } from './shiki'
import { Small, Sub, Sup } from './Small'

const styles = stylex.create({
	block: {
		marginBottom: spaces[5],
		marginTop: spaces[5],
	},
	figure: {
		marginBottom: spaces[5],
		marginLeft: `calc(${spaces[6]} + ${spaces[4]})`,
		marginRight: `calc(${spaces[6]} + ${spaces[4]})`,
		marginTop: spaces[5],
	},
	heading: {
		marginBottom: `calc(${spaces[5]} + ${spaces[3]})`,
		marginTop: spaces[5],
	},
	img: {
		maxHeight: sizes.halfViewport,
	},
})

function Img(props: ComponentProps<typeof BaseImg>) {
	return <BaseImg {...props} {...stylex.props(styles.img)} />
}

export const { createMD, mdToHtml } = createMarkdown({
	chromiumExecutablePath: process.env.CI ? undefined : '/usr/bin/chromium',
	fontFamily: siteFontFamily,
	getFontCss: (text) =>
		embedWebfontCss(
			`${siteWebfontCssUrl}&text=${encodeURIComponent(text)}`,
			siteFontFamily,
			text,
		),
	shikiThemes,
})

function blockHeading(Heading: typeof H1) {
	return function BlockHeading({ style, ...rest }: ComponentProps<typeof H1>) {
		return <Heading {...rest} style={[styles.heading, style]} />
	}
}

function Figure(props: ComponentProps<'figure'>) {
	return <figure {...props} {...stylex.props(styles.figure)} />
}

function TopUl(props: ComponentProps<typeof Ul>) {
	return <Ul {...props} style={isTop(props) && styles.block} />
}

function TopOl(props: ComponentProps<typeof Ol>) {
	return <Ol {...props} style={isTop(props) && styles.block} />
}

function isTop(props: { 'data-depth'?: string | number }) {
	return Number(props['data-depth'] ?? 0) === 0
}

export const markdownElements = {
	a: A,
	blockquote: Blockquote,
	figure: Figure,
	h1: blockHeading(H1),
	h2: blockHeading(H2),
	h3: blockHeading(H3),
	img: Img,
	li: Li,
	ol: TopOl,
	p: P,
	small: Small,
	sub: Sub,
	sup: Sup,
	ul: TopUl,
}

const MDRaw = createMD(markdownElements)

export function MD({ children }: { children: string }) {
	return (
		<Box>
			<MDRaw>{children}</MDRaw>
		</Box>
	)
}

export const MDFrag = createMD({ ...markdownElements, frag: Fragment })
