# Castore Consulting — website

A static rebuild of castoreconsulting.com. Plain HTML, one stylesheet, one script —
no build step, no framework, nothing to install. Any committee member can edit it.

```
index.html                     Home
work.html                      Current projects (Autumn 2026), case studies, earlier engagements
impact-report.html             Impact Report 2025, readable online (no PDF download)
capabilities.html              Strategy (founders, VC funds), execution (GTM Track), how we work, client FAQ
partnerships.html              Partners (thinkcell, GradGuide) and an invitation to propose a partnership
people.html                    Committee, cohort stats, leadership archive
careers.html                   Why join, roles, testimonials, recruiting, FAQ
venture-capital-analyst.html   Analyst role       (old Wix URL kept)
associate.html                 Consultant role    (old Wix URL kept)
project-manager.html           Project Manager role
about.html                     Name, purpose, values, founder's letter
diversity-and-inclusion.html   DE&I commitment and demographics
contact-us.html                Contact form + committee emails
404.html                       Not-found page
assets/css/style.css           All styling
assets/js/main.js              Menu, animations, counters, contact form
assets/img/                    Images (see "Images" below)
```

## Preview locally

```bash
python3 -m http.server 8080
```

Then open http://localhost:8080.

## Deploy

Drag the folder onto Netlify (app.netlify.com/drop), or push it to GitHub and enable
GitHub Pages or Cloudflare Pages. Point `www.castoreconsulting.com` at the host.

File names match the old Wix paths, so existing links like `/about`, `/careers` and
`/associate` keep working on hosts that serve `about.html` for `/about` (Netlify,
Cloudflare Pages and GitHub Pages do this by default; on Vercel set `"cleanUrls": true`).

### On Render (`render.yaml`)
Render deploys from the GitHub repository and redeploys on every push to `main`. `render.yaml`
holds the whole setup: the build step copies only the public files (`*.html`, `robots.txt`,
`sitemap.xml`, `assets/`) into `public/`, so this README, `tools/` and `source/` (the report PDF) are never served; one
rewrite per page gives the clean Wix-style URLs (add a rule when you add a page); anything
missing shows `404.html`. Create it in Render with New → Blueprint, pick the repository, Apply.

## Things you'll update every cycle

Search the HTML files for these phrases and edit them in place:

| What | Search for | Files |
|---|---|---|
| Recruiting status | `open late January` (the grey pill: `Winter cycle` label + message) | careers, role pages, index |
| Current projects + PMs | `Autumn 2026` | index (spotlight: one tab and one panel per project, `spot-t1`/`spot-p1` and on), work (`#autumn-2026`), people |
| How-to-apply timings | `to kick-off` (the tabs count down in weeks to project kick-off, not dates, so they only change if the round's shape does) | careers |
| Application form links | `forms.gle` | the three role pages |
| Headline numbers | `data-count=` (the number animates up to this value); on Home, the "Castore in numbers" sentence | people, DE&I, index |

Status pills (`span.status`) have no dot: a quieter label (`span.st-label`, e.g. "Winter cycle") then the message, on a soft grey pill.

## Other common edits

- **Leadership team** — `people.html#leadership` (one `<li class="leader">` per person: team chip,
  role, degree, previously, fun fact) and the hero collage on `index.html`. Headshots go in
  `assets/img/leaders/` as square JPGs on a white background (~500px). The five officers with
  email links also appear on `contact-us.html`. Last year's team moves into the "Archive".
- **Project Managers** — headshots in `assets/img/pms/` (square, white background works
  best: it's tinted pale blue automatically). Each project appears three times: the card
  strip on `index.html`, the list on `work.html` and the PM grid on `people.html`.
- **Capabilities (strategy, execution, how we work)** — `capabilities.html` is the one page for clients
  (how engagements work lives here too; `partnerships.html` is only about partner organisations). In order: hero (jump links to 01–03), **01 Strategy**
  (two equal panels, `#for-founders` and `#for-funds`, with services as tag rows), the case-study carousel,
  **02 Execution** (the GTM Track as the blue block, `#gtm-track`: Strategy and Execution bars with three
  links between them, then three points), **03 How we work** (`#how-we-work`: team roles, the four phases, and the
  two project cycles at `#timing`), track-record numbers, the client FAQ (`#faq`) and a closing call to
  action. The home page's blue "What we do" block mirrors the structure. Remove the `<span class="badge">New</span>` labels once it's no longer new.
- **Impact report** — `impact-report.html` shows the report as swipeable slides (the PDF is only
  the source for the slide images; it isn't linked for download). Each page exists in three sizes: `assets/report/hd/` (2880px, for large and
  Retina screens), `assets/report/` (1440px, for phones and regular screens) and
  `assets/report/thumbs/` (480px). The browser picks the right one automatically. For next year's
  report: export the PDF, put it at `source/castore-impact-report-2025.pdf` (or rename it and
  update the links), then on a Mac run these from the site folder to regenerate the slide images:

  ```bash
  osascript -l JavaScript tools/render-report.js "$PWD/source/castore-impact-report-2025.pdf" "$PWD/assets/report/hd" 2880 0.8
  osascript -l JavaScript tools/render-report.js "$PWD/source/castore-impact-report-2025.pdf" "$PWD/assets/report" 1440 0.86
  osascript -l JavaScript tools/render-report.js "$PWD/source/castore-impact-report-2025.pdf" "$PWD/assets/report/thumbs" 480 0.86
  ```

  Update the page titles in `impact-report.html` if the contents or page count change.
- **Alumni logos** — the three drifting rows on `index.html` and `careers.html`: plain navy logos
  with no cards or shadows, as on sanalabs.com. Each logo is an `<li class="logo">` with a PNG from
  `assets/img/logos/navy/` and a display size (`--w`, `--h`) chosen so every logo has roughly the
  same visual weight. Hovering a logo fades in the original, in colour, from `assets/img/logos/`
  (fetched on first hover, in `main.js`). To add one, put the original PNG (transparent or on
  white) in `assets/img/logos/`, run `python3 tools/navy-logos.py` (it makes the navy copy and turns
  a white background see-through so the hover doesn't show a white box), then copy an existing
  `<li>` into **both** lists of the row (the second list makes the loop seamless; keep its
  `alt=""`). On Home a pause button above the rows stops the drift (`editorial.js`). The logo row under the home hero
  still uses the originals in `assets/img/logos/`.
- **Case studies** — full write-ups (photo, three result figures) live at `work.html#case-studies`; the
  "Selected work" carousels on `index.html` and `capabilities.html` show the same six as slides.
  Older work sits in `work.html#earlier-engagements` as compact cards (`li.past`: sector chip, anonymised
  description, title, the client's question, tags and a "Scope" toggle). Copy one `li.past` to add another.
  Keep every case anonymised: the FAQ promises it.
- **Photo collage** — the floating leadership collage at the top of `people.html` (each face links to
  its card, `#lead-<name>`) is a list of
  `<figure>`s; each sets its position (`--x`, `--y`), width (`--w`), aspect ratio (`--ar`)
  and parallax speed (`data-speed`). Swap the `src` to change a photo.
- **Navigation / footer** — repeated at the top and bottom of every page. Use
  find-and-replace across all `.html` files so they stay identical. The top bar is Capabilities ⌄ |
  Case studies ⌄ | About ⌄ | Careers ⌄: each ⌄ item (`li.has-panel`) opens a full-width panel with one
  list of links and a picture card (`a.nav-featured`); on phones the panels become expandable lists.
  Keep each list to one logic, with every page in exactly one menu: Capabilities = what clients hire
  us for, then how we work; Case studies = current projects (`work.html#autumn-2026`), then
  past work (`work.html#case-studies`); About = who we are, what we run and who we work with (Events and Partnerships live here);
  Careers = why join, the three roles, how to apply. The menu for the page you're on carries
  `is-current` (shown in blue) and its link carries `aria-current="page"`.
- **Events** — the "Programming, all year round" cards on `about.html#events`, between the
  `<!-- events:start -->` and `<!-- events:end -->` markers, newest first. To add one: save the first
  slide of the Instagram post (the Canva export, 4:5) as `assets/img/events/<name>.jpg` at 800px wide,
  copy an `li.event`, and change the image, date, title, one-line summary and the link to the post.
- **Home hero cards** — on screens 1200px and wider, nine tilted cards float around the headline
  (`index.html`, `nav.float-layer`), one per page in the top bar (Diversity & inclusion aside) plus SU
  membership. Each card's inline style places it: `--l` or `--rt` (left or right edge) and `--t` (top),
  both as % of the hero; `--r` = tilt; `--z` = how far it drifts with the pointer. They rest grey at 30%
  opacity (`.fl` in `style.css`) and come forward in colour on hover. The hero, cards and logo row
  are sized to fit one screen so the logos show on landing; short screens get smaller cards (`--s`).
  Phones show the hero without the cards.
- **Small delights** (`main.js`, "Small delights"; styles under "Small delights" in `style.css`):
  - *High-five the team*: a paw button at the end of each case study on `work.html`. It bounces, shows "+1" and
    scatters paw prints; the count is kept on the visitor's own device only.
  - *Contact form*: when a message sends, paw prints and twigs burst from the button and the note reads "the beavers
    are on it".
  - *Page transitions*: pages cross-fade with the header held still, in browsers that support it.
  - *Who leads it*: hover (or tab to) the home hero's "Now advising" pill for a small card with that project's
    Project Manager (photo, name, where they were before, any promotion), read from the projects spotlight lower down
    the home page. The pill pauses its rotation meanwhile.
  - *Selected text* is white on Castore blue.
  - *Tab title*: switch tabs and the title reads "Come back, the beavers miss you".
  - *Email links* also copy the address, with a small "Email copied" note.
  - *Footer clock*: London time and what the beavers are probably doing (lectures, library, asleep…). Around key
    moments it says something else instead: edit `MOMENTS` in `main.js` (month-day windows, every year). LSE's 2026/27
    term dates weren't published when this was written, so check them against info.lse.ac.uk/current-students/term-dates.
  - *Seasonal beaver*: the logo beaver wears a Santa hat in December, a mortarboard in July and a scarf in October and
    November (`OUTFITS` in `main.js`; positions under `.brand-outfit` in `style.css`).
  - *Tip of the hat*: hover the LSE mark beside the logo and it turns LSE red (#E0112B, taken from the logo on
    lse.ac.uk) while the beaver bows towards it and lifts its hat (`brand-bow` and `brand-doff` in `style.css`).
  - *Stats*: hover a number and it counts up again with a bounce; a stat with `data-stars` fills five stars. On Home
    the numbers sit in the "Castore in numbers" sentence (`.ed-count`); point at "97% five-star" and the five stars
    pop up above it in a small white pill.
  - *"Which role fits you?"*: three questions on Careers (`[data-role-quiz]`) that point to Analyst, Consultant or
    Project Manager; a tie goes to the answer about which part of a project sounds most like you.
  - *Scroll-lit statement* (not used on any page right now): a paragraph with `data-scroll-words` and the `.statement`
    class (or `.ed-voice` on pages in the editorial design) starts faded and lights up word by word as it scrolls up
    the screen, then any `.scribble` underline inside it draws in. It is pure CSS (scroll-driven animations) and runs
    on screens wider than 860px; phones, browsers without it, and visitors who prefer reduced motion get the usual
    fade-in.
  All of them calm down or switch off for visitors who prefer reduced motion.
- **Applications countdown** — each "Winter cycle" pill (careers, home, the three role pages) carries
  `data-opens="YYYY-MM"` and counts down in months ("Applications open in 2 months", then "next month"). From the
  opening month on it shows its own written text again, so when applications open, update the pill text and the
  apply buttons, and set next cycle's month.
- **404 page** — "This page got gnawed": a bitten sheet listing the pages that are still standing, with the beaver
  chewing at it (`404.html`, styles under `.gnawed`). Its links start with `/` because it is served at any address.
- **Console note** — anyone who opens the browser's developer tools sees a beaver and a "come and join us" link
  to Careers (`main.js`, "A note for anyone who opens the browser's developer tools").
- **Back-to-top ring** — added to every page by `main.js` ("Back to top: a reading ring"; styles under `.to-top`).
  It appears bottom-right once you're a screen down, its blue ring fills with reading progress and the arrow turns
  into the beaver at the end of the page. It bounces in and springs a little as you scroll (as on sanalabs.com);
  reduced-motion settings switch the movement off.
- **Beaver cursor and paw prints** — the cursor images are `assets/img/cursor-beaver*.png` (rules at the
  end of `style.css`). On computers with a mouse or trackpad the beaver leaves faint paw prints
  (`main.js`, "Paw-print trail"): grey at 15% opacity (white over dark areas), one every 26px, each
  lasting 0.8s. Tune `OPACITY`, the colours, `STEP` and `LIFE` there. Off on phones, for visitors who
  prefer reduced motion, and inside form fields.
- **Contact form** — sends through Formspree (form "Castore website contact", endpoint
  `https://formspree.io/f/xljbqgde`; free plan: 50 submissions a month). Without an endpoint it would fall
  back to opening the visitor's email app addressed to castoreconsulting@lsesu.org. To change forms:
  put the form's endpoint in both `data-endpoint` and `action` on the `<form>` in `contact-us.html`,
  and remove `enctype="text/plain"`. The script sends the visitor's address as `email` (Formspree's
  reply-to), fills `_subject` as "[Enquiry type] Subject", and keeps the `_gotcha` spam trap. If test
  messages don't arrive, turn off reCAPTCHA in the form's Formspree settings, and keep the
  Referrer-Policy in render.yaml (Formspree marks submissions without a referrer as spam).

## The editorial redesign (Home first)

Home keeps the original hero (centred headline, floating cards, rotating sector, logo row) and the site's heading
style (a blue kicker and an `.h2` with a blue second half), but its sections underneath are in an editorial style
after AKQA and Big Human: a big lead statement, the current projects as a spotlight, facts written as a sentence, the
Impact Report cover, capabilities as rows, a quote over a photo, the four phases, and the roles as tiles. The case
studies stay in the original swipe carousel, with tags under each case, just after the current projects.

- **Files:** `assets/css/editorial.css` and `assets/js/editorial.js`, loaded after `style.css` and `main.js` on Home only.
  Every class starts with `ed-`, so nothing changes on the other pages.
- **Building blocks:** `ed-lead` (the "largest strategy consulting club at LSE" statement), `ed-numbers` (the "Castore in numbers" sentence), `ed-report` (the report cover beside its
  summary), `ed-rows` (capabilities), `ed-spot` (current projects: a list of tabs beside a blue panel per project), `ed-pq` (quote over a photo), `ed-phases`,
  `ed-tiles` + `ed-tile` (roles; `ed-tile--gtm` is the blue GTM Track tile), `ed-tags`, `ed-link` and `ed-btn`
  (arrows: `<span class="ed-arr" aria-hidden="true"><i>→</i></span>`).
- **Motion** (`editorial.js`; all of it off for visitors who prefer reduced motion, and hover effects only with a mouse
  or trackpad, with the same states on keyboard focus): capability titles rise in word by word; the role tiles lift and
  open their tasks; the projects spotlight moves to the next project every 6.5 seconds while on screen (a blue bar
  under the chosen title shows the time left; it holds while hovered, while keyboard focus is inside, or when paused;
  arrow keys move between projects and phones can swipe the panel); capability rows slide and their
  number fills; links draw a blue underline; a blue "Read the case" tag follows the cursor over case photos
  (`data-ed-tag`); the figures in "Castore in numbers" bounce and count again on hover, and five stars pop up over
  "97% five-star"; a navy "Got a hard problem? | Work with us" pill rises once you pass the hero and hides at the footer.
- **Pause buttons:** anything that moves on its own for more than five seconds has one (WCAG 2.2.2): the hero rotation
  with its logo swap, the projects spotlight, and the alumni logo rows.
- **Browser support:** page transitions (in `style.css`) run in Chrome and Safari; other browsers simply load the page.
  Reveals use IntersectionObserver, so they work everywhere.
- **Next pages:** Work, Careers, then Capabilities, About and People.

## Design system (in `style.css`)

Light, editorial layout modelled on sanalabs.com/careers, in Castore's Instagram brand.

- Colours: navy `--navy` (#1a2f54) for headlines and the footer, electric blue `--blue`
  (#1f47eb) for accents, buttons and one bold "feature" block per page (`class="feature"`),
  plus the consultant/analyst tints `--blue-2` and `--blue-3` from the recruiting posts.
- Type: **Georgia** (bold) for headlines, statements and accents — falling back to the
  look-alike web font Gelasio on devices without Georgia — **Inter** for body text, and
  **Caveat** for the handwritten dates and notes.
- Brand touches: `<span class="brush">` is the blue highlighter swipe; `.scribble` is the
  hand-drawn underline; `.hl` colours a word blue.
- Layout: a 12-column grid. `class="gc" style="--s:4;--w:6"` means "start at column 4,
  span 6". Everything stacks to one column on phones.
- Separators in short meta lines (kickers, captions, footer) are a pipe with spaces, `Autumn 2026 | In progress`,
  never a middle dot.
- Motion respects the visitor's "reduce motion" setting, and the site still renders in
  full if JavaScript fails to load.

## Images

- Project Manager headshots and recruiting details come from the Autumn 2026 Instagram posts.
- Alumni-employer logos come from the "Life after Castore" page of the 2025 Impact Report.
- Committee and testimonial headshots, LSE building photos and case-study images come
  from the 2025 Impact Report. The case-study images look like stock photography — check
  the licence covers web use.
- The beaver logo, favicon and the older team photos in `assets/img/team/` come from the
  previous Wix site.

### The GTM Track diagram (`capabilities.html#gtm-track`)
Two bars (`.lane-bar`) with an example under each, and between them three links (`ul.lane-links`) showing
how the workstreams feed each other: `li.is-down` (↓) for strategy shaping execution, `li.is-up` (↑) for
execution feeding back. Keep each link short (under ~45 characters) so the three fit on one row on a
1280px laptop; below that they stack. Update the two examples each cycle and keep the client anonymous.

### The GTM Track on Careers (`careers.html#gtm-track`)
A tinted panel under the role cards: what GTM students do on the left, two GTM students' quotes on the right
(`.gtm-voice`). The menu and footer link "GTM Track" points here. Headshots live in `assets/img/people/`
(square, about 300–480px). For a quote with no photo yet, use initials in place of the `<img>`:
`<span class="who-mono" aria-hidden="true">AB</span>`. Keep clients anonymous in the quotes.

### Partnerships (`partnerships.html`)
Kept brief on purpose: a hero, one card per partner (`ul.partners > li.partner`: logo, one or two sentences,
link to their site) and an "Open to partnerships" call to action that opens the contact form with
Partnerships preselected. To add a partner, copy an `li.partner`. Logos live in `assets/img/partners/`
(from each partner's own website); give a one-line wordmark `class="is-wide"` and a stacked one `class="is-stacked"`.

### Opening and closing applications (role pages)
`venture-capital-analyst.html`, `associate.html` and `project-manager.html` each end with an apply block.
While recruiting is closed it shows "Application form opens in late January" (`span.btn--closed`), and the
Google Form link sits in the HTML comment right before it. To open applications, swap the span for that
link, and update the status pill above it ("Winter cycle | Applications open late January").

### Link previews (LinkedIn, WhatsApp, iMessage…)
Every page's `og:image` is `assets/img/share-logo.png` (1200×630: white beaver and wordmark on
navy). `og:url`, `og:image` and the canonical tags all use https://www.castoreconsulting.com/.
LinkedIn caches previews: paste a URL into linkedin.com/post-inspector to refresh it.

### Domain
castoreconsulting.com is registered at Squarespace Domains (renews 13 March 2027), using Squarespace's
nameservers: an A record `@` → `216.24.57.1` and a CNAME `www` → `castore-consulting.onrender.com`.
Render serves `www.castoreconsulting.com` as the main address and redirects the bare domain to it.
Render's own address, castore-consulting.onrender.com, stays live and forwards visitors to the same page on
www.castoreconsulting.com (back on since 3 December 2026). The forward is this line, straight after
`<meta charset="utf-8">` on every page. It only forwards once the domain loads for that visitor, so anyone whose
network still has an old address for the domain stays on the onrender copy. To stop forwarding, delete it
(and the comment above it) from every page:

```html
<script>(function(){if(!/\.onrender\.com$/.test(location.hostname))return;var t=new Image();t.onload=function(){location.replace("https://www.castoreconsulting.com"+location.pathname+location.search+location.hash)};t.src="https://www.castoreconsulting.com/assets/img/favicon.jpg?check="+Date.now()})()</script>
```

### Home hero (rotating sector word)
`index.html` opens with "Catalysing the next generation of unicorns in [EdTech]". The highlighted word
cycles every 2.6 seconds, and the pill above it shows a live project in that sector, linking to it on the
Case studies page. Edit the hidden list `<ul hidden data-rot-items>` in the hero: each `<li>` has
`data-word` (the highlighted word), `data-label` ("Now advising" for current projects, "Advised" for past
work), `data-href` (the project or case-study link) and its text (the pill). Keep words short (≤ 11 letters)
so the headline never reflows. Update it each
cycle with the new projects. Visitors who turn off motion see the first item only.
Under the buttons, a row of alumni-employer logos ("Castorians have gone on to") swaps one logo every 2
seconds, as on sanalabs.com: 7 shown (3 on phones), the rest wait in `<ul hidden data-logo-pool>`. Copy
logos (and their `--w`/`--h` sizes) from the alumni rows lower on the page.
A small pause button at the bottom right of the hero stops both the rotating sector and the logo swap (`editorial.js`;
`main.js` checks for `.is-paused`), as accessibility guidelines ask for anything that moves on its own.
The line "The largest strategy consulting club at LSE…" now opens the section under the hero (`.ed-lead`), as a big
statement with its two claims in bold, on its own.

### People page fun facts
On devices with a mouse, each leadership card's `.fun` line ("Fun fact: …" / "Ask me about: …") is hidden
and pops up as a handwritten bubble over the photo on hover, keyboard focus, or when reached from the
collage. On phones it shows under the name as normal. Just edit the text in each card's `<p class="fun">`.
