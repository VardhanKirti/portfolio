# Kirti Vardhan's Portfolio

A personal portfolio for Kirti Vardhan, an AI engineer working on LLM applications, multi-agent systems, and retrieval-augmented generation. It includes professional experience, a GitHub contribution calendar, a featured project, technical skills, credentials, and a downloadable résumé.

[Live portfolio on GitHub Pages](https://vardhankirti.github.io/portfolio/)

## License and content rights

The [MIT license](LICENSE) covers the original software code. The [content and license scope notice](NOTICE.md) explains the separate terms for portfolio content, media, and third-party work. Crawlers that honor the site's robots directive are asked to keep the page out of search results. People can still visit through the direct URL.

## Run locally

Serve this folder at the root of a static HTTP server. No dependency installation or build step is required.

```powershell
python -m http.server 8766 --bind 127.0.0.1
```

Open [the local portfolio](http://127.0.0.1:8766/) or go directly to [Experience](http://127.0.0.1:8766/#experience).

## Deployment

The [Pages workflow](.github/workflows/pages.yml) deploys the static site on pushes to `master`, on a 15-minute schedule, and when run manually. Asset links are relative so the site runs both locally and under the `/portfolio/` path.

### How the contribution count updates

1. [The calendar script](scripts/update_contributions.py) reads the rolling last year and each calendar year via GitHub GraphQL when the contribution token is configured, or from the public profile otherwise. It validates dates, daily counts, and totals and retries individual periods.
2. If a scheduled refresh fails, the workflow warns and keeps the published site. Pushes and manual deployments try to reuse the last valid snapshot with its original timestamp. If neither source is available, the site links to GitHub.
3. The Experience section reads the snapshot when it opens and rechecks it every five minutes while the tab is visible. Its **Last synced from GitHub** line shows when the current snapshot was captured.

**Last year** matches the rolling period on the GitHub profile. Select a year such as **2026** to see the January–December total. To refresh immediately, open [the workflow in GitHub Actions](https://github.com/VardhanKirti/portfolio/actions/workflows/pages.yml) and select **Run workflow**. Scheduled Actions can run later than their nominal time, and GitHub can disable them after 60 days of repository inactivity. [GitHub Actions schedule documentation](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule)

To fetch contribution data for the local preview, run `python scripts/update_contributions.py VardhanKirti 2022 contributions.json` from the repository root.

## Update content

- [assets/profile.js](assets/profile.js) contains the profile, experience, project, credentials, skills, and contact links.
- [index.html](index.html) contains the page title, description, favicon links, and social preview metadata.
- [KirtiVardhan-Resume.pdf](KirtiVardhan-Resume.pdf) is the file served by the Résumé link.

## Time-of-day themes

The site uses each visitor's local clock. It picks a theme on load and checks again at each minute boundary and when the visitor returns to the tab.

| Theme | Local time | Palette |
| --- | --- | --- |
| Peachlight Dawn | 06:00–11:59 | Mist blue and soft peach |
| Sage Valley | 12:00–15:59 | Muted sage and sky blue |
| Amber Horizon | 16:00–17:59 | Amber and plum |
| Silver Midnight | 18:00–05:59 | Moonlit indigo and slate |

Edit the schedule and hero images in [assets/daylight.js](assets/daylight.js) and the palettes in [assets/daylight.css](assets/daylight.css). The site loads the current hero image first and decodes the next image before crossfading at a time change. Visitors who prefer reduced motion see an immediate image change.

The line above the hero displays the active theme and the visitor's local time in 24-hour format, including seconds. It reads the device clock on every tick and resynchronizes immediately when the visitor returns to the tab.

## Implementation

- **Stack.** HTML loads the original React and ReactDOM 18.3.1 production JavaScript and compiled Tailwind CSS. The deployment contains the compiled bundle. The original authoring files and source maps were unavailable, so the original choice of JavaScript or TypeScript is unverified.
- **Navigation.** The fixed header uses native fragment links and CSS smooth scrolling. Experience, Work, Skills, Contact, and Back to top all stay on the same document. Its résumé links to the local PDF.
- **Hero.** The original image scales from 1.12 to 1 and brightens over 2.8 seconds. Scroll moves the artwork down at 35% of scroll distance and the text up at 12%, fading the text across the first 75% of the hero height. Two Canvas 2D layers draw birds and cursor-responsive particles.
- **Reveals.** Elements reveal once when they enter the viewport's upper 92%. The Web Animations API staggers each heading character from a blurred, skewed position, grows heading rules from the left, and brings body content up 18 pixels as it fades in. CSS handles hover transitions and the link underline. The animation code checks the system's reduced-motion preference.
- **Experience.** The GitHub contribution calendar switches between the rolling last year and individual calendar years.
- **Contact.** A Canvas 2D layer draws stars and meteors. The flag animation moves strips of the original transparent artwork, with pointer interaction on supported viewports.
- **Assets.** The reference design supplies the fonts, hero art, and prayer-flag art. The Work section shows the Skyescraper Properties dashboard. The favicon and social preview use Kirti Vardhan's branding, and the résumé link serves his supplied PDF.


