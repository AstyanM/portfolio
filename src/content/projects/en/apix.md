---
title: "Apix"
description: "Sovereign internal platform for expert routing and project synergy detection, 100% local, air-gapped ready, and built without any generative LLM. Powered by a PostgreSQL + pgvector + pg_trgm hybrid search engine, strict 3-tier ACL isolation, an anti-overload shield, and GDPR/Works Council compliance by design."
cardDescription: "Sovereign internal platform for expert routing and project synergy detection, 100% local and LLM-free."
tags: ["llm-nlp", "web-app", "securite"]
cover: "../../../assets/images/projects/apix/cover.svg"
lang: en
draft: false
teamSize: 4
year: 2026
month: 12
repoUrl: "https://github.com/AstyanM/apix"
impact:
  - value: "0 LLM"
    label: "frugal local AI, 100% air-gapped"
  - value: "3 tiers"
    label: "of ACL isolation with SQL pre-filtering"
  - value: "98"
    label: "automated tests (68 backend + 30 frontend)"
  - value: "4 containers"
    label: "hardened sovereign Docker stack"
summary: "In large organizations, a stuck employee often ends up querying an external chatbot or rebuilding a tool that another team already maintains. Apix takes the opposite path by building a 'relational architecture': it instantly connects employees to the right internal experts and flags duplicate initiatives in real time, running 100% locally with zero generative LLM and without ever surveilling or ranking individuals."
conclusion: |
  Apix demonstrates that expert routing and duplicate-project prevention can be delivered in high-security environments (Defense, critical infrastructure, public sector, sensitive industry) without cloud dependencies or generative LLMs. Combining deterministic frugal AI with mandatory SQL pre-filtering guarantees white-box explainability, predictable operating costs, and strict compartmentalization of confidential programs.

  Its modular 80% core / 20% YAML runtime configuration split, paired with hard GDPR/Works Council technical locks (no individual rankings, 30-day nominative purge, full employee control over skills), provides a production-ready foundation for disconnected deployments.
appendix:
  structure:
    description: "4-container Docker monorepo: FastAPI backend (10 domain modules), React 19 frontend (6 feature slices), Build/Runtime configs, and Air-Gapped scripts"
    tree: |
      apix/
      ├── backend/app/
      │   ├── api/v1/                 # FastAPI REST endpoints
      │   ├── core/                   # Fail-fast runtime.yaml loader, safe logging
      │   ├── db/                     # Async SQLAlchemy 2, Alembic, demo seed
      │   └── modules/                # 10 isolated domain modules
      │       ├── auth_acl/           # OIDC/SAML SSO, AD groups, ACL pre-filtering
      │       ├── identity_org/       # Users, departments, job profiles, handover
      │       ├── skills_profile/     # Taxonomy, 1-click validation, masking
      │       ├── questions_rerouting/# Questions, temporality, rerouting chains
      │       ├── initiatives/        # Projects, ideas, duplicate radar, SHA-256 prior art
      │       ├── shield_fairness/    # Quotas, smoothing, Focus mode, emergencies
      │       ├── search_matching/    # Hybrid search + white-box scoring
      │       ├── embeddings_client/  # Local ONNX/FastEmbed client
      │       ├── connectors/         # Enterprise IT integration layer (20%)
      │       └── compliance_jobs/    # 30-day GDPR purge, maintenance, Hive aggregates
      ├── frontend/src/
      │   ├── app/                    # Routing, Auth & Runtime Config providers
      │   ├── shared/                 # Design system, API client, hooks
      │   └── features/               # 6 feature slices mirroring the backend
      │       ├── ask_routing/
      │       ├── rerouting_feedback/
      │       ├── initiatives/
      │       ├── profile_shield/
      │       ├── manager_workspace/
      │       └── admin_config/
      ├── config/
      │   ├── build/                  # Embedding model frozen at build (dev/prod/light)
      │   └── runtime/                # 20% business rules mounted :ro
      ├── deploy/                     # 4 Dockerfiles, Compose (dev/prod/airgapped), Nginx CSP
      ├── docs/                       # Product spec, architecture, STRIDE/GDPR security docs
      └── scripts/                    # Config validation, security audit, air-gapped export
  sources:
    - authors: "Malkov, Y. A., & Yashunin, D. A."
      year: 2018
      title: "Efficient and Robust Approximate Nearest Neighbor Search Using Hierarchical Navigable Small World Graphs (HNSW)"
      publisher: "IEEE Transactions on Pattern Analysis and Machine Intelligence"
      url: "https://arxiv.org/abs/1603.09320"
    - authors: "Chen, J., Xiao, S., Zhang, P., et al."
      year: 2024
      title: "BGE M3-Embedding: Multi-Lingual, Multi-Functionality, Multi-Granularity Text Embeddings Through Self-Knowledge Distillation"
      publisher: "arXiv"
      url: "https://arxiv.org/abs/2402.03216"
    - authors: "pgvector Contributors"
      year: 2024
      title: "pgvector — Open-source vector similarity search for Postgres"
      publisher: "GitHub"
      url: "https://github.com/pgvector/pgvector"
---

## 1. Sovereign Architecture & 80/20 Design

**Apix** is built as a **relational architecture** rather than another static wiki destined to go stale. It deliberately uses **zero generative LLMs**: no hallucinations, predictable latency on standard CPUs, complete sovereignty with zero outbound network calls, and full explainability for every recommendation.

The platform runs as a **4-container Docker topology** over an isolated internal network (`internal: true`):

```text
Browser (Light/Dark, Strict CSP)
  → frontend :8080 (Nginx unprivileged + React 19 / Vite SPA)
  → /api/v1/* → backend :8000 (Async FastAPI + Alembic + 10 domain modules)
      ├── db :5432 (PostgreSQL 16 + pgvector HNSW + pg_trgm + unaccent)
      ├── embeddings :8001 (ONNX / FastEmbed, HF_HUB_OFFLINE=1)
      └── config/runtime.yaml (mounted :ro — 20% business rules)
```

### 80% Core / 20% Configuration Split (Build vs Runtime)

To adapt across diverse organizations without forking the core codebase (80%), customization (20%) is separated into two strict layers:

- **Build configuration (`config/build/`)**: bakes the embedding model directly into the Docker image so nothing is ever downloaded at runtime (`paraphrase-multilingual-MiniLM-L12-v2` 384d in dev, `BAAI/bge-m3` 1024d in air-gapped production, and a deterministic `hash_local` encoder for offline CI).
- **Runtime configuration (`config/runtime/`)**: YAML file mounted read-only (`:ro`) and validated *fail-fast* by Pydantic v2 on startup. It governs shield quotas, Focus Mode durations, emergency matrices, manager approval workflows, and GDPR purge TTLs.

## 2. Hybrid Search Engine & White-Box Scoring

When an employee asks a question, Apix runs a two-stage workflow: first surfacing **similar past questions** (complete with temporality, expiration dates, and usefulness scores) to avoid redundant interruptions, then recommending **internal experts** backed by concrete evidence.

Expert ranking uses a deterministic, transparent white-box formula:

$$S_{\text{expert}}(q, u) = \Big( S_{\text{hybrid}}(q, u) + B_{\text{rerouting}}(q, u) \Big) \times F_{\text{freshness}}(u, q) \times F_{\text{smoothing}}(u)$$

Each term corresponds to a clear, auditable signal:

- **Hybrid score $S_{\text{hybrid}}(q, u)$**: blends dense semantic search (`pgvector` HNSW, **65%** weight) with exact lexical search (`tsvector` + `pg_trgm`, **35%** weight — essential for domain acronyms, program codenames, and regulatory references). Scores are weighted across accessible projects (**50%**), validated skills (**35%**), and job profiles (**15%**).
- **Rerouting feedback loop $B_{\text{rerouting}}(q, u)$**: when an expert redirects a question to a better-suited peer, Apix learns from these rerouting chains to improve future routing on related topics.
- **Temporal freshness $F_{\text{freshness}}(u, q)$**: favors recent hands-on experience via a smooth exponential decay:
  $$F_{\text{freshness}}(u, q) = 0.5 + 0.5 \cdot e^{-0.35 \cdot \Delta t}$$
- **Smoothing factor $F_{\text{smoothing}}(u)$**: dynamically adjusts ranking prominence based on recent solicitation load (the anti-overload shield).

![Figure 1 - Hybrid expert search and white-box explainability evidence](../../../assets/images/projects/apix/question_certificate_and_answers.png)

Figure 1 - Hybrid expert search with white-box explainability (matching projects and skills)

## 3. Projects, Ideas & Synergy Detection

Apix maintains a living catalog of internal initiatives with a configurable workflow: `Idea` → `Pending manager approval` → `Scoping` → `In progress` → `Deployed` or `Archived` (requiring an archival reason to preserve institutional lessons learned).

- **Real-time anti-duplicate radar**: as soon as a user drafts an idea or project, the hybrid engine surfaces similar initiatives — including archived ones — to prevent redundant engineering work and reuse past findings.
- **SHA-256 prior-art timestamping**: every submission receives a timestamped SHA-256 certificate that preserves original authors and co-initiators even if two overlapping initiatives are later merged.
- **Critical Review mode**: on each initiative page, Apix suggests volunteer peers from other departments by combining organizational distance with complementary skills to break down silos.

![Figure 2 - Projects & Ideas catalog with workflow and ACL visibility badges](../../../assets/images/projects/apix/project_and_ideas_section.png)

Figure 2 - Projects & Ideas catalog, approval workflow, and ACL visibility badges

![Figure 3 - Initiative detail view and cross-department peer suggestions](../../../assets/images/projects/apix/project_colleagues_suggestions.png)

Figure 3 - Initiative detail and cross-department peer suggestions (Critical Review)

## 4. Anti-Overload Shield & Employee Autonomy

Hard-blocking questions would backfire in real organizations: when a single specialist holds critical knowledge, censoring a request can stall an entire team. Apix instead applies **progressive load smoothing**:

- **7-day rolling weekly quota**: $F_{\text{smoothing}}(u)$ gradually lowers the prominence of heavily solicited experts over a rolling 7-day window while showing a transparent informational badge to requesters.
- **Focus Mode**: lets employees temporarily signal deep-work unavailability, with role-specific maximum durations and cooldowns defined in `runtime.yaml`.
- **Urgent-only status**: governed by a hierarchical permission matrix so priority escalations cannot be abused.

Employees retain complete ownership of their profiles: skills inferred from projects require **1-click validation**, and a **professional right to be forgotten** allows masking obsolete skills immediately at the SQL level.

![Figure 4 - Personal profile, weekly quota, and anti-overload shield](../../../assets/images/projects/apix/py_profile_empty_shield.png)

Figure 4 - Personal profile, weekly quota, and anti-overload shield (Focus Mode)

## 5. ACL Isolation, Air-Gapped Security & GDPR Compliance

### 5-Layer Defense in Depth

To safeguard sensitive programs, Apix enforces **3 visibility tiers** (`public`, `summary_only`, `restricted`) backed by five cumulative security layers:

1. **Identity & group resolution**: OIDC/SAML SSO authentication synchronized with Active Directory security groups.
2. **Mandatory SQL pre-filtering before `pgvector`**: vector similarity search never scans rows outside the caller's clearance, eliminating ranking or timing leaks.
3. **Physical embedding separation**: dedicated `public_embedding` and `private_embedding` columns guarded by a PostgreSQL `CHECK` constraint so restricted vectors can never leak into public indexes.
4. **Strict DTO projection**: API responses serialize only fields permitted for the caller's clearance level.
5. **Anti-existence-leak `404 Not Found` responses**: unauthorized resources always return `404` rather than `403`, preventing confidential project enumeration.

Skills are also strictly decoupled from classified projects so a user profile can never indirectly reveal the existence of a restricted program. All attack vectors are documented in a formal **STRIDE** threat model (`docs/security_and_compliance.md`).

### GDPR / Works Council Locks & Air-Gapped Export

- **Anti-surveillance by design**: the configuration schema enforces `expose_individual_rankings: Literal[False]`, causing the backend to refuse startup if anyone attempts to enable individual employee leaderboards.
- **30-day rolling nominative purge**: a scheduled compliance job (`compliance_jobs`) purges personal solicitation identifiers after 30 days while keeping anonymized macro aggregates.
- **Disconnected deployment & strict CSP**: `scripts/export_airgapped.sh` packages a self-contained bundle (Docker images + baked ONNX weights), served via unprivileged Nginx under a strict CSP (`style-src 'self'`, self-hosted `.woff2` fonts).

### Manager Workspace & The Exchange Hive

Managers get a dedicated workspace combining the idea approval queue, **Handover Kits** for internal mobility transitions, and **The Exchange Hive** (*La Ruche des Échanges*): an anonymized graph of cross-department knowledge flows with CSV export to identify organizational silos without exposing individual metrics.

![Figure 5 - The Exchange Hive, anonymized cross-department flow graph](../../../assets/images/projects/apix/hive.png)

Figure 5 - The Exchange Hive, anonymized graph of cross-department knowledge flows

## 6. Tech Stack & Quality

| Layer | Technologies |
| :--- | :--- |
| Backend | Python 3.12, async FastAPI, SQLAlchemy 2, Alembic, Pydantic v2, `uv`, 10 domain modules |
| Database | PostgreSQL 16, `pgvector` (HNSW index), `pg_trgm`, `unaccent`, ACL `CHECK` constraints |
| Local embeddings | ONNX / `fastembed` CPU service (`BAAI/bge-m3` 1024d prod, `MiniLM-L12-v2` 384d dev, `HF_HUB_OFFLINE=1`) |
| Frontend | React 19, strict TypeScript, Vite 6, Vitest, `pnpm`, 6 feature slices, strict CSP |
| Deployment & security | 4-container Docker Compose (`internal: true`), unprivileged Nginx, air-gapped bundle, STRIDE audit |
| Quality & CI | GitHub Actions CI, Ruff, strict Mypy, ESLint, Gitleaks, **98 automated tests** (68 backend + 30 frontend) |
