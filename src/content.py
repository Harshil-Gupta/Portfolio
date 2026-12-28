github = 'https://github.com/Harshil-Gupta'
scholar = 'https://scholar.google.com/citations?user=YOvE9DkAAAAJ&hl=en'
resume = 'https://drive.google.com/file/d/126G6AYmrLniSrF8OSPeGXxochpVsKKIR/view?usp=sharing'
antara = 'https://antara.harshilgupta.workers.dev/'
profiles = [('LinkedIn','https://www.linkedin.com/in/harshilgupta28/'),('GitHub',github),('Google Scholar',scholar),('X','https://x.com/HarshilG28'),('Résumé',resume)]
research_repo = github+'/frontier-ai-research'
research_sources = {
    'rewards': ('Designing evidence for a reward', 'research/verifiable-rewards.md'),
    'environments': ('Comparing training environments', 'research/curriculum-evidence.md'),
    'transfer': ('Synthetic transfer experiment and code', 'experiments/transfer-results.md'),
    'benchmarks': ('Screening agent benchmarks for failures', 'research/benchmarks.md'),
    'repair': ('Evidence review on diagnosis and repair', 'research/repair-evidence.md'),
}
projects = [
 ('AURA','Production · Salesforce','When checkout slows down, how can an engineer tell which change caused it?',
 'I helped split one troubleshooting agent into parallel investigations. A reconciler traces claims to tool calls and withholds low-confidence answers. I built a Neo4j graph covering roughly 300 infrastructure node types and automated weekly feedback reporting, saving 4–6 hours per week.',
 'TypeScript · Mastra · MCP · Neo4j','aura','aura',[('Team talk','https://www.youtube.com/watch?v=k4b3m1pFbUM')]),
 ('Frontier AI Research','Independent · Paused','Does a better score in one environment translate into better decisions elsewhere?',
 'I study reinforcement learning environments, reward checks and transfer between tasks. The public repository includes evidence reviews, reproducible synthetic experiments and negative results.',
 'Simulation · Verifiable rewards · Evaluation','transfer','research',[('GitHub',research_repo)]),
 ('Hisaab AI','Prototype','How can a spoken instruction become a business transaction the owner can check?',
 'I built a voice-first agent that turns speech into a structured action plan. The owner approves the action before execution. A deterministic check reconciles the resulting records with the plan. The documented evaluation suite uses mocks, so it cannot establish live transaction reliability.',
 'Next.js · PostgreSQL · Sarvam','voice','hisaab-ai',[('GitHub',github+'/Hisaab-AI')]),
 ('Prove It','Prototype','Did a Solana token actually reach the price someone claimed on X?',
 'I built a fact-checking agent that compares a price claim with observed swaps and finalized Solana transactions. Each verdict links to the trades behind it and explains where the search stopped.',
 'TypeScript · Solana · CoinGecko','proof','prove-it',[('Live demo','https://harshil-gupta.github.io/prove-it-solana/'),('GitHub',github+'/prove-it-solana')]),
 ('Antara','Personal project','Can you name a song from its opening seconds?',
 'I designed a mobile guessing game around one guess and three progressively longer audio clues. The Android version supports offline play. On the web, a daily puzzle gives everyone the same challenge.',
 'Android · Web · Audio playback','music','antara',[('Daily puzzle',antara+'daily-puzzle.html'),('Website',antara),('Android','https://play.google.com/store/apps/details?id=com.antara.app')])
]
topics = [
 ('rewards','Reward correctness and verifiable rewards','Can a verifier give full credit when an agent leaves the wrong state behind?',
 'Compare a text match with a direct check of the resulting state. Include actions that report success but change nothing.',
 'If 8 of 10 accepted actions changed the state correctly, precision is 8 ÷ 10 = 80%. Inspect the two false accepts separately.',
 'A state check can miss unintended side effects. Which invariants must also hold?'),
 ('environments','Training environment selection','Which practice tasks make the best use of a fixed interaction budget?',
 'Compare a targeted mix of simulated tasks with uniform sampling. Keep the starting agent, interaction budget and evaluation tasks fixed.',
 'At 1,000 interactions, a rise from 40 to 46 solved tasks means 6 additional solves per 1,000 interactions. Compare that gain with uniform sampling.',
 'Interactions can vary in cost. Would the ranking change under a fixed time budget?'),
 ('transfer','Cross-environment generalization and negative transfer','Can an agent improve on its practice task while losing a skill elsewhere?',
 'Compare the same agent before and after practice against a no-practice baseline. Report changes for each environment before averaging.',
 'A gain of 12 percentage points in one task and a loss of 8 in another average to +2 points at equal weight. That average hides a regression.',
 'Differences in task difficulty can distort comparisons. Does the loss repeat across seeds?'),
 ('benchmarks','Benchmark and evaluation reliability','Would a different set of tasks reverse the ranking of two agents?',
 'Run both agents on identical tasks. Compare a single aggregate score with paired differences and resample task families together.',
 'If A alone solves 9 tasks and B alone solves 7 out of 100, the paired gap is (9 − 7) ÷ 100 = 2 percentage points.',
 'Repeated variants may share a failure mode. How many independent task families support the ranking?'),
 ('repair','Agent repair and self-improvement','Does feedback correct a recurring error or just help an agent retry?',
 'Compare a feedback-guided retry with a fresh attempt under the same tool budget. Recheck previously successful tasks for regressions.',
 'If a repair fixes 5 failures but breaks 3 successes in 20 tasks, the net gain is (5 − 3) ÷ 20 = 10 percentage points.',
 'A second attempt adds compute. How much of the gain remains on new tasks with a matched budget?')
]
jobs = [
 ('Dec 2025 — Present','Salesforce','AI Engineer / Senior Software Engineer · Bangalore','I build multi-agent incident investigation systems, evaluate the evidence behind answers and test safeguards for write operations and prompt injection. I replaced a weekly manual report with a dashboard using stratified feedback samples.'),
 ('Dec 2026 · Paused','Independent research','AI researcher','I explore agent learning in simulated environments, with a focus on verifiable feedback and negative transfer.'),
 ('2023 — 2025','NatWest Group','Senior Software Engineer / Software Engineer','I migrated Oracle data to S3 with Airflow and tuned EMR, cutting storage costs by up to 25% and compute costs by nearly 40%. I built Kafka-to-Parquet pipelines and onboarded 5+ data products with quality checks.'),
 ('Jun — Aug 2022','Royal Bank of Scotland','Machine Learning and Operations Intern · Gurugram','I helped build an MLOps framework for a customer conversation intelligence model, wrote monitoring scripts and gathered labels for validation.')]
skills = [
 ('AI and agent engineering','Mastra, MCP, retrieval, agent orchestration, knowledge graphs'),
 ('ML research and evaluation','Python, simulation environments, verifiable rewards, feedback sampling, prompt-injection testing'),
 ('Backend and distributed systems','TypeScript, Python, FastAPI, REST, GraphQL, Kafka, PostgreSQL, Neo4j'),
 ('Data and cloud infrastructure','AWS, GCP, EMR, S3, Airflow, SQL, Parquet, AWS Deequ'),
 ('Developer tools and reliability','Docker, Kubernetes, Terraform, monitoring, feature flags, runtime kill switches')]
