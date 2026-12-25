# Roadmap
- [x] Clip rotating tasbih ring and verify nonzero/persisted counts at 360/390px
- [x] Remove always-visible ayah hearts; retain tap-menu favorites
- [x] Supabase user settings, reading/adhkar/tasbih state + private RLS and cached batched synchronization
- [x] Explicit settings confirmation, including reciter; no automatic draft application
- [x] Selectable offline Quran text/audio downloads and storage management
- [x] Real profile identity/avatar and account controls
- [x] First-name-only home greeting
- [x] Review prayer methods, coordinates/timezone; no official Abu Hammad timetable row was found, so no official comparison is claimed
- [x] Verify canonical export URL and improve resolution
- [x] Present three 2160px verse-image design alternatives with exact corpus text
- [x] Prepare stronger modern verse-image alternatives; owner rejected first ornate-frame set
- [x] Apply approved dark-stone verse-image layout permanently; verified short/long Quran text, 2400px download and color-only choice on mobile/desktop
- [x] Differentiate typography across new image alternatives and use clear hierarchy between verse, title, reference and branding
- [x] Replace the displayed website in generated ayah/hadith/prayer/asma images with https://nooralfurqan.app
- [x] Verify fresh branded ayah/hadith/prayer/asma image exports in the running app
- [x] Sweep shared hadith, Arabic displays, GPS city, Quran navigation/favorites, tasbih layout and offline rules across current consumers; preserve stored records and unrelated settings/permissions
- [x] Create the explicitly requested new email test account with a strong generated password; no existing/admin account used
- [x] Confirm test account with supplied one-use code and verify its identity; no requester/admin session used
- [x] Verify selected reciter, persisted tasbih count and profile across independent 390px/360px contexts; no browser errors
- [ ] Scheduled push delivery — blocked: hosted CRON_SECRET_TOKEN is missing; existing settings synchronization/messaging audio needs separate work, no settings/permissions changed
- [x] OTP screen: hide form, 60s resend, 5 sends / 6h per device
- [x] Mushaf next/prev direction, 404 for invalid page, juz browsing
- [x] Asma sheet rounded, hadith chips overflow
- [x] Arabic digits in prayer card/player, Arabic GPS city
- [x] Tasbih custom dhikr, daily goal, stats saved in Supabase
- [ ] Google sign-in — blocked: enable Google provider in Supabase dashboard
- [x] Heart (favorite) button in reader and mushaf
- [x] Installable app + guarded offline support, Quran corpus and Arabic fonts cached
- [x] Published offline end-to-end check on December 6: fresh 390px Chromium context registered /sw.js, then home/Quran/tasbih/azkar/previously opened surah 18 reopened offline with 200 responses and no page errors; native home-screen installation was not tested
- [x] Tasbih zero flash and dark header strip: saved count restored and header checked in both themes
- [x] Verify original hadith fields and separate matn/commentary/narrator
- [x] Finish Arabic digits in dates, prayer countdown, volume, mushaf, hadith, favorites
- [x] Fix Arabic GPS city in cached and newly detected locations
- [x] Support direct /juz/:id links
- [x] Check tasbih overflow across page states, 320–1280px, light/dark, long custom dhikr

## SEO and deep links
- [x] TanStack server rendering; original five protected routes preserved (no account impersonation)
- [x] True 404 for invalid surahs/pages/unknown paths; Arabic noindex 404; legacy/numeric/trailing-slash redirects
- [x] Runtime Quran content in server HTML for all surah/page routes; Arabic route metadata, canonicals and BreadcrumbList
- [x] Ayah and mushaf paths, invalid-ayah fallback, query city override and transient reciter selection
- [x] Split sitemaps: 114 surahs, 604 mushaf pages, public sections; no invented lastmod; robots updated
- [x] 114 distinct 1200x630 surah sharing cards, 134 KB maximum
- [x] 128 tests pass; 36/36 HTTP route probes pass; mobile ayah scroll/fallback, Quran without JavaScript, hydration without errors
- [ ] Finish 140–160-character descriptions and original editorial introductions for all sections/surahs
- [ ] Dedicated category/hadith/story detail paths and verified text content
- [ ] Verify autoplay fallback with real audio, city override across saved locations, and route URL updates while reading
- [ ] Published HTTP/cache/performance checks, Rich Results validation and Search Console submission — pending publication and verified nooralfurqan.app access
- [ ] Optional indexed city/recitation pages and AudioObject — awaiting owner decision
- [x] Restore offline app-shell support removed by the standard migration; live offline navigation verified December 6, downloaded scripture/audio stores remain intact

## December SEO follow-up
- [x] Submit live sitemap to the owner's selected Domain property and inspect the three requested URLs: all unknown to Google on December 4
- [ ] Request indexing — Google connector only reads the index; owner must use Request indexing in Search Console
- [ ] One-week indexing report — recheck due December 11; automatic delayed chat delivery is unavailable
- [x] Preserve existing /juz/* redirects as explicitly selected by owner
- [x] Verify ayah 10 centering/highlight, invalid-ayah notice, chosen reciter autoplay and blocked-autoplay fallback in Chromium
- [ ] Rich Results Test — Google requires a signed-in browser; no account impersonated
- [x] Prepare authoritative sitemap lastmod and offline app-shell restoration without touching Firebase messaging or saved downloads
- [x] Publish approved update and verify generated /sw.js, offline home/tab navigation and live sitemap lastmod on December 6; 734 URLs carry reviewed 2026-12-02 dates
- [x] Verify live CDN-Cache-Control: public HTML s-maxage=3600 (prayer 300), stale-while-revalidate=86400; browser Cache-Control remains hosting-controlled no-cache; invalid routes return 404/private no-store and /juz/1 stays 301
- [ ] Confirm actual edge cache reuse — CDN-Cache-Control is present, but live responses expose no cache hit/age signal proving the hosting edge honors it

## December 6 reports
- [x] Verse-of-the-day and other in-app ayah links open the verse instead of "الآية غير موجودة"
- [x] Redesign the missing-ayah notice
- [ ] Google indexing of /surah/18 and /surah/18/12 — live pages are indexable; Search Console reading is now unavailable (tool targets the retired noor-alfurqan.com); owner must request indexing
- [x] Owner chose to list all 6236 single-ayah pages: sitemap-ayahs.xml added to the sitemap index (not yet published)
- [ ] Ayah pages still have no crawlable in-page links; discovery relies on the sitemap

## December 7 application review
- [x] Replace app logo with the supplied image, including installed-app icons
- [x] Expand home with existing sections; remove the More shortcut; use a meaningful adhkar icon
- [ ] Refine adhan preview and download notices
- [ ] Clear deep-link verse highlight when another verse is played; keep player close/collapse controls accessible
- [ ] Group notification history by existing notification categories
- [ ] Add one-action full Quran text download and show all download types in Downloads
- [ ] Verify available tafsir sources and remove Tantawi entirely
- [ ] Review all Asma content against the supplied Qawaid al-Muthla book — list done; evidence added Dec 10, owner review of hadith sources pending
- [ ] Diagnose mobile layout after registration — temporary-account signup test authorized by owner
- [x] Replaced Firebase notification code with local notifications plus optional Node.js sender; no additional hosting connected

## December 10 requests
- [x] Asma page: collapse intro behind "عرض المزيد"; name dialog shows meaning plus verses (each opens in the mushaf) or hadith
- [x] Home: show 8 sections with "عرض المزيد/عرض أقل"; hide empty default wird/stats cards — owner confirmed

## Admin command center
- [x] Supabase support, broadcasts, analytics, audit and protected administrative RPCs
- [x] Admin dashboard: overview, users, timed bans, roles, support, targeting, banners and audit
- [x] User support chat, private attachments, unread badges and targeted in-app inbox
- [x] Lightweight public-page views and country preferences
- [x] Verify permission/ban rules and browser flows; no existing/admin account impersonation
- [x] Verify real temporary-account sign-in at 360/384/390px; fix admin intrinsic grid overflow, home remains mobile-width (native browser desktop-mode toggle cannot be controlled by the app)
- [x] Fix missing home icons for downloads, ruqyah, hadith, lessons and prayer

- [ ] Background push for admin broadcasts — queue code ready; not activated because owner rejects additional hosting

## Custom notifications
- [x] Own Node.js sender code + encrypted Web Push and event-driven indexed queue, Firebase SDK and four deployed notification functions removed
- [x] Location-based timing rules: actual coordinates, location timezone and saved/recommended country method; no fabricated default city
- [x] Replace client registration/settings/test flow and preserve offline worker
- [x] 12 rule tests and real temporary-account enable/test/refresh/disable flow passed; temporary account removed
- [ ] Closed-app Node.js delivery — not activated: owner rejects additional hosting; local open-app delivery works

- [x] Owner rejected Railway/any additional hosting: retain local notifications while app is open; do not connect external infrastructure
- [x] Google indexing report reviewed (6.03K not indexed / 943 indexed): live site serves index/follow + self canonicals on public pages, noindex only on private/search/404; www and lovable.app copies canonicalize to nooralfurqan.app; no code fault found. Per-URL lists are not readable from here (December 23: connection is linked; API does not expose exclusion example lists)

- [x] Live home, Quran, surah 18 and ayah 18:12 return index/follow with no X-Robots-Tag; screenshot-specific Google URLs remain unknown

## December 22 audit
- [ ] Review selected sc-domain:nooralfurqan.app Search Console; exclusion example exports await owner (API lacks report lists)
- [x] Fix dark contrast, font slider direction, daily hadith consistency/preview, player overlap
- [x] Fix four page titles, three legacy story redirects, hydration mismatch and accessibility labels/targets, Pro typo
- [x] Verify 384px/1280px light/dark, whole-word rules, daily consistency/reload, player expand/collapse; no hydration errors

- [x] Read selected Domain property: home and Quran indexed; ayah 18:12/settings unknown; www last crawled August 18 with 4xx, currently HTTP 200; sitemap.xml has zero errors
- [ ] Remove erroneous homepage-as-sitemap entry — review-only external finding; awaiting approval, correct sitemap preserved

## Admin offering controls
- [x] Add secure saved controls for home shortcuts, Pro visibility, benefits, prices and discount
- [x] Keep Pro subscription closed; verify public display on mobile/desktop, validation and editor interactions (no admin account used)

## Full live-site review — December 24
- [ ] Prayer city selection, manual cities, method consistency and header location
- [ ] Azkar progress and resume; company email signup and confirmed username allocation
- [ ] Guest admin navigation freeze and shared hydration review
- [ ] Hadith service resource use, truthful errors, shared icon, chips and bottom spacing
- [ ] Dialog close placement, local theme preview and unobstructed saving
- [ ] Reading time and daily stats, download inventory, ayah deep link and guest favorites
- [ ] Reproduce mobile/desktop switching — awaiting owner screen recording
