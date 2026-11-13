// Read-only public GitHub API client; responses are cached for this page session.
(() => {
'use strict';
const cache = new Map();
const owner = 'Jason-Yeah';
const api = 'https://api.github.com';

async function getJson(url) {
  if (cache.has(url)) return cache.get(url);
  const response = await fetch(url, { headers: { Accept: 'application/vnd.github+json' } });
  if (!response.ok) {
    const { t } = window.JasonSite;
    throw new Error(response.status === 404
      ? t('Public directory or file not found.', '找不到这个公开目录或文件。')
      : t(`GitHub API unavailable (${response.status}). Please try again later.`, `GitHub API 暂时不可用（${response.status}），请稍后重试。`));
  }
  const data = await response.json(); cache.set(url, data); return data;
}
const pathUrl = (repo, path = '') => `${api}/repos/${owner}/${encodeURIComponent(repo)}/contents/${path.split('/').filter(Boolean).map(encodeURIComponent).join('/')}`;
async function listRepos() {
  const repos = [];
  for (let page = 1; page <= 3; page++) {
    const part = await getJson(`${api}/users/${owner}/repos?type=public&sort=updated&per_page=100&page=${page}`);
    repos.push(...part);
    if (part.length < 100) break;
  }
  return repos.filter(repo => !repo.archived && repo.name.toLowerCase() !== 'daily_morning');
}
window.JasonSite.github = { getJson, pathUrl, listRepos };
})();
