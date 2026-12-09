import { buildBasePath } from '@prncss-xyz/react-utils/vite'
import { defineConfig } from 'waku/config'

import vite from './vite.config'

export default defineConfig({
	basePath: buildBasePath(import.meta.env),
	vite,
})
