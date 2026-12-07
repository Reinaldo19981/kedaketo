// @ts-check
import { defineConfig, envField } from 'astro/config';

// https://astro.build/config
export default defineConfig({
	env: {
		schema: {
			WP_URL: envField.string({
				context: 'server',
				access: 'public',
				default: 'http://localhost:8080',
				url: true,
			}),
		},
	},
});
