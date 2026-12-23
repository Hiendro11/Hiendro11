import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { branchCommits, fetchActivity, recentCommits } from './activity.mjs';
import { fetchAvatar } from './avatar.mjs';

const page = 'pageInfo { hasNextPage endCursor }';
const languageFields = `edges { size node { name } } ${page}`;
const branchFields = `
  ${page}
  nodes {
    name
    target {
      ... on Commit {
        history(first: 8) {
          nodes { oid messageHeadline committedDate author { name user { login } } committer { name user { login } } }
        }
      }
    }
  }`;
const branchQuery = `
  query MoreBranches($id: ID!, $after: String!) {
    node(id: $id) {
      ... on Repository {
        refs(first: 20, after: $after, refPrefix: "refs/heads/") { ${branchFields} }
      }
    }
  }`;
const profileQuery = `
  query Profile($login: String!, $after: String, $first: Boolean!) {
    user(login: $login) {
      followers @include(if: $first) { totalCount }
      contributionsCollection @include(if: $first) {
        totalCommitContributions
        totalPullRequestContributions
        totalIssueContributions
        contributionCalendar {
          totalContributions
          weeks { contributionDays { date contributionCount contributionLevel } }
        }
      }
      repositories(first: 50, after: $after, privacy: PUBLIC, ownerAffiliations: [OWNER]) {
        ${page}
        nodes {
          id
          nameWithOwner
          isFork
          refs(first: 20, refPrefix: "refs/heads/") { ${branchFields} }
          stargazerCount
          languages(first: 100) { ${languageFields} }
        }
      }
    }
  }`;
const languageQuery = `
  query MoreLanguages($id: ID!, $after: String!) {
    node(id: $id) {
      ... on Repository { languages(first: 100, after: $after) { ${languageFields} } }
    }
  }`;
const levels = ['NONE', 'FIRST_QUARTILE', 'SECOND_QUARTILE', 'THIRD_QUARTILE', 'FOURTH_QUARTILE'];
const isBot = user => user?.type === 'Bot' || /\[bot\]$/i.test(user?.login ?? user?.name ?? '');

function nextCursor({ hasNextPage, endCursor }) {
  if (hasNextPage && !endCursor) throw new Error('GitHub omitted a pagination cursor.');
  return hasNextPage ? endCursor : null;
}

function githubRepoName(url) {
  if (!url?.startsWith('https://github.com/')) return null;
  const parts = new URL(url).pathname.split('/').filter(Boolean);
  return parts.length >= 2 ? `${parts[0]}/${parts[1]}` : null;
}

export async function fetchProfile(username, token, request = fetch) {
  async function graphql(query, variables) {
    const response = await request('https://api.github.com/graphql', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, variables }),
      signal: AbortSignal.timeout(30000),
    });
    if (!response.ok) throw new Error(`GitHub GraphQL returned HTTP ${response.status}.`);
    const { data, errors } = await response.json();
    if (errors?.length) throw new Error(errors.map(error => error.message).join('\n'));
    return data;
  }

  async function rest(path, optional = false) {
    const response = await request('https://api.github.com/' + path, {
      headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json' },
      signal: AbortSignal.timeout(30000),
    });
    if (optional && response.status===404) return null;
    if (!response.ok) throw new Error('GitHub REST returned HTTP ' + response.status + ' for ' + path + '.');
    return response.json();
  }

  const languages = new Map();
  const ownLanguages = new Map();
  let recent = [];
  let stars = 0, repos = 0, after = null, activity, followers;
  do {
    const { user } = await graphql(profileQuery, { login: username, after, first: !after });
    if (!user) throw new Error(`GitHub user ${username} was not found.`);
    if (!after) {
      activity = user.contributionsCollection;
      followers = user.followers.totalCount;
    }
    for (const repo of user.repositories.nodes) {
      stars += repo.stargazerCount;
      repos++;
      let refs = repo.refs;
      while (refs) {
        recent = recentCommits(recent,branchCommits(username,repo,refs.nodes));
        const cursor = nextCursor(refs.pageInfo);
        if (!cursor) break;
        const {node} = await graphql(branchQuery,{id:repo.id,after:cursor});
        refs = node.refs;
      }
      let connection = repo.languages;
      while (true) {
        for (const { node, size } of connection.edges) {
          languages.set(node.name, (languages.get(node.name) ?? 0) + size);
          if (!repo.isFork) ownLanguages.set(node.name, (ownLanguages.get(node.name) ?? 0) + size);
        }
        const cursor = nextCursor(connection.pageInfo);
        if (!cursor) break;
        const { node } = await graphql(languageQuery, { id: repo.id, after: cursor });
        connection = node.languages;
      }
    }
    after = nextCursor(user.repositories.pageInfo);
  } while (after);

  const days = activity.contributionCalendar.weeks.flatMap(week =>
    week.contributionDays.map(({ date, contributionCount, contributionLevel }) => {
      const level = levels.indexOf(contributionLevel);
      if (level < 0) throw new Error(`Unexpected contribution level ${contributionLevel}.`);
      return { date, count: contributionCount, level };
    })
  );

  // Use REST commit search for real second-precision author timestamps (GraphQL occurredAt is midnight PT).
  const seenShas = new Set();
  const commitTimes = [];
  const commitCutoff = Date.now() - 365 * 86_400_000;
  const owner = username.toLowerCase();
  const commitQuery = encodeURIComponent(`author:${username} is:public`);
  for (let p = 1; p <= 3; p++) {
    const result = await rest(`search/commits?q=${commitQuery}&sort=author-date&order=desc&per_page=100&page=${p}`);
    const items = result.items ?? [];
    for (const item of items) {
      if (item.repository?.private === true || seenShas.has(item.sha)) continue;
      if ([item.author, item.committer, item.commit?.author, item.commit?.committer].some(isBot)) continue;
      const msg = item.commit?.message?.split(/[\r\n]/, 1)[0]?.trim() ?? '';
      const repo = (item.repository?.full_name ?? '').toLowerCase();
      if (repo === `${owner}/${owner}` && /^chore: (refresh profile cards|sync README avatar)/i.test(msg)) continue;
      const rawDate = item.commit?.author?.date ?? item.commit?.committer?.date;
      const parsed = Date.parse(rawDate);
      if (!Number.isFinite(parsed) || parsed < commitCutoff) continue;
      seenShas.add(item.sha);
      commitTimes.push({ date: new Date(parsed).toISOString() });
    }
    if (items.length < 100 || p * 100 >= (result.total_count ?? 0)) break;
  }

  const config = JSON.parse(await readFile(new URL('./config.json', import.meta.url), 'utf8'));
  const featured = await Promise.all(config.projects.map(async project => {
    const name = githubRepoName(project.actions.find(action => action.url?.startsWith('https://github.com/'))?.url);
    if (!name) return null;
    const repo = await rest('repos/' + name, true);
    if (!repo) return null;
    return { name, stars: repo.stargazers_count, pushedAt: repo.pushed_at };
  }));

  const since = new Date(commitCutoff).toISOString().slice(0, 10);
  const search = 'author:' + username + ' is:pr is:public created:>=' + since;
  const pullSearch = await rest('search/issues?q=' + encodeURIComponent(search) + '&sort=updated&order=desc&per_page=100');
  const pulls = pullSearch.items.filter(item => item.pull_request && item.repository_url &&
    (item.state === 'open' || item.pull_request.merged_at) && !isBot(item.user)).map(item => ({
    title: item.title,
    repo: item.repository_url.split('/').slice(-2).join('/'),
    number: item.number,
    url: item.html_url,
    state: item.pull_request.merged_at ? 'merged' : item.state,
    updatedAt: item.updated_at,
  }));

  const hasOwn = ownLanguages.size > 0;
  return {
    username,
    totalContributions:activity.contributionCalendar.totalContributions,
    commits: activity.totalCommitContributions,
    prs: activity.totalPullRequestContributions,
    issues: activity.totalIssueContributions,
    stars, repos, followers,
    languages: Object.fromEntries(languages),
    ownLanguages: Object.fromEntries(hasOwn ? ownLanguages : languages),
    languageScope: hasOwn ? 'own public repos, excluding forks' : 'all owned public repos, including forks',
    days, recent, commitTimes, pulls, pullCount: pullSearch.total_count,
    featured: featured.filter(Boolean),
  };
}

async function main() {
  const token = process.env.GITHUB_TOKEN?.trim();
  if (!token) {
    console.log('No GITHUB_TOKEN. Skipping fetch. Render will use cached data or the packaged public snapshot.');
    return;
  }
  const { username } = JSON.parse(await readFile(new URL('./config.json', import.meta.url), 'utf8'));
  const [data,avatar,events] = await Promise.all([
    fetchProfile(username,token), fetchAvatar(username), fetchActivity(username,token),
  ]);
  data.recent = recentCommits(data.recent,events);
  data.avatar = avatar.toString('base64');
  const directory = new URL('./data/', import.meta.url);
  await mkdir(directory, { recursive: true });
  const temp = new URL(`github-${process.pid}.tmp`, directory);
  await writeFile(temp, JSON.stringify(data, null, 2) + '\n');
  await rename(temp, new URL('github.json', directory));
  console.log(`Fetched ${data.days.length} calendar days, ${data.commitTimes.length} commit timestamps, ${data.pulls.length} PRs and ${data.repos} public repos for @${username}.`);
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) await main();
