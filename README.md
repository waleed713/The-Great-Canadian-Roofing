# Great Canadian Roofing & Exteriors: website

## Files
- index.html: all sections, SEO tags, JSON-LD (RoofingContractor and FAQ)
- styles.css: design tokens (cream, graphite, logo orange) and responsive layout
- script.js: mobile menu, AI roof check, multi-step quote form, AI chat assistant
- logo.png, robots.txt, sitemap.xml, llms.txt

## Add the photos (img/ folder)
Download free photos from Unsplash (free to use; credit the photographer if you can). Save them with these exact names:

| File | Use | Where to look on Unsplash |
|---|---|---|
| img/hero-roof.jpg | Hero (portrait or landscape, 1200px+) | unsplash.com/s/photos/roofing |
| img/service-repair.jpg | Roof repair (16:10) | unsplash.com/s/photos/roof-repair |
| img/service-replace.jpg | Roof replacement | unsplash.com/s/photos/metal-roof |
| img/service-restore.jpg | Restoration | unsplash.com/s/photos/roof-tiles |
| img/service-siding.jpg | Siding | unsplash.com/s/photos/house-siding |
| img/service-gutters.jpg | Eavestroughs | unsplash.com/s/photos/gutter |
| img/service-windows.jpg | Skylights and windows | unsplash.com/s/photos/skylight |
| img/project-1.jpg, project-2.jpg, project-3.jpg | Recent work (4:3) | use your own project photos if you have them |

Until a file exists, its slot shows a branded gradient, so the page still looks finished.
Replace the project captions with real job details before launch.

## Before launch
1. Replace yourdomain.ca in index.html, robots.txt, sitemap.xml and llms.txt.
2. Set CONFIG.formEndpoint in script.js to your CRM or form service (Formspree, a WordPress REST route, or similar).
3. Set CONFIG.assistantEndpoint to a backend that calls the Claude or OpenAI API. The built-in assistant works without it but only answers from the keyword list.
4. Confirm the facts: years of experience (25+), "licensed and insured", financing, and office hours.
5. Replace the Google reviews link if you have a direct Google Business Profile URL.
6. Run it through PageSpeed Insights and Google Rich Results Test.

## Host it
Upload the folder to any static host (Netlify, Cloudflare Pages, cPanel). For a WordPress client, these sections can be rebuilt as an Elementor or custom theme page.
