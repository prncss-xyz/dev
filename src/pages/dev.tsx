import { PageMeta } from '@/components/PageMeta'
import { Box } from '@/layouts/Box'
import { MD } from '@/layouts/elements/MD'
import { getPage } from '@/utils/getPage'

const page = getPage('dev')

export default async function DevPage() {
	return (
		<>
			<PageMeta {...page} />
			<Box p='5'>
				<MD>{page.content}</MD>
			</Box>
		</>
	)
}

export async function getConfig() {
	return { render: 'static' } as const
}
