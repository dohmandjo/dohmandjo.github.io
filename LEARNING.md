# How this site works (and why it's built this way)

A walkthrough of the decisions behind this portfolio, so you can change it confidently.

## 1. The stack: plain HTML, CSS, a little JavaScript

There's no framework, no `npm install` and no build step. GitHub Pages serves the files exactly as they are.

**Why:** a one-page portfolio doesn't need React. Fewer moving parts means nothing to break, and it loads fast.
Recruiters spend about 30 seconds on a page, so speed matters more than cleverness.
Use a framework when you have state that changes a lot, many pages that share pieces, or a team.

| File | Job |
|---|---|
| `index.html` | **Structure and content**: what's on the page |
| `style.css` | **Presentation**: how it looks |
| `script.js` | **Behavior**: the live GitHub list |

Keeping these three jobs in separate files is called *separation of concerns*. You can restyle the page without touching content, and the reverse.

## 2. HTML: semantic tags

Look at the tags used: `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`, plus headings in order (`h1` → `h2` → `h3`).
These tell browsers, screen readers and search engines what each part *is*, not just how it looks.
A `<div class="card">` looks the same as `<article class="card">`, but only the second one means something.

## 3. CSS: variables, dark mode, responsive layout

- **Custom properties** (`--accent`, `--text`, ...) at the top of `style.css` define every color once.
  Change `--accent` and the whole site changes.
- **Dark mode** is just one `@media (prefers-color-scheme: dark)` block that redefines those same variables.
- **Responsive grid:** `grid-template-columns: repeat(auto-fit, minmax(270px, 1fr))` means "as many
  columns as fit, each at least 270px wide". That gives 3 columns on a laptop and 1 on a phone, with no media query.
- `clamp(30px, 5vw, 46px)` on the headline scales the font with the screen but keeps it between 30 and 46px.

## 4. JavaScript: progressive enhancement

The featured projects are written **by hand in HTML**. The "Recently updated on GitHub" list is
**fetched live** from the GitHub API by `script.js`.

**Why split it?** The featured projects are your sales pitch, so you control every word, and they show up even if
JavaScript fails. The live list keeps the page fresh as you push new work, without you editing HTML.
If the API is down, the page shows a plain link to your GitHub instead. The page works without JS, and JS makes it better.
That's *progressive enhancement*.

Read `script.js` top to bottom. Key ideas:

1. **`fetch` + `async/await`**: request JSON from `https://api.github.com/users/dohmandjo/repos`.
   Open that URL in your browser to see the raw data the script works with.
2. **Filtering data**: `pickRepos()` is a chain of `.filter().sort().slice()`. It drops forks (course copies),
   empty repos (no `language`), featured repos and hidden ones.
3. **The DOM as a data source**: featured repo names are read from `data-repo="..."` attributes in the HTML,
   so the list never repeats a featured project and you only maintain one list.
4. **Security: `textContent`, not `innerHTML`.** Repo descriptions come from outside the page.
   With `innerHTML`, a description like `<img src=x onerror=alert(1)>` would *run*. `textContent` always treats it as text.
   This bug class is called XSS (cross-site scripting), and interviewers ask about it.
5. **Caching / rate limits**: GitHub allows 60 unauthenticated requests per hour per visitor. `sessionStorage`
   stores the response so reloading the page doesn't use up requests.
6. **Error handling**: `try/catch` puts a friendly message on the page and logs details to the console.

## 5. Running it locally

```bash
python3 -m http.server      # in this folder
# open http://localhost:8000
```

Why not just double-click `index.html`? Pages opened as `file://` have different security rules, and
some browser features (like `fetch` to other files) behave differently. Serving over `http://` matches how GitHub Pages serves it.

Debug with DevTools (Cmd+Option+I): the **Console** tab shows errors and the **Network** tab shows the GitHub API request.

## 6. Deploying

GitHub Pages publishes the `main` branch of the `dohmandjo.github.io` repo to https://dohmandjo.github.io.
Work on a branch, open a pull request, merge it into `main`, and the site updates in a minute or two.

---

## Your turn

Do these in order. Each one teaches something.

1. **Fill the yellow placeholders** (search `TODO(Joel)` in `index.html`): your bio in your own words,
   your email, your LinkedIn URL. Remove `todo` from the `class` once each one is real.
   *(Skill: editing HTML, attributes, `mailto:` links.)*
2. **Add your resume** as `resume.pdf` in this folder. *(Skill: relative links.)*
3. **Curate the live list.** It currently shows repos like `cse280-course` and 2023 practice projects.
   Decide what a recruiter should see and add names to `HIDDEN_REPOS` in `script.js`.
   Then clear the cache (DevTools → Application → Session Storage, or open a new tab) and reload.
   *(Skill: reading and changing JS, debugging with DevTools.)*
4. **Give your repos descriptions on GitHub** (repo page → ⚙ next to "About"). They appear on this site automatically.
   Repos with only a README (Airbnb Franchise Hub, Tokyo Olympics, AI Agents) were removed from the page;
   either add the code or leave them off. An empty repo that you link to hurts more than a missing one.
5. **Stretch:** show the star count next to each repo. Hint: the API gives you `repo.stargazers_count`;
   add it to the `meta.textContent` line in `repoItem()`.
6. **Ship it:** commit, push, open a pull request into `main`, merge, and check https://dohmandjo.github.io.
