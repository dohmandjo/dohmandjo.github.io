// script.js: adds a live "Recently updated on GitHub" list to the page.
//
// Progressive enhancement: the page is complete without this file.
// If JavaScript is off or the GitHub API fails, visitors still see the
// featured projects and a plain link to the GitHub profile.

const GITHUB_USER = "dohmandjo";
const MAX_REPOS = 6;

// Repos that should never show up in the list (exact names).
// Featured projects are skipped automatically (see featuredRepoNames below).
const HIDDEN_REPOS = new Set([
  "dohmandjo.github.io", // this website
  "old-site-2022",
  "HelloWorld",
  "Projects-01",
  "pythonGamers",
]);

// School projects: hide every repo whose name starts with "cse" (any case).
const HIDDEN_PATTERN = /^cse/i;

// Read the repo names of the featured cards from the HTML (data-repo="..."),
// so a project is never listed twice and there is one place to edit.
function featuredRepoNames() {
  const cards = document.querySelectorAll("[data-repo]");
  return new Set(Array.from(cards, (card) => card.dataset.repo));
}

// GitHub allows 60 unauthenticated API requests per hour per visitor.
// Caching the answer for the browser session keeps us far below that.
async function fetchRepos() {
  const cacheKey = `repos:${GITHUB_USER}`;
  const cached = sessionStorage.getItem(cacheKey);
  if (cached) return JSON.parse(cached);

  const url = `https://api.github.com/users/${GITHUB_USER}/repos?sort=pushed&per_page=100`;
  const response = await fetch(url, {
    headers: { Accept: "application/vnd.github+json" },
  });
  if (!response.ok) throw new Error(`GitHub API returned ${response.status}`);

  const repos = await response.json();
  sessionStorage.setItem(cacheKey, JSON.stringify(repos));
  return repos;
}

// Decide which repos are worth showing to a recruiter.
function pickRepos(repos) {
  const skip = featuredRepoNames();
  return repos
    .filter((repo) => !repo.fork)        // course copies, not my work
    .filter((repo) => !repo.archived)
    .filter((repo) => repo.language)     // no language = empty repo
    .filter((repo) => !skip.has(repo.name) && !HIDDEN_REPOS.has(repo.name))
    .filter((repo) => !HIDDEN_PATTERN.test(repo.name))
    .sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at))
    .slice(0, MAX_REPOS);
}

// "AI_Math_game" -> "AI Math game"
function prettyName(name) {
  return name.replace(/[-_]+/g, " ").trim();
}

function formatDate(isoString) {
  return new Date(isoString).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
}

// Build one <li> with createElement + textContent, never innerHTML:
// repo descriptions come from outside this page, so they are treated as text.
function repoItem(repo) {
  const li = document.createElement("li");
  li.className = "repo";

  const link = document.createElement("a");
  link.href = repo.html_url;
  link.textContent = prettyName(repo.name);

  const meta = document.createElement("span");
  meta.className = "repo-meta";
  meta.textContent = `${repo.language} · updated ${formatDate(repo.pushed_at)}`;

  li.append(link, meta);

  if (repo.description) {
    const desc = document.createElement("p");
    desc.textContent = repo.description;
    li.append(desc);
  }
  return li;
}

async function showRecentRepos() {
  const list = document.getElementById("repo-list");
  const status = document.getElementById("repo-status");
  if (!list) return;

  try {
    const repos = pickRepos(await fetchRepos());
    if (repos.length === 0) {
      status.textContent = "No other public repositories yet.";
      return;
    }
    list.replaceChildren(...repos.map(repoItem));
    status.hidden = true;
  } catch (error) {
    console.error(error);
    status.textContent = "Couldn't load repositories from GitHub right now.";
  }
}

showRecentRepos();
