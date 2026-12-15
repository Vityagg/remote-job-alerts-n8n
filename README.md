# Remote job alerts with Apify and n8n

A ready-to-import n8n workflow for people building remote-job monitors, job boards and AI assistants.

**[Open Remote Job Match Alerts on Apify](https://apify.com/kiolabs/remote-job-match-alerts)** · [Try the Bulgaria example](https://apify.com/kiolabs/remote-job-match-alerts/examples/find-remote-jobs-available-from-bulgaria)

Built by KioLabs, the developer of the Actor. The workflow is free to copy and modify; running the Actor is billed by Apify. No additional job scraper or LLM key is required for the built-in Jobicy feed.

## Learn how the monitor works

- [Technical tutorial: why comparing job IDs is not enough](https://dev.to/kola_pepsi_3e2e4d1821a3f3/remote-job-alerts-why-comparing-job-ids-is-not-enough-3p63) (runnable JavaScript example).
- [51-second illustrated explainer](https://youtu.be/DMQHIadl0cw) (synthetic example, not a live n8n recording).

## Why this workflow?

A job can become relevant without changing its ID: for example, a remote role may change its geographic eligibility from US only to Europe. The Actor tracks new matches and such changes, rather than sending the same listings every time.

## Import and configure

1. [Download the workflow JSON](https://raw.githubusercontent.com/Vityagg/remote-job-alerts-n8n/main/remote-job-alerts.n8n.json) and import it into your own n8n instance using Import from File.
2. Create an HTTP Header Auth credential in n8n: header name `Authorization`, value `Bearer YOUR_APIFY_TOKEN`. Use your own appropriately scoped token. Select the same credential in all three HTTP Request nodes. Do not put tokens in the workflow JSON.
3. Edit the JSON body in **Run Actor**: set `country` to your two-letter country and optionally `keyword` to a job title substring. Keep settings identical between runs. Change the profile deliberately if you need a new baseline.
4. Execute manually first. The initial run establishes history and returns no new-match alerts. To see current matches, use the Actor's Job decisions view and filter eligibility=in.
5. The final node returns at most ten new-match candidates and a plain-text digest. Connect your own Telegram, email or Slack node if desired. Use the notification keys in persistent storage to prevent duplicate delivery when retrying. Do not connect more than one delivery system without planning deduplication.
6. Only after reviewing the workflow, activate the eight-hour schedule. The workflow is exported inactive. Use one monitor per filter profile; never run it more than once an hour, including failed requests.

## Pricing and limitations

As of 15 December 2026: $0.001 per start plus $0.0003 per stored decision ($0.30 per 1,000). A full 100-listing run costs $0.031 in Actor events; three checks daily for 30 days cost about $2.79, before any other applicable costs. The workflow sets maxTotalChargeUsd=0.05 per run, not a monthly spending cap. Check [live pricing](https://apify.com/kiolabs/remote-job-match-alerts/pricing) before activation.

Jobicy supplies up to 100 recent listings, not every active opening. Missing listings do not mean a job has closed. Eligibility is a screening signal, not a guarantee of work authorization or hiring. Check original listing links. Jobicy is credited in the results. The workflow does not contact employers or apply for jobs.

## Validation

The exported workflow was imported and executed in n8n 2.50.12 on Node.js 24 using a local mock Apify API and synthetic Header Auth credential. Confirmed: matching job creates a digest, baseline creates no output, failed run stops before reading storage. The production Apify Actor was cloud-tested separately; a real end-to-end n8n run using customer credentials is not yet verified. The Actor itself has been tested on Apify. No automatic retries are enabled; if a run times out or fails, inspect it in Apify before retrying.

Official references: [n8n import](https://docs.n8n.io/workflows/export-import/), [Apify Run Actor](https://docs.apify.com/api/v2/actors-runs-post), [Jobicy feed](https://jobicy.com/jobs-rss-feed).

Questions and bug reports are welcome through this repository's Issues tab. Please do not include tokens, private job data or personal information.

