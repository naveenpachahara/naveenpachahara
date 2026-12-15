import fs from "node:fs/promises";

const token = process.env.GITHUB_TOKEN;
const username = "naveenpachahara";
const outDir = new URL("./data/", import.meta.url);
await fs.mkdir(outDir, { recursive: true });

if (!token) {
  console.log("GITHUB_TOKEN not set; using the static sample data shipped with the renderer.");
  process.exit(0);
}

const query = `query($login:String!){ user(login:$login) {
  contributionsCollection { contributionCalendar {
    totalContributions weeks { contributionDays { contributionCount date contributionLevel } }
  }}
  repositories(ownerAffiliations:OWNER, first:100, orderBy:{field:UPDATED_AT,direction:DESC}) {
    totalCount nodes { stargazerCount forkCount }
  }
  repositoriesContributedTo(first:100, contributionTypes:[COMMIT, PULL_REQUEST, ISSUE]) { totalCount }
  pullRequests(first:100, states:MERGED) { totalCount }
  issues(first:100, states:CLOSED) { totalCount }
  followers { totalCount }
}}`;
const response = await fetch("https://api.github.com/graphql", {
  method: "POST",
  headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
  body: JSON.stringify({ query, variables: { login: username } })
});
if (!response.ok) throw new Error(`GitHub API failed: ${response.status} ${response.statusText}`);
const payload = await response.json();
if (payload.errors?.length) throw new Error(payload.errors.map(e => e.message).join("; "));
const user = payload.data.user;
const repos = user.repositories.nodes;
const stats = {
  contributions: user.contributionsCollection.contributionCalendar.totalContributions,
  weeks: user.contributionsCollection.contributionCalendar.weeks,
  repositories: user.repositories.totalCount,
  stars: repos.reduce((sum, r) => sum + r.stargazerCount, 0),
  pullRequests: user.pullRequests.totalCount,
  issues: user.issues.totalCount,
  followers: user.followers.totalCount,
  contributedTo: user.repositoriesContributedTo.totalCount,
  fetchedAt: new Date().toISOString()
};
await fs.writeFile(new URL("github.json", outDir), JSON.stringify(stats, null, 2));
console.log(`Fetched GitHub profile data for @${username}.`);
