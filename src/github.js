const axios = require('axios');
const token = process.env.GITHUB_TOKEN || '';

const gh = axios.create({
  baseURL: 'https://api.github.com',
  headers: token ? { Authorization: `token ${token}` } : {}
});

async function fetchProfile(username) {
  // Fetch user
  const { data: user } = await gh.get(`/users/${encodeURIComponent(username)}`);

  // Fetch repos (first 100)
  const { data: repos } = await gh.get(`/users/${encodeURIComponent(username)}/repos`, {
    params: { per_page: 100, sort: 'updated' }
  });

  // Aggregate primary languages
  const languagesCount = {};
  for (const r of repos || []) {
    if (r.language) {
      languagesCount[r.language] = (languagesCount[r.language] || 0) + 1;
    }
  }

  // Compute top languages array sorted by count
  const topLanguages = Object.entries(languagesCount)
    .sort((a, b) => b[1] - a[1])
    .map(([lang, count]) => ({ language: lang, count }));

  const profile = {
    login: user.login,
    name: user.name,
    bio: user.bio,
    company: user.company,
    blog: user.blog,
    location: user.location,
    public_repos: user.public_repos,
    public_gists: user.public_gists,
    followers: user.followers,
    following: user.following,
    top_languages: topLanguages,
    github_created_at: user.created_at,
    raw: user
  };

  return profile;
}

module.exports = { fetchProfile };
