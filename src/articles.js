export const articles = {
  'why-agent-evals-matter': {
    title: 'Why agent evals matter',
    dek: 'A practical approach to comparing coding agents: stable tasks, independent checks and enough evidence to explain a regression.',
    evals: true,
    sections: [
      ['Define what a successful task means', [
        'A coding agent can produce a convincing explanation and still leave the repository broken. An evaluation needs an observable outcome: the reported bug is fixed, related behavior still works and the change stays within the permitted scope. The completion message is useful context, but it is not a grader.',
        'Start with failures the team already understands. A validation edge case, a recovery path or a change that must preserve an existing API is easier to grade than an open-ended request to improve a codebase. Verify that the task fails on the original revision and that the checks can distinguish a valid repair from an unrelated edit.',
      ]],
      ['Control the inputs to each attempt', [
        'The configuration includes the model, instructions, tools, reasoning settings and execution permissions. Record all of them. Pin the repository baseline, version the task and freeze the suite before comparing configurations. Run each attempt in a fresh worktree so a previous attempt cannot leave useful edits behind.',
        'Change one input when you need to attribute a difference to that input. If the model and instructions both change, the result compares two complete configurations. It does not isolate the effect of the model upgrade. Setup commands and graders also need validation: a broken dependency should not be mistaken for an agent regression.',
      ]],
      ['Grade the result independently', [
        'Use executable checks for behavior, file assertions for required artifacts and diff constraints for scope. A regression check should reproduce the original failure and pass after a valid fix. Existing tests help detect collateral changes, but a green suite is only evidence for the behavior it covers.',
        'Keep outcome grading separate from trace inspection. The final repository and checks tell you whether the task succeeded; the trace helps explain the route taken. Held-out checks reduce direct exposure to the grader. They do not make the execution environment a hardened boundary against malicious code.',
      ]],
      ['Report operational failures alongside task results', [
        'Suppose ten attempts are scheduled: six pass, two fail their checks, one times out and one cannot start. The conditional task result is six passes among eight attempts with a functional result. The operational report still needs to show the timeout and setup error, and only six of the ten scheduled attempts produced a verified pass.',
        'State the denominator and the treatment of timeouts before presenting a percentage. Otherwise a system can appear to improve simply because difficult attempts stop producing results. Record unavailable token usage as unknown; treating it as zero also distorts comparisons.',
      ]],
      ['Compare matched cases and repeat the runs', [
        'Inspect which cases improved and which regressed before trusting an aggregate score. A configuration that gains one easy task and loses a critical recovery path may be a poor release even if its overall pass rate rises.',
        'Repeat attempts under the same conditions to observe variability. Repeated runs on one case describe reliability on that case; they are not independent evidence about a wider range of tasks. Report uncertainty and keep the conclusion proportional to the suite’s coverage.',
      ]],
      ['Measure cost and time without mixing phases', [
        'Measure agent execution separately from setup and scoring. Keep timeouts, concurrency and machine conditions visible. A slow dependency install or an overloaded runner can dominate elapsed time without saying anything about the agent.',
        'Record available token usage. If estimating monetary cost, retain the pricing assumptions used for that calculation. Compare efficiency among configurations that meet the required correctness level; a faster failed attempt is not equivalent to a successful one.',
      ]],
      ['Retain enough evidence to investigate a result', [
        'Keep the task revision, configuration snapshot, source diff, grader output, ordered events and raw trace for every attempt. A retry should create another record. Overwriting the first failure with a later success removes evidence of instability.',
        'This is the workflow implemented in Agent Workbench’s local Evals lab. Its five-case T3 Code comparisons remain inconclusive. The suite can help detect regressions in those tasks, but the available evidence does not support a general model ranking. Add confirmed user failures to the suite and run it before meaningful agent changes; offline coverage still needs production feedback.',
      ]],
    ],
  },
  'why-an-ai-agent-should-not-verify-its-own-repair': {
    title: 'Why an AI agent should not verify its own repair',
    dek: 'Let the agent propose and test a patch. Give a separate verifier responsibility for the final result.',
    sections: [
      ['A completion claim is not a verification result', [
        'An agent starts with a diagnosis, changes the code and explains why the change should work. Asking it to review that explanation gives it another opportunity to reason, but does not introduce independent evidence. The diagnosis and the review can share the same incorrect assumption.',
        'The distinction matters in incident response. A patch can address the model’s proposed cause while leaving the observed failure intact. A successful result therefore needs to come from checks against the system, rather than from the plausibility of the repair narrative.',
      ]],
      ['Separate proposal, permission and verification', [
        'In IncidentLab, model adapters receive bounded evidence and propose a repair. Human approval and deterministic policy govern whether the workflow may proceed. A separate verifier executes checks and records their outputs. The model does not author the final status.',
        'Using a second model would not establish this separation by itself. The relevant boundary is authority: which component can choose the checks, execute the candidate and declare the outcome? Independent verification requires a result derived from recorded checks, even if the proposing agent also runs tests during development.',
      ]],
      ['Check the baseline before the candidate', [
        'Reproduce the incident against a pinned source revision before applying a repair. If the baseline no longer fails, a passing candidate cannot establish that the patch fixed the reported problem. The environment, reproduction or incident definition may have changed.',
        'Then apply the candidate and run the fixed verification sequence: compilation, static analysis, unit and integration checks, and incident replay. Retain each result. A useful record lets a reviewer distinguish a build failure from a failed regression check without interpreting the agent’s summary.',
      ]],
      ['Validate the patch before executing it', [
        'A generated diff is executable input to the rest of the workflow. Deterministic rules should reject candidates that violate path, size, secret, syntax or clean-application policy before sandbox execution. Failure to validate a rule must block progression rather than silently permitting it.',
        'Policy and verification answer different questions. A permitted patch can still be incorrect. A patch that passes a test can still exceed the allowed change scope. Both results are needed before treating a repair as acceptable.',
      ]],
      ['Represent missing evidence explicitly', [
        'A failed check provides a result. A check that never ran, a missing signal or a broken environment provides insufficient evidence. Collapsing these cases into a pass/fail summary hides the difference between an incorrect repair and a repair that could not be assessed.',
        'IncidentLab keeps failed and inconclusive outcomes separate. A generated explanation cannot compensate for a missing verification result. This makes incomplete runs visible to a reviewer and preserves the reason a workflow stopped.',
      ]],
      ['Keep the security claim within the tested scope', [
        'IncidentLab runs checks in non-root containers with networking disabled and resource limits. The model worker does not receive the Docker socket. These controls reduce execution privileges within the project’s controlled scenarios.',
        'They do not establish a hardened environment for arbitrary untrusted repositories. Independent grading improves the credibility of an outcome; it does not, by itself, make running the candidate safe. Verification coverage and execution isolation need separate review.',
      ]],
    ],
  },
  'designing-an-evidence-backed-incident-workflow': {
    title: 'Designing an evidence-backed incident investigation workflow',
    dek: 'How IncidentLab moves from stored telemetry to an approved patch and a separately verified result.',
    sections: [
      ['Store observations before generating a diagnosis', [
        'An investigation needs a stable account of what happened. IncidentLab collects attributable traces, metrics, logs and pinned source before asking a model to explain the failure. Stored evidence gives the reviewer something concrete to inspect when a diagnosis makes a claim.',
        'This also separates an observation from an inference. Telemetry can establish that a pool was exhausted; the explanation of why it happened is still a hypothesis. A diagnosis should cite its supporting observations and leave evidence gaps visible.',
      ]],
      ['Give state and execution explicit owners', [
        'React provides the review interface. FastAPI and PostgreSQL own application state and stored evidence. Temporal coordinates the durable investigation workflow. Model adapters receive bounded context; a separate verifier owns sandbox execution.',
        'This division keeps generated text from becoming workflow authority. The model can propose a diagnosis or repair, while persisted state records whether approval occurred, whether policy accepted the candidate and what verification actually returned.',
      ]],
      ['Make approval a persisted checkpoint', [
        'A prompt asking an agent to wait does not enforce a workflow transition. The application needs a checkpoint that prevents repair generation until a human decision changes the stored state.',
        'Approval permits the next step; it does not certify the repair. A reviewer can agree that a hypothesis is worth testing without knowing whether the resulting patch will work. Policy checks and verification remain necessary after that decision.',
      ]],
      ['Apply deterministic rules to the candidate', [
        'Represent the repair as a unified diff and validate it before execution. IncidentLab checks path, size, secret, syntax and clean-application rules. These checks limit what the candidate is allowed to change and reject invalid proposals without relying on another model judgment.',
        'The rules fail closed. If the system cannot establish that a candidate complies, it cannot safely infer permission to proceed. A rejected candidate remains a proposal, with the rejection available for review.',
      ]],
      ['Derive the outcome from recorded checks', [
        'The verifier reproduces the baseline, applies the candidate and runs compilation, static analysis, unit and integration tests, and repeated incident replay. Each phase provides evidence for a different part of the repair claim.',
        'Successful, failed and inconclusive outcomes remain distinct. Closed and cancelled runs are tracked separately. A timeout or missing signal should remain visible in the result rather than being rewritten into a confident explanation.',
      ]],
      ['Distinguish the browser replay from a live run', [
        'The public browser demo uses saved investigation data and guided replays. It shows the review flow without requiring an account, backend or API key. The local Docker Compose system runs the workflow, telemetry stack, model integration and sandboxed verifier.',
        'The implemented scenarios cover database pool exhaustion and inventory underflow. That is a bounded demonstration of the design. It is not evidence that the system can diagnose arbitrary production incidents or safely execute patches from arbitrary repositories.',
      ]],
    ],
  },
  'cutting-token-costs-in-incidentlab': {
    title: 'Cutting token costs in IncidentLab',
    dek: 'Three targeted payload and schema optimizations cut token usage by 60–71% on gpt-5.4-mini while keeping all seven sandbox checks passing.',
    category: 'Token efficiency',
    benchmarkSectionIndex: 2,
    highlights: [
      { label: 'POOL EXHAUSTION', value: '-71.3%', detail: '14,650 → 4,209 tokens · -74.1% cost' },
      { label: 'MUTATION CACHE', value: '-59.8%', detail: '13,097 → 5,265 tokens · -57.7% cost' },
      { label: 'SANDBOX CHECKS', value: '7 / 7', detail: 'All mandatory checks still pass' },
    ],
    benchmarks: [
      {
        caption: 'pool-exhaustion (gpt-5.4-mini · diagnosis-v2 · repair-v8)',
        headers: ['Metric', 'Baseline', 'Phase 1+2', 'Phase 1+2+3', 'Total delta'],
        rows: [
          ['Diagnosis input tokens', '6,763', '1,647', '1,274', '-81.2%'],
          ['Diagnosis output tokens', '1,585', '334', '290', '-81.7%'],
          ['Diagnosis latency', '12,313 ms', '4,673 ms', '3,837 ms', '-68.8%'],
          ['Repair input tokens', '5,875', '3,465', '2,496', '-57.5%'],
          ['Repair output tokens', '427', '278', '149', '-65.1%'],
          ['Repair latency', '3,742 ms', '3,905 ms', '1,908 ms', '-49.0%'],
          ['Total tokens', '14,650', '5,724', '4,209', '-71.3%', true],
          ['Estimated cost', '$0.018533', '$0.006588', '$0.004804', '-74.1%', true],
          ['Sandbox checks', '7/7 PASS', '7/7 PASS', '7/7 PASS', 'Unchanged'],
        ],
      },
      {
        caption: 'mutation-response-cache (gpt-5.4-mini · diagnosis-v2 · repair-v8)',
        headers: ['Metric', 'Baseline', 'Phase 1+2', 'Phase 1+2+3', 'Total delta'],
        rows: [
          ['Diagnosis input tokens', '5,516', '1,591', '1,235', '-77.6%'],
          ['Diagnosis output tokens', '2,240', '639', '389', '-82.6%'],
          ['Diagnosis latency', '16,545 ms', '5,357 ms', '4,126 ms', '-75.1%'],
          ['Repair input tokens', '4,879', '2,904', '2,833', '-41.9%'],
          ['Repair output tokens', '462', '449', '808 (with retry)', '+74.9%'],
          ['Total tokens', '13,097', '5,583', '5,265', '-59.8%', true],
          ['Estimated cost', '$0.019955', '$0.008268', '$0.008438', '-57.7%', true],
          ['Sandbox checks', '7/7 PASS', '7/7 PASS', '7/7 PASS', 'Unchanged'],
        ],
      },
    ],
    sections: [
      ['The goal', [
        'Every optimization was benchmarked on the live Docker Compose stack (`gpt-5.4-mini`, `diagnosis-v2`, `repair-v8`) under one rule: **all seven mandatory Docker sandbox checks had to pass**. Diagnosis latency also fell by **68.8%** on `pool-exhaustion` and **75.1%** on `mutation-response-cache`.',
      ]],
      ['What changed', [
        {
          phase: 'PHASE 01',
          heading: 'Payload deduplication & compaction',
          items: [
            '**Drop duplicate source copies:** Repair requests sent both raw `content` and `numbered_content`. Stripping `content` from the serialized OpenAI payload while keeping it locally for unified diffs removed a full duplicate file.',
            '**Trim repair metadata:** Reduced `approved_hypothesis` to `{summary, mechanism, confidence}` and `failing_reproduction` to `{statuses, responses, failure}`—dropping UUIDs, timestamps, request IDs and prompt versions.',
            '**Compact diagnosis JSON:** Removed redundant `allowed_evidence_ids`, omitted empty tool results or `null` feedback and serialized JSON with compact separators.',
          ],
        },
        {
          phase: 'PHASE 02',
          heading: 'Telemetry compaction & output bounds',
          items: [
            '**Structured tool compaction:** Lowered `MAX_TOOL_RESULT_BYTES` from **32 KB to 4 KB**. `fetch_trace` keeps up to 3 traces / 15 spans without noisy `otel.*` tags; `search_logs` keeps 5 Loki streams × 25 lines; `query_metric` summarizes Prometheus series as `{metric, samples, first, last}`.',
            '**Tighter diagnosis schema:** Dropped unused `proposed_checks`, capped `hypotheses` at **2**, bounded `summary` (240 chars) and `mechanism` (600 chars), lowered `max_output_tokens` from **1,800 to 1,000** and skipped round-two queries when initial evidence already pinpoints the cause.',
          ],
        },
        {
          phase: 'PHASE 03',
          heading: 'Source slicing, short aliases & cache alignment',
          items: [
            '**Focused source window:** Sliced repair context to a **35-line radius** around active scenario markers with exact 1-based line numbers (falling back to the full file if none match), cutting **~970 repair input tokens** on `sample_service/app.py`.',
            '**Single-candidate repair:** Defaulted repair to `max_length=1` (`max_output_tokens=1400`), relying on the existing one-retry policy feedback loop if the first candidate is rejected.',
            '**Short evidence aliases:** Deterministically mapped `ev-<uuid>` to `E1`, `E2`, … at the OpenAI boundary and mapped citations back before validation, saving **~350–400 input** and **~50–100 output tokens** per diagnosis call.',
            '**Cache-friendly key order:** Ordered JSON keys **static-first, dynamic-last** (removing `sort_keys=True`) so automatic prompt caching maximizes shared prefix hits across multi-round calls and retries.',
          ],
        },
      ]],
      ['Live benchmark comparisons', [
        'Measured end to end via `GET /runs/<run_id>/model-usage`. On **`pool-exhaustion`**, tokens, latency and cost dropped in every phase. On **`mutation-response-cache`**, single-candidate repair triggered a policy retry in Phase 3 (**808** vs. **449** repair output tokens), nudging cost from **$0.008268** to **$0.008438** even as total tokens fell to **5,265**.',
      ]],
      ['Verification and scope', [
        'Future prompt or schema edits are gated by `ruff`, diagnosis and repair unit tests, a worker rebuild and a live comparison against these baselines. Numbers apply to these two controlled scenarios on `gpt-5.4-mini`; other repositories and failure modes will vary.',
      ]],
    ],
  },
  'taking-incidentlab-to-production': {
    title: 'Taking IncidentLab to production',
    dek: 'Blueprint for evolving IncidentLab from local scenarios into a production SRE triage and draft-PR copilot.',
    category: 'Production architecture',
    benchmarkSectionIndex: 2,
    highlights: [
      { label: 'OPERATING MODEL', value: 'Draft PR', detail: 'Human review & CI remain the merge gate' },
      { label: 'ROLLOUT', value: '3 phases', detail: 'Shadow triage → revert PRs → scoped fixes' },
      { label: 'LLM COST / INCIDENT', value: '~$0.005–0.009', detail: 'Full diagnosis + repair on gpt-5.4-mini' },
    ],
    benchmarks: [
      {
        caption: 'Recommended phased production rollout',
        align: 'left',
        headers: ['Phase', 'Scope', 'Risk', 'Value delivered'],
        rows: [
          ['Phase 1: Shadow Triage', 'Alert webhook → evidence collection → cited Slack diagnosis (no code edits).', 'Very low (read-only)', 'Immediate MTTR reduction; builds trust in citations and gap reporting.'],
          ['Phase 2: Deploy Correlation', 'Correlate alerts with git diff prev..current; propose revert or flag-rollback draft PRs.', 'Low (human-reviewed PRs)', 'Fast mitigation for the most common class of production regressions.'],
          ['Phase 3: Scoped Repairs', 'Bounded patch generation + microVM verification + draft PRs for fast (<2 min) test suites.', 'Medium (policy + microVM)', 'End-to-end verified fix drafts for recurring or localized bugs.'],
        ],
      },
    ],
    sections: [
      ['Target operating model', [
        'IncidentLab should **not** be positioned as an autonomous bot that merges or deploys code. Its target role is an **evidence-backed incident triage and draft-PR copilot**: trigger on real alerts, collect immutable telemetry within bounded budgets, post cited diagnoses in Slack and open sandbox-verified **draft PRs** for normal human review.',
        'The core primitives—durable Temporal workflows, hash-verified artifacts, deterministic repair policy, explicit approval checkpoints and a separate privileged verifier—already match this operating model.',
      ]],
      ['Six architectural shifts for production', [
        {
          phase: 'SHIFT 01',
          heading: 'Replace fixture replay with alert ingestion',
          items: [
            '**Signed webhooks:** Replace local fault fixtures (`sample_service/`) with Alertmanager, PagerDuty, Datadog or Sentry ingestion, normalizing `{service, environment, alert_name, alert_window_start, alert_window_end, trace_ids, deployed_commit_sha}`.',
            '**Alert storm deduplication:** Derive the Temporal workflow `idempotency_key` from `(alert_fingerprint, service, time_bucket)` so bursts do not spawn duplicate runs.',
          ],
        },
        {
          phase: 'SHIFT 02',
          heading: 'Connect production observability backends',
          items: [
            '**Read-only scoped access:** Point collectors at Tempo/Jaeger, Prometheus/Mimir/Thanos and Loki/Datadog/Elastic using tenant-scoped service tokens.',
            '**Bounded queries & explicit gaps:** Always filter by `service`, `cluster`/`env` and `alert_window` under strict timeouts and byte limits (`MAX_TOOL_RESULT_BYTES`), recording `kind="gap"` evidence when backends are slow or rate-limited.',
          ],
        },
        {
          phase: 'SHIFT 03',
          heading: 'Service catalog & deploy-diff context',
          items: [
            '**Registry-backed routing:** Replace hardcoded paths with Backstage or versioned YAML mapping `service -> repository_url + default_branch + test_command + owner_team`.',
            '**High-signal context assembly:** Pull bounded context from recent deploy diffs (`git diff prev..current`), ±35-line stack-trace/failing-span windows and recent config or feature-flag flips.',
          ],
        },
        {
          phase: 'SHIFT 04',
          heading: 'MicroVM isolation & target-repo CI',
          items: [
            '**Stronger sandbox boundary:** Move from shared-kernel Docker to **Firecracker, Kata Containers or gVisor microVMs** (or ephemeral isolated GitHub Actions / Buildkite runners) for arbitrary multi-language repos.',
            '**Repo-owned checks:** Execute the target repo’s deterministic CI checks (build, lint, unit tests, optional scrubbed regression test) and never let model output modify verification commands, CI configs or lockfiles.',
          ],
        },
        {
          phase: 'SHIFT 05',
          heading: 'Enterprise auth, RBAC & DLP',
          items: [
            '**Identity & permissions:** Put OIDC/SSO (Okta, Google Workspace, GitHub Enterprise) in front of the API/UI, derive `actor` strictly from verified JWT claims and scope approvals to the owning team.',
            '**Data redaction & privacy:** Scrub PII and secrets (Presidio + TruffleHog/Gitleaks patterns) before LLM calls and route adapters to private VPC/enterprise endpoints (Azure OpenAI, Vertex AI, Bedrock) with zero data retention.',
          ],
        },
        {
          phase: 'SHIFT 06',
          heading: 'Slack, incident trackers & GitHub draft PRs',
          items: [
            '**Meet engineers in Slack:** Post cited diagnoses, evidence links and signed **Approve Repair / Reject** buttons directly into the incident channel, linked to Jira, Incident.io or PagerDuty timelines.',
            '**Draft PRs with normal gates:** On approval and verified sandbox pass, open a **draft PR** with citations and check logs, keeping `CODEOWNERS` review and repository CI as the merge gate.',
          ],
        },
      ]],
      ['Recommended phased rollout', [
        'Start read-only so on-call engineers can validate citation quality and gap reporting before enabling automated draft PRs.',
      ]],
      ['Key metrics to track', [
        {
          items: [
            '**Diagnosis usefulness rate:** % of Slack triage posts marked helpful by on-call engineers.',
            '**Citation integrity & gap rate:** % of citations resolving to verified artifacts and % of runs with telemetry gaps (exposes observability blind spots).',
            '**Time to first hypothesis:** Seconds from alert fire to posted Slack diagnosis (**target: <30s**).',
            '**Verified draft-PR acceptance rate:** % of verified draft PRs merged (with or without minor edits) vs. closed.',
            '**Cost per incident:** Total LLM + sandbox compute cost per alert (Phase 1–3 token baseline: **~$0.005–$0.009** per full diagnosis + repair on `gpt-5.4-mini`).',
          ],
        },
      ]],
    ],
  },
}
