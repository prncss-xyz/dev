'use client'
import { isoAssert } from '@prncss-xyz/react-utils'
import {
	type ComponentProps,
	createContext,
	type MouseEvent,
	type ReactNode,
	use,
	useOptimistic,
	useTransition,
} from 'react'
import { Link, useRouter } from 'waku'

type Navigation = {
	path: string
	next: string | undefined
	navigate: (to: string, scroll: boolean | undefined) => void
}

const NavigationContext = createContext<Navigation | null>(null)

type LinkProps = ComponentProps<typeof Link>
type RoutePath = LinkProps['to']

function useNavigation(): Navigation {
	const { path, push } = useRouter()
	const [next, setNext] = useOptimistic<string | undefined>(undefined)
	const [, startTransition] = useTransition()
	function navigate(to: string, scroll: boolean | undefined) {
		startTransition(async () => {
			setNext(to)
			await push(to as RoutePath, { scroll })
		})
	}
	return { path, next, navigate }
}

/**
 * Shares the committed path and the pending destination between every `NavLink`,
 * so a navigation started from any link highlights the destination everywhere.
 */
export function NavigationProvider({ children }: { children: ReactNode }) {
	const navigation = useNavigation()
	return <NavigationContext value={navigation}>{children}</NavigationContext>
}

function useNavigationContext() {
	const navigation = use(NavigationContext)
	isoAssert(navigation, 'NavLink must be rendered inside NavigationProvider')
	return navigation
}

function isPlainClick(event: MouseEvent<HTMLAnchorElement>) {
	return (
		!event.defaultPrevented &&
		event.button === 0 &&
		!event.metaKey &&
		!event.ctrlKey &&
		!event.shiftKey &&
		!event.altKey
	)
}

function scrollToTop() {
	const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
	window.scrollTo({ left: 0, top: 0, behavior: reduced ? 'instant' : 'smooth' })
}

function isSmoothScroll(
	href: string,
	scroll: boolean | undefined,
	moved: boolean,
) {
	return scroll !== false && !new URL(href).hash && (scroll || moved)
}

type ClickOptions = {
	to: string
	scroll: boolean | undefined
	onClick: LinkProps['onClick']
}

function useLinkClick({ to, scroll, onClick }: ClickOptions) {
	const { path, navigate } = useNavigationContext()
	return (event: MouseEvent<HTMLAnchorElement>) => {
		onClick?.(event)
		if (!isPlainClick(event)) return
		event.preventDefault()
		const smooth = isSmoothScroll(event.currentTarget.href, scroll, path !== to)
		if (smooth) scrollToTop()
		navigate(to, smooth ? false : scroll)
	}
}

type NavLinkProps = Omit<LinkProps, 'to'> & { to: string }

/**
 * While a page loads, both the link to the current page and the link to the
 * destination are marked `aria-current`; the current one clears on commit.
 */
export function NavLink({ to, onClick, scroll, ...rest }: NavLinkProps) {
	const { path, next } = useNavigationContext()
	const handleClick = useLinkClick({ to, scroll, onClick })
	return (
		<Link
			{...rest}
			aria-current={path === to || next === to ? 'page' : undefined}
			to={to as RoutePath}
			onClick={handleClick}
		/>
	)
}
