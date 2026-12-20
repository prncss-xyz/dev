import { DevStyleXInject } from '@prncss-xyz/react-utils'
import * as stylex from '@stylexjs/stylex'
import { allPages, settings } from 'content-collections'
import type { ReactNode } from 'react'

import { NavigationProvider, NavLink } from '@/components/NavLink'
import { PageContents } from '@/components/PageContents'
import { PageMeta } from '@/components/PageMeta'
import { LinkIcons } from '@/features/LinkIcons'
import { StylingPalette } from '@/features/StylingPalette'
import { Box, Col, Row } from '@/layouts/Box'
import { Header } from '@/layouts/Header'
import { borderRadii } from '@/layouts/tokens/borderRadii.stylex'
import { borderWidth } from '@/layouts/tokens/borderWidth.stylex'
import { breakpoints } from '@/layouts/tokens/breakpoints.stylex'
import { colors } from '@/layouts/tokens/colors.stylex'
import { sizes } from '@/layouts/tokens/sizes.stylex'
import { spaces } from '@/layouts/tokens/spaces.stylex'
import { zIndices } from '@/layouts/tokens/zIndices.stylex'
import { basePath } from '@/meta'
const { title, description } = settings

const styles = stylex.create({
	header: {
		width: sizes.full,
		zIndex: zIndices.header,
		backgroundColor: colors.background,
		backgroundImage: `linear-gradient(${colors.black}, ${colors.black})`,
		backgroundPosition: 'bottom',
		backgroundRepeat: 'no-repeat',
		backgroundSize: `100% ${borderWidth.hairline}`,
	},
	headerContents: {
		// Keep an opaque background behind the links for contrast checking,
		// while leaving the bottom padding clear for the header's hairline.
		backgroundColor: colors.background,
		backgroundClip: 'content-box',
		paddingLeft: {
			default: spaces[5],
			[breakpoints.md]: 0,
		},
		paddingRight: {
			default: spaces[5],
			[breakpoints.md]: 0,
		},
	},
	navLink: {
		color: {
			default: colors.muted,
			':is([aria-current="page"])': colors.text,
		},
	},
	panel: {
		borderRadius: {
			default: 0,
			[breakpoints.md]: borderRadii[1],
		},
	},
	main: {
		overflow: 'clip',
	},
	footer: {
		borderBottomColor: colors.black,
		borderBottomStyle: 'solid',
		borderBottomWidth: borderWidth.thin,
	},
})

type LayoutProps = { children: ReactNode }

const headerRowProps = {
	pb: '4',
	gap: '5',
	maxW: 'full',
	w: 'readable',
	wrap: true,
	align: 'center',
	justify: 'between',
} as const

const panelProps = { maxW: 'full', w: 'readable', bg: 'background' } as const

const footerProps = {
	justify: 'center',
	py: '4',
	color: 'accent',
	gap: '4',
} as const

function PageLink({ slug, title }: { slug: string; title: string }) {
	const to = '/' + (slug === 'about' ? '' : slug)
	return (
		<Box as={NavLink} to={to} style={styles.navLink} fontSize='4'>
			{title}
		</Box>
	)
}

function PageLinks() {
	return (
		<Row gap='5' wrap>
			{allPages
				.filter((page) => page.listed)
				.map((page) => (
					<PageLink key={page.slug} slug={page.slug} title={page.title} />
				))}
		</Row>
	)
}

function HeaderBar() {
	return (
		<Row style={styles.headerContents} {...headerRowProps}>
			<Box as={NavLink} to='/' fontSize='5'>
				{title}
			</Box>
			<PageLinks />
		</Row>
	)
}

function SiteHeader() {
	return (
		<Header style={styles.header}>
			<Col w='full' align='center'>
				<HeaderBar />
			</Col>
		</Header>
	)
}

const faviconHref = basePath + 'images/favicon.svg'

function Head() {
	return (
		<>
			<PageMeta title={title} description={description} />
			<link rel='icon' type='image/svg+xml' href={faviconHref} />
			<DevStyleXInject />
		</>
	)
}

function Main({ children }: LayoutProps) {
	return (
		<Col {...panelProps} style={[styles.panel, styles.main]} as='main'>
			<PageContents>{children}</PageContents>
		</Col>
	)
}

function Footer() {
	return (
		<Row
			{...panelProps}
			{...footerProps}
			style={[styles.panel, styles.footer]}
			as='footer'
		>
			<LinkIcons />
		</Row>
	)
}

function Shell({ children }: LayoutProps) {
	return (
		<Col minH='full' align='center' justify='between'>
			<Head />
			<StylingPalette header={<SiteHeader />}>
				<Main>{children}</Main>
				<Footer />
			</StylingPalette>
		</Col>
	)
}

export default async function RootLayout({ children }: LayoutProps) {
	return (
		<NavigationProvider>
			<Shell>{children}</Shell>
		</NavigationProvider>
	)
}

export async function getConfig() {
	return {
		render: 'static',
	} as const
}
