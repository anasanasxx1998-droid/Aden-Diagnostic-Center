import {defineConfig} from 'astro/config'
import sitemap from '@astrojs/sitemap'
export default defineConfig({site: process.env.SITE_URL || 'http://localhost:3000',integrations:[sitemap()],devToolbar:{enabled:false},server:{host:'127.0.0.1',port:3000}})
