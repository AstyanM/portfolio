---
title: "Apix"
description: "Plateforme interne souveraine de routage d'experts et de détection de synergies entre projets, 100% locale, prête pour le déploiement air-gapped et sans aucun LLM génératif. Moteur hybride PostgreSQL + pgvector + pg_trgm, cloisonnement ACL strict à 3 niveaux, bouclier anti-surcharge et conformité RGPD/CSE by design."
cardDescription: "Plateforme interne souveraine de routage d'experts et détection de synergies, 100% locale et sans LLM génératif."
tags: ["llm-nlp", "web-app", "securite"]
cover: "../../../assets/images/projects/apix/cover.svg"
lang: fr
draft: false
teamSize: 4
year: 2026
month: 12
repoUrl: "https://github.com/AstyanM/apix"
impact:
  - value: "0 LLM"
    label: "IA frugale locale, 100% air-gapped"
  - value: "3 niveaux"
    label: "d'isolation ACL avec pré-filtrage SQL"
  - value: "98"
    label: "tests automatisés (68 backend + 30 frontend)"
  - value: "4 conteneurs"
    label: "stack Docker souveraine et durcie"
summary: "Dans une grande organisation, un collaborateur bloqué finit souvent par interroger un chatbot externe ou recréer un outil qui existe déjà dans une autre équipe. Apix prend le contrepied en construisant une « architecture relationnelle » : l'outil relie instantanément les employés aux bons experts internes et repère les projets en doublon en temps réel, le tout 100% en local, sans LLM génératif et sans jamais surveiller ni classer les individus."
conclusion: |
  Apix démontre qu'on peut répondre aux besoins d'orientation d'expertise et de prévention des doublons dans des environnements critiques (Défense, OIV, secteur public, industrie sensible) sans recourir au cloud ni aux LLM génératifs. Le choix d'une IA frugale déterministe combinée au pré-filtrage SQL garantit à la fois l'explicabilité boîte blanche, la maîtrise des coûts et l'étanchéité des programmes confidentiels.

  L'architecture modulaire 80% cœur / 20% configuration runtime YAML, associée aux verrous techniques RGPD/CSE (aucun classement individuel, purge nominative à 30 jours, contrôle total des compétences par l'employé), offre une base industrialisable directement prête pour un déploiement déconnecté.
appendix:
  structure:
    description: "Monorepo Docker 4 conteneurs : backend FastAPI (10 modules métier), frontend React 19 (6 tranches fonctionnelles), configs Build/Runtime et scripts Air-Gapped"
    tree: |
      apix/
      ├── backend/app/
      │   ├── api/v1/                 # Endpoints REST FastAPI
      │   ├── core/                   # Chargement fail-fast runtime.yaml, logging safe
      │   ├── db/                     # SQLAlchemy 2 async, Alembic, seed démo
      │   └── modules/                # 10 modules métier isolés
      │       ├── auth_acl/           # SSO OIDC/SAML, groupes AD, pré-filtrage ACL
      │       ├── identity_org/       # Utilisateurs, départements, fiches de poste, handover
      │       ├── skills_profile/     # Taxonomie, validation 1-clic, masquage
      │       ├── questions_rerouting/# Questions, temporalité, chaînes de reroutage
      │       ├── initiatives/        # Projets, idées, doublons, antériorité SHA-256
      │       ├── shield_fairness/    # Quotas, lissage, mode Focus, urgences
      │       ├── search_matching/    # Recherche hybride + scoring boîte blanche
      │       ├── embeddings_client/  # Client ONNX/FastEmbed local
      │       ├── connectors/         # Couche d'intégration SI (20%)
      │       └── compliance_jobs/    # Purge RGPD 30j, maintenance, agrégats Ruche
      ├── frontend/src/
      │   ├── app/                    # Routing, providers Auth & Runtime Config
      │   ├── shared/                 # Design system, client API, hooks
      │   └── features/               # 6 tranches miroir du backend
      │       ├── ask_routing/
      │       ├── rerouting_feedback/
      │       ├── initiatives/
      │       ├── profile_shield/
      │       ├── manager_workspace/
      │       └── admin_config/
      ├── config/
      │   ├── build/                  # Modèle d'embeddings gelé au build (dev/prod/light)
      │   └── runtime/                # Règles métier 20% montées en :ro
      ├── deploy/                     # 4 Dockerfiles, Compose (dev/prod/airgapped), Nginx CSP
      ├── docs/                       # Référentiel produit, architecture, sécurité STRIDE/RGPD
      └── scripts/                    # Validation config, audit sécurité, export air-gapped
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

## 1. Architecture souveraine et séparation 80/20

**Apix** adopte la philosophie d'une **« architecture relationnelle »** plutôt que celle d'un wiki documentaire qui devient vite obsolète. Le système fait le choix assumé de **zéro LLM génératif** : aucune hallucination possible, latence prédictible sur CPU standard, empreinte souveraine sans appel externe et explicabilité intégrale de chaque recommandation.

L'infrastructure repose sur une topologie de **4 conteneurs Docker** isolés sur un réseau interne sans sortie Internet (`internal: true`) :

```text
Browser (Light/Dark, Strict CSP)
  → frontend :8080 (Nginx unprivileged + React 19 / Vite SPA)
  → /api/v1/* → backend :8000 (Async FastAPI + Alembic + 10 domain modules)
      ├── db :5432 (PostgreSQL 16 + pgvector HNSW + pg_trgm + unaccent)
      ├── embeddings :8001 (ONNX / FastEmbed, HF_HUB_OFFLINE=1)
      └── config/runtime.yaml (mounted :ro — 20% business rules)
```

### Séparation 80% cœur / 20% configuration (Build vs Runtime)

Pour faciliter l'industrialisation chez des organisations hétérogènes sans modifier le code cœur (80%), la paramétrisation (20%) est scindée en deux couches strictes :

- **Configuration *Build* (`config/build/`)** : fige le modèle d'embeddings dans l'image Docker afin d'éliminer tout téléchargement au démarrage (`paraphrase-multilingual-MiniLM-L12-v2` 384d en développement, `BAAI/bge-m3` 1024d en production *air-gapped*, et un encodeur déterministe `hash_local` pour la CI hors-ligne).
- **Configuration *Runtime* (`config/runtime/`)** : fichier YAML monté en lecture seule (`:ro`) et validé en mode *fail-fast* par Pydantic v2 au démarrage du backend. Il pilote les quotas du bouclier, les durées du mode Focus, les matrices d'urgence, les workflows d'approbation managériale et les délais de purge RGPD.

## 2. Moteur de recherche hybride et scoring boîte blanche

Lorsqu'un collaborateur pose une question, Apix orchestre un parcours en deux temps : il fait d'abord remonter les **questions passées similaires** (enrichies de leur temporalité, date d'expiration éventuelle et score d'utilité) afin d'éviter une sollicitation redondante, puis propose une liste d'**experts internes** accompagnée de preuves concrètes.

Le classement repose sur une formule déterministe et entièrement transparente :

$$S_{\text{expert}}(q, u) = \Big( S_{\text{hybrid}}(q, u) + B_{\text{rerouting}}(q, u) \Big) \times F_{\text{freshness}}(u, q) \times F_{\text{smoothing}}(u)$$

Chaque composante correspond à un signal explicable à l'utilisateur :

- **Score hybride $S_{\text{hybrid}}(q, u)$** : fusionne la recherche sémantique dense (`pgvector` HNSW, poids **65%**) et la recherche lexicale exacte (`tsvector` + `pg_trgm`, poids **35%** — indispensable pour les acronymes métier, codes programmes et références normatives). Ce score est agrégé sur les projets accessibles à l'utilisateur (**50%**), les compétences validées (**35%**) et la fiche de poste (**15%**).
- **Boucle de reroutage $B_{\text{rerouting}}(q, u)$** : lorsqu'un expert redirige une question vers un pair plus pertinent, Apix mémorise cette chaîne de reroutage pour affiner automatiquement les futures orientations sur des sujets voisins.
- **Décroissance temporelle $F_{\text{freshness}}(u, q)$** : privilégie les expériences récentes selon une courbe douce :
  $$F_{\text{freshness}}(u, q) = 0.5 + 0.5 \cdot e^{-0.35 \cdot \Delta t}$$
- **Facteur de lissage $F_{\text{smoothing}}(u)$** : module dynamiquement la mise en avant en fonction de la charge de sollicitations récentes (bouclier anti-surcharge).

![Figure 1 - Recherche hybride d'experts et preuves d'explicabilité](../../../assets/images/projects/apix/question_certificate_and_answers.png)

Figure 1 - Recherche hybride d'experts avec explicabilité boîte blanche (projets et compétences correspondants)

## 3. Projets, idées et détection de synergies

Apix maintient un catalogue vivant des initiatives internes suivant un cycle de vie configurable : `Idea` → `Pending manager approval` → `Scoping` → `In progress` → `Deployed` ou `Archived` (avec motif d'archivage obligatoire pour capitaliser sur les abandons).

- **Radar anti-doublons temps réel** : dès la saisie d'une nouvelle idée ou d'un projet, le moteur hybride signale les initiatives similaires existantes — y compris archivées — pour éviter de réinventer un outil déjà déployé ou d'ignorer un retour d'expérience antérieur.
- **Preuve d'antériorité SHA-256** : chaque dépôt génère un certificat horodaté basé sur un hachage SHA-256 qui préserve de manière traçable les auteurs et co-initiateurs, même lorsque deux initiatives convergent et sont fusionnées.
- **Mode *Regard critique*** : sur chaque fiche initiative, Apix propose des pairs volontaires issus d'autres départements en combinant distance organisationnelle et complémentarité de compétences afin de casser les silos.

![Figure 2 - Catalogue Projets & Idées avec workflow et badges de visibilité ACL](../../../assets/images/projects/apix/project_and_ideas_section.png)

Figure 2 - Catalogue Projets & Idées, workflow d'approbation et badges de visibilité ACL

![Figure 3 - Détail d'une initiative et suggestions hors département](../../../assets/images/projects/apix/project_colleagues_suggestions.png)

Figure 3 - Détail d'initiative et suggestions hors département (*Regard critique*)

## 4. Bouclier anti-surcharge et espace collaborateur

Un mécanisme naïf de blocage strict serait dangereux en entreprise : lorsqu'un seul spécialiste détient un savoir critique, censurer une demande bloque toute une équipe. Apix applique donc un **lissage progressif** plutôt qu'un blocage dur :

- **Quota hebdomadaire glissant** : le facteur $F_{\text{smoothing}}(u)$ réduit graduellement la priorité d'un expert très sollicité sur les 7 derniers jours tout en affichant un badge informatif transparent pour le demandeur.
- **Mode *Focus*** : permet à un collaborateur de signaler temporairement son indisponibilité, avec une durée maximale et un délai de *cooldown* configurables par rôle dans `runtime.yaml`.
- **Statut *Urgent uniquement*** : encadré par une matrice de permissions hiérarchiques empêchant tout abus du canal prioritaire.

Côté autonomie, chaque employé conserve un contrôle total sur son profil : les compétences inférées à partir des projets sont **validables en un clic**, et un **droit à l'oubli professionnel** permet de masquer immédiatement une compétence obsolète (exclusion directe au niveau SQL).

![Figure 4 - Profil personnel, quota hebdomadaire et bouclier anti-surcharge](../../../assets/images/projects/apix/py_profile_empty_shield.png)

Figure 4 - Profil personnel, quota hebdomadaire et bouclier anti-surcharge (*Mode Focus*)

## 5. Cloisonnement ACL, déploiement *Air-Gapped* et conformité RGPD / CSE

### Défense en profondeur en 5 couches

Pour protéger les programmes sensibles, Apix implémente **3 niveaux de visibilité** (`public`, `summary_only`, `restricted`) renforcés par 5 barrières cumulatives :

1. **Résolution d'identité et de groupes** : authentification SSO OIDC/SAML avec synchronisation des groupes Active Directory.
2. **Pré-filtrage SQL obligatoire avant `pgvector`** : la recherche vectorielle ne s'exécute jamais sur des lignes auxquelles l'utilisateur n'a pas accès, évitant toute fuite par classement ou temps de réponse.
3. **Séparation physique des embeddings** : colonnes distinctes `public_embedding` et `private_embedding` verrouillées par une contrainte PostgreSQL `CHECK` interdisant l'indexation de données restreintes dans l'espace public.
4. **Projection DTO stricte** : les réponses API ne sérialisent que les champs autorisés pour le niveau d'accréditation courant.
5. **Réponses anti-fuite d'existence (`404 Not Found`)** : toute ressource inaccessible retourne `404` et jamais `403`, empêchant l'énumération de projets confidentiels.

De plus, les compétences restent strictement découplées des projets classifiés afin qu'un profil n'expose jamais indirectement l'existence d'un programme confidentiel. L'ensemble des scénarios d'attaque est formalisé dans une analyse de menaces **STRIDE** (`docs/security_and_compliance.md`).

### Verrous RGPD / CSE et export *Air-Gapped*

- **Anti-surveillance *by design*** : le schéma de configuration impose un verrou dur `expose_individual_rankings: Literal[False]` qui fait échouer le démarrage du serveur si quelqu'un tente d'activer un classement individuel des employés.
- **Purge nominative glissante** : un job de conformité (`compliance_jobs`) purge automatiquement les traces nominatives de la table `solicitations` au-delà de 30 jours tout en conservant les statistiques agrégées anonymisées.
- **Déploiement déconnecté & CSP stricte** : le script `scripts/export_airgapped.sh` génère un bundle autonome (images Docker + modèle ONNX embarqué), servi par Nginx non-privilégié avec une politique CSP stricte (`style-src 'self'`, polices `.woff2` auto-hébergées).

### Espace Manager & *La Ruche des Échanges*

Les managers disposent d'un espace dédié regroupant la file d'approbation des nouvelles idées, la génération de kits de passation (*Handover Kit*) lors des mobilités internes, et **La Ruche des Échanges** (*Exchange Hive*) : une cartographie anonymisée des flux d'entraide entre départements avec export CSV, utile pour détecter les silos sans jamais exposer de métrique individuelle.

![Figure 5 - La Ruche des Échanges, graphe anonymisé des flux inter-départements](../../../assets/images/projects/apix/hive.png)

Figure 5 - La Ruche des Échanges (*Exchange Hive*), graphe anonymisé des flux d'entraide inter-départements

## 6. Stack technique et qualité

| Couche | Technologies |
| :--- | :--- |
| Backend | Python 3.12, FastAPI (async), SQLAlchemy 2, Alembic, Pydantic v2, `uv`, 10 modules métier |
| Base de données | PostgreSQL 16, `pgvector` (index HNSW), `pg_trgm`, `unaccent`, contraintes `CHECK` ACL |
| Embeddings locaux | Service ONNX / `fastembed` CPU (`BAAI/bge-m3` 1024d prod, `MiniLM-L12-v2` 384d dev, `HF_HUB_OFFLINE=1`) |
| Frontend | React 19, TypeScript strict, Vite 6, Vitest, `pnpm`, 6 tranches fonctionnelles, CSP stricte |
| Déploiement & sécurité | Docker Compose 4 conteneurs (`internal: true`), Nginx non-privilégié, bundle *air-gapped*, audit STRIDE |
| Qualité & CI | GitHub Actions CI, Ruff, Mypy strict, ESLint, Gitleaks, **98 tests automatisés** (68 backend + 30 frontend) |
