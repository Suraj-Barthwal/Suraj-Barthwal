/**
 * Refreshes data.json from GitHub and LeetCode. A source that does not answer keeps its last saved numbers and date.
 *   GITHUB_TOKEN=... node update.mjs      (GitHub Actions provides the token itself)
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { github, leetcode, projects } from "./me.mjs";

const saved = existsSync("data.json") ? JSON.parse(readFileSync("data.json", "utf8")) : {};
const today = new Date().toISOString().slice(0, 10);
const day = (seconds) => new Date(seconds * 1000).toISOString().slice(0, 10);

async function ask(url, headers, query, variables) {
  const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify({ query, variables }), signal: AbortSignal.timeout(20_000) });
  if (!r.ok) throw new Error(`${r.status} from ${new URL(url).host}`);
  const { data, errors } = await r.json();
  if (!data || errors?.length) throw new Error(errors?.[0]?.message ?? "empty answer");
  return data;
}

const sources = {
  async github() {
    const { user } = await ask("https://api.github.com/graphql", { authorization: `bearer ${process.env.GITHUB_TOKEN}`, "user-agent": "profile-cards" }, `query($u:String!){user(login:$u){
      contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}
      repositories(first:100,ownerAffiliations:OWNER,privacy:PUBLIC){nodes{name pushedAt languages(first:20,orderBy:{field:SIZE,direction:DESC}){edges{size node{name}}}}}}}`, { u: github });
    const { totalContributions: total, weeks } = user.contributionsCollection.contributionCalendar;
    const days = Object.fromEntries(weeks.flatMap((w) => w.contributionDays).filter((d) => d.contributionCount).map((d) => [d.date, d.contributionCount]));
    const pushed = {}, languages = {};
    for (const r of user.repositories.nodes) {
      if (!projects.some((p) => p.repo === r.name)) continue;
      pushed[r.name] = r.pushedAt.slice(0, 10);
      for (const e of r.languages.edges) languages[e.node.name] = (languages[e.node.name] ?? 0) + e.size;
    }
    return { total, days, pushed, languages };
  },
  async leetcode() {
    const y = new Date().getUTCFullYear();
    const d = await ask("https://leetcode.com/graphql", { referer: "https://leetcode.com", "user-agent": "Mozilla/5.0" }, `query($u:String!){
      matchedUser(username:$u){submitStatsGlobal{acSubmissionNum{difficulty count}} now:userCalendar(year:${y}){submissionCalendar} last:userCalendar(year:${y - 1}){submissionCalendar}}
      userContestRanking(username:$u){rating topPercentage badge{name}}
      userContestRankingHistory(username:$u){attended rating ranking contest{title startTime}}}`, { u: leetcode });
    const count = Object.fromEntries(d.matchedUser.submitStatsGlobal.acSubmissionNum.map((x) => [x.difficulty.toLowerCase(), x.count]));
    const days = {};
    for (const c of [d.matchedUser.last, d.matchedUser.now]) for (const [t, n] of Object.entries(JSON.parse(c?.submissionCalendar ?? "{}"))) days[day(+t)] = n;
    // Entries without a rank are virtual or unrated contests.
    const contests = d.userContestRankingHistory.filter((h) => h.attended && h.ranking > 0).map((h) => ({ rating: Math.round(h.rating), date: day(h.contest.startTime) }));
    if (!contests.length || !count.all) throw new Error("no contests in the answer");
    return { count, days, contests, rating: Math.round(d.userContestRanking.rating), top: d.userContestRanking.topPercentage, badge: d.userContestRanking.badge?.name ?? "" };
  },
};

const next = { ...saved };
await Promise.all(Object.entries(sources).map(async ([name, get]) => {
  try {
    next[name] = { ...(await get()), date: today };
    console.log(`${name}: updated`);
  } catch (e) {
    if (!saved[name]) throw e;
    console.log(`::warning::${name}: kept the numbers from ${saved[name].date} (${e.message})`);
  }
}));
writeFileSync("data.json", `${JSON.stringify(next, null, 1)}\n`);
