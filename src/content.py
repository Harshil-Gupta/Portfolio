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
 'AURA helps 10+ Salesforce teams investigate Kubernetes incidents and has reduced on-call time by 43%. I built the infrastructure graph and the LLM judges that challenge each proposed cause against the evidence.',
 'TypeScript · Mastra · MCP · Neo4j','aura','aura',[('Team talk','https://www.youtube.com/watch?v=k4b3m1pFbUM')]),
 ('Frontier AI Research','Independent · Evaluation studies','Does a better score in one environment translate into better decisions elsewhere?',
 'If a booking request times out, should an agent try again? In my simulation, rewarding any booking encouraged retries that could double-book a slot. I published the code and the conditions that changed the result.',
 'Simulation · Verifiable rewards · Evaluation','transfer','research',[('Booking experiment',research_repo+'/blob/main/experiments/transfer-results.md'),('GitHub',research_repo)]),
 ('Hisaab AI','Prototype','How can a spoken instruction become a business transaction the owner can check?',
 'I built a voice agent for Indian shop owners. A single spoken order becomes a plan the owner can approve before the ledger changes. All 298 mock evaluation cases passed, including checks for duplicate payments.',
 'Next.js · PostgreSQL · Sarvam','voice','hisaab-ai',[('GitHub',github+'/Hisaab-AI')]),
 ('Prove It','Prototype','Did a Solana token actually reach the price someone claimed on X?',
 'I built an agent that checks price claims on X against Solana trades. A receipt can show that a token traded at a given price. It can’t prove the person who posted the claim made that trade.',
 'TypeScript · Solana · CoinGecko','proof','prove-it',[('Live demo','https://harshilgupta.si/prove-it-solana/'),('GitHub',github+'/prove-it-solana')]),
 ('Antara','Personal project','Can you name a song from its opening seconds?',
 'I designed a music game with three increasingly long audio clues and one guess. Players can go offline on Android, compare answers to a daily web puzzle or join friends in a live round.',
 'Android · Web · Audio playback','music','antara',[('Daily puzzle',antara+'daily-puzzle.html'),('Website',antara),('Play with friends',antara+'party')])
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
 ('Dec 2025 — Present','Salesforce','AI Engineer / Senior Software Engineer · Bengaluru','I helped split a single troubleshooting agent into parallel investigations. I built a graph covering roughly 300 infrastructure node types and automated weekly feedback reports, saving 4–6 hours a week.'),
 ('Dec 2026 · Ongoing','Independent research','AI researcher','I study how the choice of training environment affects agent behavior. In a four-game comparison, one fallback choice accounted for the entire apparent advantage. The comparison left the broader question open.'),
 ('Jul 2023 — Nov 2025','NatWest Group','Software Engineer → Senior Software Engineer · Gurugram','I built AWS infrastructure that processed 1 TB a day. CloudWatch monitoring cut incident response time for Kafka pipelines by 65%. I also migrated Oracle data to S3 and tuned EMR, cutting storage costs by up to 25% and compute costs by nearly 40%. I was promoted in April 2025.'),
 ('Jun — Aug 2022','Royal Bank of Scotland','Machine Learning and Operations Intern · Gurugram','I contributed deployment pipelines and monitoring scripts for a model that analyzed customer conversations. I also gathered labeled examples for validation.'),
 ('Contract · Remote','Alignerr','AI Evaluator / Trainer','I reviewed model responses for factual accuracy, tested generated code for correctness and checked whether agents used tools as the task required. I also labeled examples for training.')]
skills = [
 ('AI and agent engineering','TypeScript, Mastra, MCP, retrieval-augmented generation, Neo4j, Amazon Neptune'),
 ('ML research and evaluation','Python, TensorFlow, simulation environments, verifiable rewards, tool-use evaluation, stratified feedback sampling'),
 ('Backend and distributed systems','Java, Go, FastAPI, REST, GraphQL, Kafka, PostgreSQL'),
 ('Data and cloud infrastructure','AWS, GCP, Spark, EMR, S3, Glue, Airflow, SQL, Parquet, AWS Deequ'),
 ('Developer tools and reliability','Docker, Kubernetes, Terraform, CloudWatch, Prometheus, Argus, prompt-injection testing')]
