import { Box } from './Box.gen'

export function Accepted() {
	return (
		<>
			<Box p={4} px='none' pt={8} gap={1} grow={1} />
			<Box flex='row' wrap align='center' justify='between' />
			<Box color='muted' bg='black' borderColor='primary' fontWeight='bold' />
			<Box italic underline={false} monospace />
			<Box as='a' href='/' target='_blank' fontSize={2} />
			<Box as='button' type='submit' disabled onClick={() => {}} />
		</>
	)
}

export function Rejected() {
	return (
		<>
			{/* @ts-expect-error spaces has no key 9 */}
			<Box p={9} />
			{/* @ts-expect-error flex has no value grid */}
			<Box flex='grid' />
			{/* @ts-expect-error flags are booleans */}
			<Box italic='yes' />
		</>
	)
}
