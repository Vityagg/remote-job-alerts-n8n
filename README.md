# Remote job alerts with n8n, Apify and Excel

A remote job changes from **US only** to **Europe**. The job ID stays the same. A monitor for Bulgaria should flag the change once. A second question matters on day one — which jobs already fit?

[![Example of a remote job that moves above the salary floor and alerts once](salary-change.svg)](https://kiolabs-job-alerts.branchingheath17.chatgpt.site/?utm_source=github&utm_medium=readme&utm_campaign=salary)

**[Try the interactive demo and cost calculator](https://kiolabs-job-alerts.branchingheath17.chatgpt.site/?utm_source=github&utm_medium=readme&utm_campaign=demo)** · **[Try the free Excel preview](https://raw.githubusercontent.com/Vityagg/remote-job-alerts-n8n/main/job-shortlist.n8n.json)** · **[Open the live monitor on Apify](https://apify.com/kiolabs/remote-job-match-alerts?utm_source=github&utm_medium=readme&utm_campaign=shortlist)** · [82-second explainer](https://youtu.be/wgGz0_nRPfY)

KioLabs builds the paid Apify Actor and maintains these free workflows. The preview runs inside your n8n instance with fictional data, no credentials and no external requests. Live monitoring uses billed Actor events. Check your own n8n plan before running workflows.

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

## Automate repeat checks with n8n

1. [Download the workflow JSON](https://raw.githubusercontent.com/Vityagg/remote-job-alerts-n8n/main/remote-job-alerts.n8n.json) and import it into your own n8n instance using Import from File.
2. Create an HTTP Header Auth credential in n8n with header name `Authorization`, value `Bearer YOUR_APIFY_TOKEN`. Use your own appropriately scoped token. Select the same credential in all three HTTP Request nodes. Do not put tokens in the workflow JSON.
3. In the JSON body of **Run Actor**, set `country` to your two-letter country and optionally `keyword` to a job title substring. Keep settings identical between runs. Change the profile deliberately if you need a new baseline.
4. To get an Excel file, add the optional branch below before running. Execute manually first. The initial run establishes history and returns no new-match alerts. Open **Read decisions → Output → JSON → body** to inspect today's jobs. **Check summary → alerts** can be zero on a successful run.
5. The final node returns at most ten new-match candidates and a plain-text digest. Connect your own Telegram, email or Slack node if desired. Use the notification keys in persistent storage to prevent duplicate delivery when retrying. Do not connect more than one delivery system without planning deduplication.
6. Only after reviewing the workflow, activate the eight-hour schedule. The workflow is exported inactive. Use one monitor per filter profile. Never run it more than once an hour, including failed requests.

### Keep a workbook alongside the alerts

Copy only **Prepare shortlist** and **Download Excel** from the preview into the live workflow. Connect **Read decisions** to **Prepare shortlist** as a second branch. Keep the existing connection to **Build digest**. This reuses the same response and adds no second Actor call. Do this before your first live run.

```text
Read decisions ─┬─ Build digest → your optional notification channel
                └─ Prepare shortlist → Download Excel
```

The workbook puts new alerts first, then current matches and cases to check. It includes canonical Jobicy URLs when present. It omits notification keys and other links. Download the file from the execution before your n8n retention window expires. Keep delivery on the digest branch so today's shortlist is not repeatedly sent as a new alert.

[Technical tutorial on comparing job IDs](https://dev.to/kola_pepsi_3e2e4d1821a3f3/remote-job-alerts-why-comparing-job-ids-is-not-enough-3p63)

## Pricing and limitations

At 512 MB on 16 December 2026 the rate is $0.001 per start plus $0.0003 per stored decision ($0.30 per 1,000). A full 100-listing run costs $0.031 in Actor events. Three checks daily for 30 days cost about $2.79, before any other applicable costs. The workflow sets maxTotalChargeUsd=0.05 per run, not a monthly spending cap. Check [live pricing](https://apify.com/kiolabs/remote-job-match-alerts/pricing) before activation.

Jobicy supplies up to 100 recent listings, not every active opening. Missing listings do not mean a job has closed. Eligibility is a screening signal, not a guarantee of work authorization or hiring. Check original listing links. Jobicy is credited in the results. The workflow does not contact employers or apply for jobs.

## Validation

The preview was executed in n8n 2.50.12 with Node.js 24. The generated workbook was checked for three expected rows. Run both test files locally with `node --test workflow.test.mjs shortlist.test.mjs`.

The live workflow was imported and executed in n8n 2.50.12 on Node.js 24 using a local mock Apify API and synthetic Header Auth credential. A matching job produced a digest. The baseline produced no digest. A failed run stopped before reading storage. The production Apify Actor was cloud-tested separately. A real end-to-end n8n run using customer credentials is not yet verified. No automatic retries are enabled. If a run times out or fails, inspect it in Apify before retrying.

## Official references

[n8n import](https://docs.n8n.io/workflows/export-import/), [Apify Run Actor](https://docs.apify.com/api/v2/actors-runs-post), [Jobicy feed](https://jobicy.com/jobs-rss-feed).

Questions and bug reports are welcome through this repository's Issues tab. Please do not include tokens, private job data or personal information.

