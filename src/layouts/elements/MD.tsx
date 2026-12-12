import { createMarkdown } from '@prncss-xyz/react-utils/node'
import * as stylex from '@stylexjs/stylex'
import { type ComponentProps, Fragment } from 'react'

import { siteFontFamily, siteWebfontCssUrl } from '../../../fontConstants'
import { embedWebfontCss } from '../../utils/embedWebfontCss'
import { sizes } from '../tokens/sizes.stylex'
import { A } from './A'
import { Blockquote } from './Blockquote'
import { H1, H2, H3 } from './Heading'
import { Img as BaseImg } from './Img'
import { Li, Ol, Ul } from './list'
import { P } from './P'
import { shikiThemes } from './shiki'
import { Small, Sub, Sup } from './Small'

const styles = stylex.create({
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

export const markdownElements = {
	a: A,
	blockquote: Blockquote,
	h1: H1,
	h2: H2,
	h3: H3,
	img: Img,
	li: Li,
	ol: Ol,
	p: P,
	small: Small,
	sub: Sub,
	sup: Sup,
	ul: Ul,
}

export const MD = createMD(markdownElements)

export const MDFrag = createMD({ ...markdownElements, frag: Fragment })
