/**
 * Refreshes data.json from GitHub and LeetCode. A source that does not answer keeps its last saved numbers and date.
 *   GITHUB_TOKEN=... node update.mjs      (GitHub Actions provides the token itself)
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fullName, github, leetcode, projects } from "./me.mjs";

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

const auth = { authorization: `bearer ${process.env.GITHUB_TOKEN}`, "user-agent": "profile-cards" };
const askGithub = (query, variables) => ask("https://api.github.com/graphql", auth, query, variables);
const REPO = "nameWithOwner isFork pushedAt languages(first:20,orderBy:{field:SIZE,direction:DESC}){edges{size node{name}}}";

/** Your own recent pushes to any public repo, including repos that belong to someone else. GitHub keeps about 30 days of these. */
async function myPushes() {
  const r = await fetch(`https://api.github.com/users/${github}/events/public?per_page=100`, { headers: auth, signal: AbortSignal.timeout(20_000) });
  if (!r.ok) throw new Error(`${r.status} from the events list`);
  return (await r.json()).filter((e) => e.type === "PushEvent" && e.public).map((e) => ({ repo: e.repo.name, at: e.created_at }));
}

const sources = {
  async github() {
    const { user } = await askGithub(`query($u:String!){user(login:$u){
      contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}
      repositories(first:100,ownerAffiliations:OWNER,privacy:PUBLIC){nodes{${REPO}}}}}`, { u: github });
    const { totalContributions: total, weeks } = user.contributionsCollection.contributionCalendar;
    const days = Object.fromEntries(weeks.flatMap((w) => w.contributionDays).filter((d) => d.contributionCount).map((d) => [d.date, d.contributionCount]));
    const same = (a, b) => a.toLowerCase() === b.toLowerCase();
    const own = user.repositories.nodes.filter((r) => !same(r.nameWithOwner, `${github}/${github}`));
    const pushed = {}, languages = {}, featured = [];
    for (const p of projects) {
      let r = own.find((o) => same(o.nameWithOwner, fullName(p.repo)));
      if (!r) {
        // Someone else's repo, or a typo. One bad name must not stop the other cards from updating.
        const [owner, name] = fullName(p.repo).split("/");
        try { r = (await askGithub(`query($o:String!,$n:String!){repository(owner:$o,name:$n){isPrivate ${REPO}}}`, { o: owner, n: name })).repository; } catch (e) { console.log(`::warning::${p.repo}: ${e.message}`); }
        if (!r || r.isPrivate) { console.log(`::warning::${p.repo}: not a public repo, so its card has no date`); continue; }
      }
      featured.push(r);
      pushed[p.repo] = r.pushedAt.slice(0, 10);
    }
    // Every public repo of yours counts, except forks you have not listed in me.mjs.
    for (const r of new Set([...featured, ...own.filter((o) => !o.isFork)])) for (const e of r.languages.edges) languages[e.node.name] = (languages[e.node.name] ?? 0) + e.size;
    const pushes = await myPushes().catch((e) => (console.log(`::warning::latest push: ${e.message}`), []));
    // The saved one stays in the running, so a quiet month or a failed events request does not lose it.
    const latest = [...pushes, ...own.map((r) => ({ repo: r.nameWithOwner, at: r.pushedAt })), ...(saved.github?.latest ? [saved.github.latest] : [])]
      .filter((x) => x.at && !same(x.repo, `${github}/${github}`)).sort((a, b) => b.at.localeCompare(a.at))[0];
    return { total, days, pushed, latest, languages };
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
