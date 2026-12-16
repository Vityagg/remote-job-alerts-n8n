# Turn a job feed into an editor shortlist and daily counts

Two familiar jobs just became eligible. One opened to Europe and another raised its salary floor. A third job appeared for the first time. This n8n workflow puts all three in one Excel file and holds a fourth job for a location check.

**Need real listings first?** [Open the Jobicy newsletter preset on Apify](https://apify.com/kiolabs/remote-job-match-alerts/examples/monitor-remote-engineering-jobs-for-a-newsletter?utm_source=github&utm_medium=feed_kit&utm_campaign=editor). The preset checks titles for *engineer*. On the first run, open **Job decisions** and filter **eligibility** to **in**. On later successful runs, review **notify** set to **true**. A 100-row check costs $0.031 in Actor events at 512 MB. The preset does not send emails. Use the offline fixture below to try the workflow without an Apify run.

## Try it without credentials

Save [feed-review.n8n.json](feed-review.n8n.json). In a blank n8n workflow, choose **Import from File**, then **Execute workflow**. The manual example uses [six fictional listings](https://github.com/Vityagg/remote-job-alerts-n8n/tree/main/newsletter) with synthetic keys and summary metadata. It makes no external calls, runs no Actor and sends nothing.

| Open this node | Example output |
| --- | --- |
| **Download shortlist → Binary** | Download `editor-shortlist.xlsx` with Product Designer, Data Analyst and UX Researcher. Each row has a reason and a next step. |
| **Manual checks** | Hold the Technical Writer role. Its work country is unconfirmed. |
| **Daily metrics** | Six decisions, four currently eligible, one outside the filters and one unknown. Of three candidates, two became eligible and one is new. |

The fourth eligible job still fits and needs no repeat. A quiet day produces daily counts and no workbook. Dashboard teams can store one metrics row per monitor and snapshot. Eligibility and status describe the same jobs from different angles. Avoid adding those counts together.

## Use your own Apify dataset

Already running [Remote Job Match Alerts](https://apify.com/kiolabs/remote-job-match-alerts?utm_source=github&utm_medium=workflow&utm_campaign=feed_review)? Reuse its completed output. For a new monitor, turn off **Use built-in Jobicy feed** and give the paid Actor a fresh, complete source dataset of up to 1,000 jobs. Keep one monitor name, one trigger and stable filters. The first run sets a quiet baseline. Check [pricing](https://apify.com/kiolabs/remote-job-match-alerts/pricing) and set a per-run spending cap before starting.

Copy **Check one complete run** and its four downstream nodes into your existing workflow. Feed it **one n8n item** assembled from a single Actor run. Omit the sample flag. The example node shows the expected shape.

| Field | Map from your workflow |
| --- | --- |
| `snapshotDay` | Date of the source snapshot, such as `2026-12-16`. Use a consistent time zone. |
| `runStatus` | The comparison run's actual status. Only `SUCCEEDED` passes. |
| `summary` | Parsed `SUMMARY` record from that run's default key-value store, including version, demo flag, counts and alerts. |
| `body` | Full array of **Job decisions** from the comparison run's default output dataset, with all fields. Include quiet rows and reviews. Use `[]` for a verified empty run. |

Verify that the source snapshot is complete and reconcile its size with the decisions before handing off. The branch checks status counts and alert totals, including on quiet days. It selects only `notify === true` candidates with valid keys, collapses duplicate copies within that batch and stops on conflicting keys. Save each notification key in your own delivery system to prevent repeat sends across executions.

Review originals and reuse rights before publishing. The workbook protects formula-like text and omits links outside a limited set of HTTPS paths. Treat every listing as untrusted. A missing job does not prove a closure.

## Verification

The fictional example ran locally in n8n 2.50.12 on Node.js 24.24.0. The workbook contained three data rows and no formulas. Run `node --test feed-review.test.mjs` in this folder to check the workflow logic, including a 1,000-row synthetic batch. Live customer data and delivery were outside this test.
