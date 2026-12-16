# Which remote jobs belong in the next newsletter?

A newsletter editor needs remote roles open to people working from Bulgaria, with a starting salary of at least **$100,000 USD a year**. Yesterday's feed had five jobs. Today's has six.

**Checking for new IDs finds one candidate. Checking who can apply and what the job pays finds three.** This is a worked example with fictional listings, not a measured improvement across all feeds.

| Job | Change since yesterday | Decision | Send for editorial review? |
| --- | --- | --- | --- |
| 101 · Product Designer | US only → Europe | `NOW_MATCHES` | Yes |
| 102 · Data Analyst | $85,000 → $105,000 minimum | `NOW_MATCHES` | Yes |
| 103 · Technical Writer | The location restriction disappeared | `REVIEW` | Hold for clarification |
| 104 · Backend Developer | Still meets the filters | `UNCHANGED` | No repeat |
| 105 · Design Lead | Europe → US only | `NO_LONGER_MATCHES` | No |
| 106 · UX Researcher | First appearance, EU, $115,000 | `NEW_MATCH` | Yes |

## Inspect the data for free

Open [yesterday's jobs](before.json), [today's jobs](after.json) and the [selected output fields for three checks](expected.json). KioLabs tested these files locally with the matching workflow from Remote Job Match Alerts 0.6.2 and in-memory storage. The first snapshot produced zero candidates, the second three and a fresh snapshot with identical contents zero. No emails went out. All links inside the sample jobs are placeholders.

To see why job 103 stays out of the digest, open the second result in `expected.json`. Its status is `REVIEW` and its filter issue is `COUNTRY_UNCONFIRMED`. A missing restriction does not establish worldwide eligibility.

## Connect a feed you already own

1. Have your source write a fresh, complete Apify dataset on each successful check. Preserve stable job IDs, locations and pay units. A feed with only newly posted jobs cannot reveal edits to older ones.
2. Open [Remote Job Match Alerts](https://apify.com/kiolabs/remote-job-match-alerts?utm_source=github&utm_medium=guide&utm_campaign=newsletter). Switch off the Jobicy feed. Under **Current jobs**, select your dataset and set a new monitor name. Use the same name and filters on later runs. Use a separate profile for sample data.
3. For automation, pass the completed source run's dataset ID instead of the placeholder below. Avoid parallel triggers. For a first check, inspect the current matches in **Job decisions**. Keep the existing history for the next snapshot.
4. Only after a successful run, read the `SUMMARY` record. Check that the input and decision counts reconcile. Select `notify = true` from the default output and compare the number selected with `SUMMARY.alerts`. Store each `notificationKey` in your delivery system before retrying a send. Keep `REVIEW` in a separate queue. Verify the originals and your rights to reuse them before publishing.

```json
{
  "currentDatasetId": "REPLACE_WITH_SOURCE_DATASET_ID",
  "monitorName": "editor-bg-example",
  "country": "BG",
  "minSalary": 100000,
  "currency": "USD",
  "period": "year"
}
```

The n8n imports in the parent directory are for **Jobicy**. For your own datasets, use the Actor form or this input directly. The Actor does not write or distribute your newsletter.

## What it costs

At 512 MB, a check of 1,000 decisions is **$0.301**. Four such checks are **$1.204** in Actor events. The 5 + 6 + 6 row example would cost $0.0081 for three runs, including the two quiet runs. These are estimates at the [published rate](https://apify.com/kiolabs/remote-job-match-alerts/pricing) on December 16, 2026. Data collection and delivery are separate. Check the [calculator](https://kiolabs-job-alerts.branchingheath17.chatgpt.site/?utm_source=github&utm_medium=guide&utm_campaign=newsletter#cost) before scheduling.

Set a per-run cap in Apify. Allow $0.31 for up to 1,000 jobs, the maximum for one snapshot. Do not retry an uncertain run until you have checked its outcome. KioLabs maintains the paid Actor and publishes these examples for free.
