// Copy-to-Claude prompts for each Top 5 role on the city tabs.
// File names match what's already saved in the "Job Applications" Claude project.

const VERSION_FILE = {
  A: "VersionA_ConsumerDTC",
  B: "VersionB_AINativeOperator",
  C: "VersionC_EnterpriseOpsAI",
  D: "VersionD_StartupPM",
};

const VERSION_LABEL = {
  A: "Version A · Consumer/DTC",
  B: "Version B · AI-Native Operator",
  C: "Version C · Enterprise Ops + AI",
  D: "Version D · Startup PM",
};

const CITY_CONTEXT = {
  la: "Los Angeles (home base Westchester – Torrance). I live here now.",
  raleigh: "Raleigh-Durham. I'm planning a move to the Triangle; see claude/nc_lifestyle_scoring.md for how I weigh NC roles.",
  charlotte: "Charlotte. I'm planning a move to North Carolina; see claude/nc_lifestyle_scoring.md for how I weigh NC roles.",
  atlanta: "Atlanta. I'm planning a move to Atlanta; see claude/LinkedIn_Atlanta_Pivot.md for how I'm positioning that move.",
};

function companySlug(company) {
  return String(company || "Company")
    .split(/\s[—–-]\s/)[0]
    .replace(/\(.*?\)/g, "")
    .replace(/[^A-Za-z0-9]+/g, "")
    .slice(0, 40) || "Company";
}

export function resumeFileName(role) {
  const v = VERSION_FILE[role.resumeVersion] || `Version${role.resumeVersion || "X"}`;
  return `claude/Emily_Don_Resume_${v}_${companySlug(role.company)}.md`;
}

function todayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function roleBlock(role, cityKey) {
  return [
    `Company: ${role.company}`,
    `Role: ${role.title}`,
    `Location: ${role.location || "Not listed"}`,
    `Pay: ${role.salary || "Unlisted"}`,
    `Posting: ${role.url || "(no link saved: search for the live posting)"}`,
    `Recommended resume: ${VERSION_LABEL[role.resumeVersion] || role.resumeVersion || "pick the best fit"}`,
    role.fit ? `Fit score: ${role.fit}/10${role.hire ? ` · Hire odds: ${role.hire}` : ""}` : null,
    role.score != null ? `Today's rank score for this city: ${role.score}/100` : null,
    `City search: ${CITY_CONTEXT[cityKey] || cityKey}`,
    role.why ? `\nMy notes on this role:\n${role.why}` : null,
  ].filter(Boolean).join("\n");
}

export function resumePrompt(role, cityKey) {
  return `Build a tailored resume and cover letter for this role. Use the tailored-resume-for-role skill.

${roleBlock(role, cityKey)}

Steps:
1. Open the posting and confirm it's still open. If it's closed, stop and tell me.
2. Pull the full job description and pick out the 6–8 requirements the hiring manager will screen for.
3. Start from my ${VERSION_LABEL[role.resumeVersion] || "best-fit"} resume in the project. Use only facts from claude/verified_facts.md; don't invent metrics, titles or tools.
4. Rewrite the summary, reorder and reword bullets to match the JD's language, and keep it to one page.
5. Write a cover letter (under 300 words) that names why this company and why this city.
6. Save the resume to the project as ${resumeFileName(role)} and give me the cover letter alongside it.
7. End with a short list of the JD requirements I don't fully meet and how the resume handles each.`;
}

export function scorecardPrompt(role, cityKey) {
  return `Score the tailored resume I generated for this role, from the hiring manager's and recruiter's point of view. Use the hiring-manager-scorecard skill.

${roleBlock(role, cityKey)}

Resume to score: ${resumeFileName(role)} in the project. If it isn't there yet, stop and tell me to run the resume prompt for this role first. Don't score the base version instead.

Steps:
1. Re-open the posting and work from the live job description.
2. Give an overall recommendation (Strong Yes / Yes / Maybe / No) and a 1–10 fit score.
3. Do a 6-second recruiter skim: what lands, what's missing above the fold.
4. Map each key JD requirement to the resume line that proves it, and flag the gaps.
5. Give specific line edits (old → new) that would raise the score, using only claude/verified_facts.md.
6. List the 3–5 screen questions I'm most likely to get and a one-line answer angle for each.
7. Save the scorecard to the project as claude/scorecards/${companySlug(role.company)}_${todayIso()}.md.`;
}

export function linkedinPrompt(role, cityKey) {
  return `Find 3 people at ${String(role.company).split(/\s[—–-]\s/)[0]} I should message on LinkedIn about this role, and tell me whether to message first or apply first.

${roleBlock(role, cityKey)}

If the company name above is hidden or vague (e.g. posted through a recruiter or job board), first work out the actual company from the posting details and tell me how sure you are.

Who to find (search the web and LinkedIn; confirm each person is at ${role.company} now):
1. The hiring manager or the person this role most likely reports to.
2. The recruiter or talent partner for this team or req.
3. A peer on the team, or someone I share a background with (former employer, school, or a similar ops/CoS/PM path).

For each person give: name, title, LinkedIn URL, why them, and how you confirmed they're current. If you can't find a strong match for a slot, say so rather than guessing.

Then draft for each person:
- A connection note under 300 characters.
- A follow-up message under 120 words for after they accept.
Base the drafts on claude/verified_facts.md and my LinkedIn profile notes in the project. Sound like me: direct, specific, no flattery.

Finally, recommend MESSAGE FIRST or APPLY FIRST for this role, with your reasoning. Weigh: how long the posting has been up, likely applicant volume, whether the hiring manager is identifiable, company size, whether they run a referral program, and how strong my fit is. If message first, say who to message first and how long to wait before applying anyway.

Don't send anything. I'll review and send myself.`;
}

export const PROMPTS = [
  { key: "resume", label: "Resume prompt", build: resumePrompt },
  { key: "scorecard", label: "Scorecard prompt", build: scorecardPrompt },
  { key: "linkedin", label: "LinkedIn outreach prompt", build: linkedinPrompt },
];
