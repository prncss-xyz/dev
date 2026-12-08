import { buildBasePath } from '@prncss-xyz/react-utils'

export const basePath = buildBasePath(import.meta.env)
export const baseUrl = import.meta.env.VITE_BASE_URL ?? 'http://localhost:3000'
