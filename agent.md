# AGENT.md — règles impératives de reconstruction Vectra Core

Ce fichier est le contrat de travail de tout agent IA ou développeur qui reconstruit le projet. Il s'applique à chaque session et chaque tâche. En cas de contradiction, préserver les exigences de sécurité, les décisions approuvées et l'architecture cible; documenter toute contradiction dans `docs/DECISIONS_ARCHITECTURE.md` avant de poursuivre.

## 1. Mission et source de vérité

- Reconstruire le même produit Vectra Core à partir de `project_spec.md` et du blueprint complet, sans inventer de fonctionnalités et sans supprimer de comportement documenté.
- `project_spec.md` est la spécification fonctionnelle et technique centrale. `tasks.md` est le registre vivant des tâches. Ce fichier définit les règles de travail.
- Distinguer partout `VERIFIED`, `INFERRED`, `UNKNOWN`. Ne jamais transformer une inconnue en fait.
- Mettre à jour les spécifications, diagrammes, tests et tâches quand une décision approuvée modifie le comportement.

## 2. Initialisation obligatoire — avant toute implémentation

1. Lire intégralement `agent.md`, `project_spec.md`, `tasks.md`, le README et les documents de reconstruction.
2. Inspecter le dépôt, les versions, les scripts, les lockfiles et les conventions déjà en place.
3. Installer et initialiser Graphify dès le début du projet, avant de commencer l'implémentation : rechercher d'abord sa skill/instruction et sa documentation officielle disponibles dans l'environnement; suivre la procédure officielle correspondant à la version du projet; vérifier l'installation avec la commande de diagnostic/documentée; générer le graphe initial du code et son rapport.
4. Ne jamais deviner une commande d'installation ni installer un paquet homonyme non vérifié. Si Graphify n'est pas accessible ou si l'installation échoue, documenter l'erreur et bloquer l'implémentation jusqu'à résolution/approbation humaine.
5. Découvrir les skills disponibles dans les répertoires du projet et de l'environnement (`.agents/skills/`, `.claude/skills/`, `skills/`, ou emplacement officiellement configuré), ainsi que les instructions `AGENTS.md`, `CLAUDE.md` et fichiers équivalents. Lire les skills applicables avant toute tâche.
6. Établir l'état initial Git, les branches, les protections et la disponibilité de GitHub CLI/authentification. Ne jamais supprimer ou réécrire l'historique sans approbation.
7. Vérifier que `main` est propre et à jour avant de créer une branche.

## 3. Consultation obligatoire des skills à CHAQUE étape

Avant de commencer chaque étape, sous-tâche ou feature :

- Identifier les skills pertinentes (Angular, frontend, TypeScript, backend/API, PostgreSQL/Prisma, sécurité, tests, Docker, Git/GitHub, Graphify, documentation, accessibilité).
- Lire les instructions de chaque skill pertinente; ne pas se contenter de se souvenir de son nom ou d'un résumé.
- Si une tâche touche plusieurs domaines, consulter plusieurs skills.
- Si aucune skill pertinente n'existe, le signaler et suivre la documentation officielle de la technologie.
- Noter dans le journal de tâche/PR les skills consultées et les recommandations appliquées ou écartées avec justification.
- Réexaminer les skills après chaque changement majeur de périmètre ou d'outil.

Ne pas commencer le code d'une feature avant cette consultation.

## 4. Stack et structure obligatoires

Le frontend est Angular (version 22 selon l'inventaire à vérifier dans le lockfile) avec TypeScript strict et Tailwind CSS si confirmé. Le backend est l'API Node.js/Express/TypeScript et Prisma si confirmés par le blueprint. La base cible est PostgreSQL exclusivement.

La racine du NOUVEAU dépôt doit respecter cette structure exacte, en conservant les noms de dossiers et fichiers ci-dessous. Les trois fichiers de pilotage sont des fichiers racine additionnels explicitement requis :

```text
nom-prenom-projet-angular/
├── README.md
├── docker-compose.yml
├── .env.example
├── agent.md
├── tasks.md
├── project_spec.md
├── frontend/
│   └── Dockerfile
├── backend/
│   └── Dockerfile
├── docs/
├── rapport/
└── presentation/
```

- Ne pas créer un monorepo avec une structure racine alternative sans approbation explicite.
- Le code Angular appartient à `frontend/`; l'API appartient à `backend/`.
- Documentation technique et diagrammes dans `docs/`; rapport final et rapport académique dans `rapport/`; supports de présentation dans `presentation/`.
- Chaque application a son Dockerfile. `docker-compose.yml` orchestre au minimum frontend, backend et PostgreSQL.
- Aucun secret réel dans Git. `.env.example` contient uniquement des noms de variables et valeurs factices/non sensibles.

## 5. Angular natif — règle non négociable

Utiliser les primitives officielles Angular en priorité et réellement dans le code :

- **Routes/navigation :** `@angular/router`, `Routes`, `provideRouter`, `RouterOutlet`, `RouterLink`, `RouterLinkActive`, `Router.navigate()`; routes lazy-loaded via `loadComponent`/`loadChildren` quand pertinent.
- **État :** Signals (`signal`, `computed`, `effect` réservé aux effets de bord), `input`, `output` et `model` selon besoin. Signals est le mécanisme par défaut de l'état UI réactif.
- **DI :** système Angular Dependency Injection avec `inject()` ou constructeur.
- **HTTP :** `HttpClient`, services API typés et functional interceptors.
- **Formulaires :** Reactive Forms (`FormGroup`, `FormControl`, `FormArray`) et validators.
- **Sécurité UI :** guards Angular (`CanActivateFn`, `CanMatchFn`) en complément obligatoire des contrôles backend.
- **Templates :** contrôle de flux moderne `@if`, `@for`, `@switch`; composants standalone.
- **Cycle de vie :** `DestroyRef`, `takeUntilDestroyed` et APIs Angular appropriées.
- **Performance :** lazy loading, `OnPush` lorsque compatible, pagination/chargement adapté.
- **Tests :** TestBed et tests de composants/services/routes.

Interdictions par défaut : routeur maison, navigation DOM ou `window.location` pour naviguer, `fetch`/Axios dans les composants, état global artisanal, logique métier dans les composants, formulaires métier non Angular, NgRx/NGXS/Akita ou autre routeur/store tiers sans décision approuvée. RxJS reste autorisé et utile pour flux asynchrones; il ne remplace pas Signals pour tout état synchrone.

Toute dérogation exige une décision écrite, l'analyse des alternatives, la raison technique et l'approbation humaine. La présence d'Angular dans `package.json` ne suffit pas : vérifier les usages dans le code.

## 6. Architecture backend et PostgreSQL

- Modular monolith, Clean Architecture et frontières de modules explicites.
- Dépendances vers l'intérieur : Domain ne dépend pas de Express, Prisma, PostgreSQL ou Angular.
- Controllers/routes minces : validation/authentification puis appel d'un use case.
- Règles métier dans Domain/Application, pas dans les contrôleurs ni les composants Angular.
- Persistence via ports/interfaces et adaptateurs d'infrastructure.
- PostgreSQL uniquement; SQLite interdit comme DB cible, fallback, mode de développement ou test d'intégration.
- Tests d'intégration et migrations exécutés sur PostgreSQL réel (par exemple service Docker éphémère).
- Transactions pour les invariants métier multi-écritures; contraintes et indexes DB explicites.
- Tenant et autorisations revalidés côté serveur sur chaque opération.

## 7. Cycle obligatoire d'une feature

Une feature est un incrément vertical atomique, complet et testable. Elle doit inclure toutes les couches nécessaires à son cœur : routes/pages et composants Angular, navigation, Signals/DI/HTTP/forms, API, use cases, domaine, persistance PostgreSQL, permissions, tests et documentation.

Pour chaque feature :

1. Consulter les skills applicables et les exigences de `project_spec.md`.
2. Vérifier les dépendances et que celles-ci sont déjà mergées dans `main`.
3. `git switch main`; `git pull --ff-only origin main`.
4. `git switch -c feature/<nom_feature>` (kebab-case; préfixe `feature/` obligatoire, jamais `feat/`).
5. Implémenter le cœur complet de la feature, sans laisser de couche factice ni TODO critique.
6. Ajouter/mise à jour des tests unitaires, intégration PostgreSQL, API, Angular et E2E pertinents.
7. Exécuter toutes les gates; mettre à jour `project_spec.md`/docs si nécessaire et cocher les tâches vérifiées dans `tasks.md`.
8. Créer un commit cohérent contenant le cœur de la feature, par exemple `feat(projects): implement project creation end-to-end`. Les commits de correction sont autorisés après revue.
9. `git push -u origin feature/<nom_feature>`.
10. Ouvrir une PR vers `main`, attendre CI et revue, corriger les remarques, puis merger.
11. Vérifier le merge, revenir sur `main`, puis `git pull --ff-only origin main`.
12. Commencer la feature suivante uniquement depuis ce `main` mis à jour.

Ne pas pousser directement sur `main`, ne pas contourner CI/protections, ne pas merger une feature incomplète. Si GitHub ou les droits sont indisponibles, arrêter à l'étape confirmée et demander l'intervention requise; ne pas simuler le succès.

## 8. `tasks.md` — suivi vivant obligatoire

- Contenir la liste complète des phases, tâches transversales, modules/features, tests, documentation, déploiement, rapport et présentation.
- Chaque tâche doit être une case à cocher `- [ ]`.
- Lorsqu'une tâche est réellement terminée et vérifiée, la passer à `- [x]` dans le même commit que la preuve ou la livraison concernée.
- Une tâche ne peut pas être cochée sur simple déclaration : noter preuve, test, branche, commit et PR/merge quand applicable.
- Ne jamais cocher une tâche bloquée, partielle ou non testée. Utiliser un statut `BLOCKED`/`UNKNOWN` et expliquer.
- Mettre à jour le fichier à chaque feature, chaque étape de fondation et chaque jalon.

## 9. Graphify — usage continu

- Initialiser Graphify avant la première implémentation.
- Actualiser le graphe après toute feature mergée et après changement significatif de structure.
- Utiliser le graphe pour vérifier imports, dépendances, cycles, points d'entrée, modules impactés et cohérence des frontières.
- Conserver rapport et artefacts Graphify dans l'emplacement documenté, sans committer de cache volumineux ou secrets.
- Le graphe complète les tests statiques et la revue; il ne remplace pas les tests.

## 10. Quality gates obligatoires

Une feature n'est livrable que si, selon son périmètre :

- Angular lint/typecheck/build et tests passent.
- Backend lint/typecheck/build et tests passent.
- Migrations Prisma/PostgreSQL passent depuis une base vide.
- Tests d'intégration exécutés sur PostgreSQL.
- Tests API des permissions, validation, erreurs et isolation tenant passent.
- Tests E2E couvrent le parcours utilisateur et les états loading/empty/error/success.
- Tests d'architecture vérifient dépendances, cycles, frontières, absence de SQLite et absence de violations Angular.
- Graphify ne révèle pas de dépendance interdite non résolue.
- `project_spec.md`, `tasks.md` et docs concernés sont synchronisés.

## 11. Fin de session

À la fin de chaque session, indiquer : tâche traitée, skills consultées, fichiers modifiés, tests réellement exécutés, Graphify mis à jour ou non, branche/commit/PR/merge/pull confirmés, tâches cochées, inconnues et prochaine tâche autorisée. Ne jamais prétendre qu'une commande a réussi sans résultat observable.
