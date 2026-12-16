# Remote job alerts with n8n, Apify and Excel

A remote job changes from **US only** to **Europe**. The job ID stays the same. A monitor for Bulgaria should flag the change once. A second question matters on day one — which jobs already fit?

[![Example of a remote job that moves above the salary floor and alerts once](salary-change.svg)](https://kiolabs-job-alerts.branchingheath17.chatgpt.site/?utm_source=github&utm_medium=readme&utm_campaign=salary)

**[Try the interactive demo and cost calculator](https://kiolabs-job-alerts.branchingheath17.chatgpt.site/?utm_source=github&utm_medium=readme&utm_campaign=demo)** · **[Try the free Excel preview](https://raw.githubusercontent.com/Vityagg/remote-job-alerts-n8n/main/job-shortlist.n8n.json)** · **[Import live alerts + Excel](#one-import-for-excel-and-change-alerts)** · **[Open the live monitor on Apify](https://apify.com/kiolabs/remote-job-match-alerts?utm_source=github&utm_medium=readme&utm_campaign=shortlist)** · [82-second explainer](https://youtu.be/wgGz0_nRPfY)

KioLabs builds the paid Apify Actor and maintains these free workflows. The preview runs inside your n8n instance with fictional data, no credentials and no external requests. Live monitoring uses billed Actor events. Check your own n8n plan before running workflows.

**[Download the sample workbook](https://kiolabs-job-alerts.branchingheath17.chatgpt.site/sample-shortlist.xlsx)** · [See the 20-second walkthrough](https://kiolabs-job-alerts.branchingheath17.chatgpt.site/#results)

**Already collect jobs for a newsletter?** [Compare two snapshots and see which three jobs belong in the next issue](newsletter/). Two of the three were already in the feed. Try the files and inspect the decisions without running Apify.

## Choose your workflow

| What you have | What to open | What you get |
| --- | --- | --- |
| A few minutes, no credentials | [Offline Excel preview](#try-it-with-four-example-jobs) | Three sample rows from four fictional jobs |
| Just want to see what changes? | [One-row Apify example](https://apify.com/kiolabs/remote-job-match-alerts/examples/test-remote-job-alerts-when-hiring-countries-change?utm_source=github&utm_medium=readme&utm_campaign=country_change) | Same ID, new country. Expect NOW_MATCHES. One billed example costs $0.0013 at 512 MB. |
| A newsletter without a feed | [Engineering jobs preset](https://apify.com/kiolabs/remote-job-match-alerts/examples/monitor-remote-engineering-jobs-for-a-newsletter?utm_source=github&utm_medium=readme&utm_campaign=editor) | Review current matches, then shortlist changes on the next check. Up to $0.031 per 100-job run at 512 MB. |
| No job source yet | [Ready-to-import n8n monitor](#one-import-for-excel-and-change-alerts) | Jobicy listings, Excel and an optional change digest |
| A job board or newsletter feed | [Editor shortlist + daily counts](feed-kit/) | A manual review queue, a workbook of candidates and one summary per snapshot |
| An AI agent with Apify MCP | [Remote job match skill](skills/remote-job-match-alerts/SKILL.md) | Direct discovery by Actor ID, cost checks and output reconciliation |

The [feed workflow](feed-kit/feed-review.n8n.json) processes up to 1,000 decisions from one completed comparison. **It makes zero external calls.** Run it with the included fixture or connect it to output you already have. For an owned dataset, use [this setup](newsletter/). A complete 1,000-row comparison on Apify is $0.301 at 512 MB before source costs.

### Inspect the Actor from an AI agent

With [Apify MCP](https://docs.apify.com/mcp), ask the agent to read the schema without launching a job.

> Use fetch-actor-details for kiolabs/remote-job-match-alerts. Check whether my source, work country and pay unit fit the input. Estimate the cost at 512 MB. Do not start a run, schedule or delivery.

If search misses the Actor, pass the exact name above or use the [public OpenAPI document](https://api.apify.com/v2/actors/VIDHoAauZGeuCXh6s/builds/default/openapi.json). The [portable skill](skills/remote-job-match-alerts/SKILL.md) is a Markdown guide with no executable helpers. Review it before adding it to a compatible agent.

## Try it with four example jobs

In n8n, create a blank workflow. Use **Import from URL** with the link below, or save the JSON and choose **Import from File**.

```text
https://raw.githubusercontent.com/Vityagg/remote-job-alerts-n8n/main/job-shortlist.n8n.json
```

Choose **Execute workflow**. Open **Download Excel → Binary** and download `remote-job-shortlist.xlsx`. No Microsoft account is needed to generate the file.

| Fictional opening | First run for Bulgaria | Why |
| --- | --- | --- |
| UX Designer | Current match | Europe |
| Product Designer | Current match | Europe |
| UX Researcher | Check manually | Country missing |
| UX Writer | Omitted | US only |

The sample produces three rows and zero alerts. A baseline can be useful even when there is nothing new to send.

## Get live jobs without configuring n8n

**[US remote jobs from $100K per year](https://apify.com/kiolabs/remote-job-match-alerts/examples/find-us-remote-jobs-paying-at-least-100k-a-year?utm_source=github&utm_medium=readme&utm_campaign=us100k)** uses a salary floor. An advertised range of $85K–$130K falls short because its minimum is below $100K. If the floor rises to $105K, the same role can trigger `NOW_MATCHES`.

[Open the preconfigured Bulgaria example](https://apify.com/kiolabs/remote-job-match-alerts/examples/find-remote-jobs-available-from-bulgaria?utm_source=github&utm_medium=readme&utm_campaign=first_run) or use the [Actor](https://apify.com/kiolabs/remote-job-match-alerts?utm_source=github&utm_medium=readme&utm_campaign=first_run) directly. Set your two-letter work country. In JSON mode, replace the whole input with the following and change `BG` as needed.

```json
{"builtInSource":true,"country":"BG"}
```

Leave dataset fields empty. At 512 MB, 100 decisions cost **$0.031** in Actor events. Set **Max cost per run** to $0.05 in Run options. Review pricing before starting. Check **Job decisions** for `eligibility = in` and inspect `REVIEW` separately. No additional job scraper or LLM key is required.

## One import for Excel and change alerts

**[Download the ready-to-import workflow](https://raw.githubusercontent.com/Vityagg/remote-job-alerts-n8n/main/alerts-with-excel.n8n.json)** or paste this address into **Import from URL** in a blank n8n workflow.

```text
https://raw.githubusercontent.com/Vityagg/remote-job-alerts-n8n/main/alerts-with-excel.n8n.json
```

1. Open **My filters** and enter your two-letter work country. The default is US. Leave both optional fields blank for a broad search. For a US role paying at least $100K, enter `100000` in **Minimum USD per year**. No JSON editing required.
2. Create one n8n **Header Auth** credential with name `Authorization` and value `Bearer YOUR_APIFY_TOKEN`. Use a scoped token. Select this credential on **Run Actor**, **Read summary** and **Read decisions**. Keep the token out of the workflow file.
3. Check [Apify pricing](https://apify.com/kiolabs/remote-job-match-alerts/pricing), then execute manually once. Open **Download Excel → Binary** to get the workbook. The first run establishes history, so an empty digest is expected.
4. To receive alerts, connect your own email, Slack or Telegram node to **Build digest**. The digest shows at most ten candidates. Persist notification keys in your delivery system to avoid repeat sends on retries. Leave delivery disconnected if all you want is the file.
5. The schedule starts disabled. Activate the eight-hour schedule only after reviewing the workbook and cost. Keep filters stable. Use one monitor per profile and leave at least one hour between attempts, including failures.

| If you see | Next step |
| --- | --- |
| Current match | Check the original listing before applying. |
| Check manually | Look at **Filter details** for missing geography, unclear pay or a different currency. |
| New alert | Compare **Status** and **Reason** to see whether the job is new or has become eligible. |
| No matches or reviews | Check title and salary filters and the coverage of the latest feed. |
| Run error or timeout | Inspect the run in Apify first. The workflow does not retry automatically. |

Both outputs reuse a single Actor run. A workbook can include current matches even when no new alerts qualify. Download it before n8n removes execution data. For existing digest-only installations, the [original template](https://raw.githubusercontent.com/Vityagg/remote-job-alerts-n8n/main/remote-job-alerts.n8n.json) remains available. Do not schedule both for the same profile.

[Technical tutorial on comparing job IDs](https://dev.to/kola_pepsi_3e2e4d1821a3f3/remote-job-alerts-why-comparing-job-ids-is-not-enough-3p63)

## Pricing and limitations

At 512 MB on 16 December 2026 the rate is $0.001 per start plus $0.0003 per stored decision ($0.30 per 1,000). A full 100-listing run costs $0.031 in Actor events. Three checks daily for 30 days cost about $2.79, before any other applicable costs. The workflow sets maxTotalChargeUsd=0.05 per run, not a monthly spending cap. Check [live pricing](https://apify.com/kiolabs/remote-job-match-alerts/pricing) before activation.

Jobicy supplies up to 100 recent listings, not every active opening. Missing listings do not mean a job has closed. Eligibility is a screening signal, not a guarantee of work authorization or hiring. Check original listing links. Jobicy is credited in the results. The workflow does not contact employers or apply for jobs.

## Validation

The preview was executed in n8n 2.50.12 with Node.js 24. The generated workbook was checked for three expected rows. Run the checks locally with `node --test workflow.test.mjs shortlist.test.mjs alerts-with-excel.test.mjs`.

Both live templates were imported and executed in n8n 2.50.12 on Node.js 24 using a local mock Apify API and synthetic Header Auth credential. A matching job produced a digest. The baseline produced no digest. The combined template generated workbooks with filter details in both cases, with one run request per execution. A failed run stopped before reading storage. The production Apify Actor was cloud-tested separately. A real end-to-end n8n run using customer credentials is not yet verified. No automatic retries are enabled. If a run times out or fails, inspect it in Apify before retrying.

## Official references

[n8n import](https://docs.n8n.io/workflows/export-import/), [Apify Run Actor](https://docs.apify.com/api/v2/actors-runs-post), [Jobicy feed](https://jobicy.com/jobs-rss-feed).

Questions and bug reports are welcome through this repository's Issues tab. Please do not include tokens, private job data or personal information.
