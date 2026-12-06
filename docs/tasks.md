# TASKS.md — plan exhaustif de reconstruction Vectra Core

> Registre vivant obligatoire. Toutes les tâches de reconstruction commencent non cochées. Passer une tâche à `[x]` uniquement après réalisation et vérification; ajouter une preuve (fichier/test/rapport), puis branche, commit et PR/merge si applicable. Une tâche partielle ou bloquée reste `[ ]`.

## A. Préparation et gouvernance
- [x] A01 Lire `agent.md`, `project_spec.md`, README et l'intégralité du blueprint. Preuve : tous les fichiers Markdown de `VECTRA_CORE_SPEC/` consultés le 2026-11-28.
- [x] A02 Vérifier le dépôt de référence, le commit audité, les versions et lockfiles. Preuve : `origin` = `SaberOps/VECTRA_CORE`; audit depuis `main` au commit `4461074`; lockfiles backend/frontend suivis. Node `v26.10.0`, npm `12.1.0` (conforme au `packageManager` frontend); backend exige Node `>=26`.
- [ ] A03 Vérifier les accès Git, remote, protections de `main`, GitHub CLI et droits PR/merge. Audit partiel : remote `SaberOps/VECTRA_CORE`; branche de feature poussée et merges PR #13/#14 observés; `gh` absent. L'API GitHub renvoie 403 pour les permissions du collaborateur, la création de PR et la protection de branche; état des protections et permissions fines = UNKNOWN, donc tâche non cochée.
- [x] A04 Installer Graphify via sa procédure officielle et vérifier son fonctionnement. Preuve : Graphify 0.9.120; skill projet installée sous `.agents/skills/graphify/`.
- [x] A05 Générer le graphe initial et son rapport Graphify. Preuve : `graphify-out/graph.json` et `graphify-out/GRAPH_REPORT.md`.
- [x] A06 Découvrir toutes les skills disponibles. Preuve : skills listées depuis `.agents/skills/` et le catalogue de session.
- [x] A07 Lire les skills pertinentes avant chaque étape et consigner les skills consultées. Preuve bootstrap : token-efficient-workflow, Graphify, Angular Developer, Express, Docker Compose Patterns et Docker Build Strategies.
- [ ] A08 Vérifier les inconnues du blueprint et obtenir les décisions humaines nécessaires. Audit comparé à `VECTRA_CORE_SPEC/01-inventaire-et-completude.md`, `project_spec.md` §14 et aux résultats Graphify (744 nœuds). Les inconnues restent ouvertes : données/DDL du volume SQLite historique; permissions CHEF_EQUIPE/EMPLOYE hors tâches; formules KPI/droits; pagination, fuseau et audit; besoin d'exports/fichiers/notifications/intégrations; backup/restore, rotation JWT et bootstrap production; validation responsive pixel-perfect. Décision F11 recueillie le 2026-12-02; les autres règles restent à confirmer.
- [ ] A09 Créer le nouveau dépôt avec le nom `nom-prenom-projet-angular` confirmé.
- [ ] A10 Protéger `main` et exiger CI/review avant merge.

## B. Initialisation du dépôt et architecture
- [x] B01 Créer exactement la structure racine prescrite dans `agent.md`. Preuve : fichiers de contrôle et dossiers `frontend/`, `backend/`, `docs/`, `rapport/`, `presentation/` présents.
- [x] B02 Créer `README.md` avec démarrage local, Docker, scripts et architecture. Preuve : `README.md` décrit prérequis, configuration locale/Docker, ports, scripts réels, seed admin et liens d'architecture/API; `docker compose --env-file .env.example config --quiet` validé.
- [x] B03 Créer `docker-compose.yml` pour frontend, backend et PostgreSQL. Preuve : `docker compose --env-file .env.example config --quiet` termine avec succès.
- [x] B04 Créer `.env.example` sans secrets. Preuve : `.env.example` contient uniquement des valeurs de démonstration locales.
- [x] B05 Créer `frontend/` Angular et son Dockerfile. Preuve : Angular 22.2 scaffoldé et `npm run build` réussi.
- [x] B06 Créer `backend/` API et son Dockerfile. Preuve : Prisma Client 7.10.1 généré et `npm run build` réussi; runtime non-root lance `npm start`, qui déploie les migrations avant l'API.
- [x] B07 Créer `docs/`, `rapport/`, `presentation/`. Preuve : documentation de démarrage, architecture et fichiers README de livraison.
- [x] B08 Ajouter lint, format, typecheck, tests et builds dans les scripts. Preuve : scripts frontend/backend ajoutés pour lint, format/format:check et typecheck (les scripts test/build existaient). Angular ESLint 22.8 avec règles TS/templates/accessibilité; ESLint 10/TypeScript ESLint backend; Prettier 3.8. Vérifié : lint et format:check passent dans les deux apps; frontend typecheck/build et tests (7) passent; backend typecheck/build et tests (15) passent.
- [x] B09 Configurer CI pour frontend, backend, tests, architecture et PostgreSQL. Preuve : `.github/workflows/ci.yml` exécute lint, format, typecheck, tests, builds, contrôles architecture et migrations/seed sur PostgreSQL 18.1; YAML vérifié par Prettier. Exécution GitHub à confirmer après ouverture de la PR.
- [x] B10 Mettre en place les tests de dépendances et cycles de modules. Preuve : `backend/scripts/quality-gates.mjs` analyse le graphe d'import backend; les tests couvrent graphes acyclique et cyclique; 5 tests de gates passent; analyse actuelle = 41 fichiers TypeScript backend, zéro cycle. Graphify code-only actualisé : 850 nœuds/1594 arêtes, 49 communautés; documentation omise faute de clé LLM et extracteur SQL indisponible (`tree_sitter_sql`).
- [x] B11 Mettre en place les contrôles statiques des règles Angular natives. Preuve : Angular ESLint analyse TS, templates et accessibilité; `backend/scripts/quality-gates.mjs` interdit router tiers, HTTP direct en composant, NgModule, composants explicitement non standalone et navigation `window/document.location`; `npm run lint`, gate et tests passent.
- [x] B12 Mettre en place les contrôles interdisant SQLite dans dépendances, configuration et tests. Preuve : `backend/scripts/quality-gates.mjs` inspecte package.json/lockfiles et code/tests/config DB; 5 tests de gates passent; scan actuel ne trouve aucune dépendance ni configuration SQLite dans son périmètre.
- [x] B13 Définir les conventions de nommage, erreurs, logs et configuration. Preuve : `docs/CONVENTIONS.md` décrit conventions TypeScript/Angular, enveloppe d'erreur, journalisation sans données sensibles et validation Zod des variables.
<<<<<<< HEAD:docs/tasks.md
- [ ] B14 Valider les frontières Clean Architecture et modular monolith. Frontières du monolithe modulaire maintenant explicites : API publiques `modules/*/index.ts`, contrats communs dans `src/shared/`, composition root par API publique et gate contre imports internes inter-modules. Vérifié par `npm run architecture:test` (7 tests) et `npm run architecture:check` (65 fichiers, aucun cycle). Reste ouvert pour les ports/adaptateurs de persistance : les services d'application utilisent encore Prisma directement.
=======
- [ ] B14 Valider les frontières Clean Architecture et modular monolith. Frontières du monolithe modulaire explicites : API publiques `modules/*/index.ts`, contrats communs dans `src/shared/`, composition root par API publique et gate contre imports internes inter-modules. Reste ouvert pour les ports/adaptateurs de persistance : les services d'application utilisent encore Prisma directement.
>>>>>>> origin/main:tasks.md
- [x] B15 Créer le socle PostgreSQL, healthcheck, Prisma et migrations initiales. Preuve : schéma Company/User et migration SQL ajoutés; Prisma Client 7.10.1 généré pendant le build.
- [ ] B16 Vérifier migrations depuis une base PostgreSQL vide. Le job `postgres-migrations` exécute les migrations deux fois sur une instance PostgreSQL vierge; ce workflow n'a pas encore tourné. Vérification locale bloquée par l'absence de Docker daemon; garder ouvert jusqu'au résultat CI observé.
- [ ] B17 Configurer les seeds sûrs et reproductibles. Le seed admin valide une adresse et un mot de passe de 12+ caractères, hash bcrypt, refuse l'élévation d'un compte non-admin et utilise upsert. La CI prévoit deux exécutions sur PostgreSQL, mais aucune exécution runtime n'est encore observée; validation en attente.
- [x] B18 Créer health endpoint, Swagger/OpenAPI et documentation API initiale. Preuve : routes health, Swagger UI/JSON, `docs/API.md`; backend build réussi.
- [x] B19 Configurer sécurité HTTP, CORS, Helmet, limites de payload et secrets. Preuve : `backend/src/app.ts` active Helmet, allowlist CORS et JSON 64 KiB; `backend/src/config/env.ts` valide URL DB, secret JWT de 32+ caractères et origine; routes auth limitent inscriptions/connexions.
- [x] B20 Configurer Nginx/proxy et communication frontend-backend. Preuve : `frontend/nginx.conf` proxy `/api/`, health et Swagger vers l'API; Compose attend healthchecks DB/API; `docker compose --env-file .env.example config --quiet` passe.

## C. Règles Angular natives — gates de fondation
- [x] C01 Configurer Angular standalone et bootstrap moderne. Preuve : `frontend/src/main.ts` utilise `bootstrapApplication`; composants standalone.
- [x] C02 Configurer `provideRouter` et la configuration centrale `Routes`. Preuve : `app.config.ts`, `app.routes.ts`; parité des 20 routes couverte par `app.routes.spec.ts`.
- [x] C03 Définir le layout racine avec `RouterOutlet`. Preuve : `app.ts` et `app.html`.
- [x] C04 Définir navigation avec `RouterLink`, `RouterLinkActive` et Router API. Preuve : liens racine desktop/mobile avec état actif et `aria-current`; `app.spec.ts` valide l’état sur les deux menus.
- [x] C05 Définir lazy loading (`loadComponent`/`loadChildren`) pour les domaines. Preuve : routes pages configurées en `loadComponent`; vérifié par le test de parité et les bundles lazy du build.
- [x] C06 Définir guards Angular fonctionnels et stratégie de retour après login. Preuve : guards fonctionnels en routes; `auth.guard.spec.ts` vérifie `returnUrl`; `login-page.spec.ts` vérifie le filtrage de chemin local et le fallback.
- [x] C07 Définir conventions de Signals (`signal`, `computed`, `effect` limité aux effets). Preuve : signaux et calculs dérivés utilisés; aucun `effect()` actuel; règles consignées dans `docs/CONVENTIONS.md`.
- [x] C08 Configurer DI Angular et conventions de services. Preuve : services `providedIn: 'root'`, injection `inject()` et conventions documentées; test du service d'authentification.
- [x] C09 Configurer `HttpClient` et functional interceptors. Preuve : `app.config.ts` configure `provideHttpClient(withInterceptors(...))`; appels HTTP regroupés en services; test HTTP auth.
- [x] C10 Définir Reactive Forms et stratégie de validation. Preuve : formulaires existants avec validateurs; stratégie et validation testées dans `login-page.spec.ts`.
- [x] C11 Définir cycle de vie/nettoyage (`DestroyRef`, `takeUntilDestroyed`). Preuve : abonnements de pages liés à `DestroyRef`; timer debounce d'expéditions annulé à destruction.
- [x] C12 Définir stratégie `OnPush`, accessibilité et responsive. Preuve : composants OnPush, règles ESLint a11y, navigation labellisée avec état courant et focus/taille tactile; stratégies consignées dans `docs/CONVENTIONS.md`. Contrôle runtime visuel/clavier/lecteur d'écran reste ouvert en Q08.
- [x] C13 Ajouter tests des routes, guards, services, Signals et composants. Preuve : `frontend npm test -- --watch=false` passe, 7 fichiers et 16 tests; couverture du routeur, guards auth/rôles/tenant, Signals auth, formulaire et navigation.
- [x] C14 Vérifier qu'aucun routeur maison ou accès HTTP direct aux composants n'existe. Preuve : `backend npm run architecture:check` passe les gates Angular et PostgreSQL; navigation passe par Router Angular, HTTP par les services.

## D. Fondations fonctionnelles et sécurité
- [x] D01 Modéliser Company/tenant et stratégie d'isolation. Preuve : schéma Prisma validé/généré; prédicats de lecture/écriture dérivent le tenant de l'utilisateur authentifié; migration ajoute les clés composées sur créateur Resource et participants Message. L'application PostgreSQL de la migration est suivie avec B16; le test d'isolation D08 attend une exécution DB réelle.
- [ ] D02 Modéliser User, UserRole, UserStatus et politiques d'accès. Modèles/énums et middleware de rôles présents et testés; droits F11 des tâches confirmés, mais les autres règles CHEF_EQUIPE/EMPLOYE restent UNKNOWN dans `project_spec.md` §7, donc politique complète non cochée.
- [x] D03 Implémenter hash mot de passe, JWT, expiration et configuration secrète. Preuve : helpers BCrypt 12 rounds et JWT HS256 avec durée env; tests locaux vérifient salt/hash, signature/claims et expiration; `env.ts` impose un secret d'au moins 32 caractères.
- [ ] D04 Implémenter middleware d'authentification et compte actif. `requireAuth` vérifie Bearer/JWT puis relit utilisateur et société active à chaque requête; tests unitaires couvrent statut/scope. Révocation après suspension doit encore être observée dans le test PostgreSQL D08.
- [ ] D05 Implémenter autorisation par rôle et tenant côté backend. Guards de rôle et filtres tenant présents; tests unitaires couvrent les principaux prédicats. La vérification API A/B et l'absence d'IDOR attendent le test PostgreSQL D08.
- [x] D06 Implémenter gestion centralisée erreurs et validation DTO. Preuve : enveloppes d'erreur sûres et Zod aux frontières HTTP; `backend npm test` couvre le handler, schemas et routes OpenAPI (20 tests passent).
- [x] D07 Implémenter audit/logging minimal nécessaire sans exposer PII/secrets. Preuve : événements allowlistés connexion/inscription, administration et approbation dans `src/infrastructure/logging/security-audit.ts`; test vérifie l'absence d'identifiants, PII, credentials et token. Sortie stdout; conservation/export restent UNKNOWN.
- [ ] D08 Tester IDOR et accès croisé tenant A/B. Suite HTTP + contraintes relationnelles PostgreSQL ajoutée et branchée dans le job CI après migrations; non exécutée localement (Docker/PostgreSQL indisponible) et résultat CI de la PR D encore en attente.

## E. Features verticales — chaque feature suit intégralement le cycle Git de `agent.md`
- [x] F01 — Identité, inscription, connexion et tenant : Angular UI/routes/Signals/forms, API/use cases, PostgreSQL, rôles, tests et docs. Preuve : LoginPage/AuthService, auth routes/schema/service, Company/User; crypto BCrypt/JWT testé; frontend/backend builds et suites unitaires passent.
- [x] F02 — Administration système : entreprises, utilisateurs, statuts et rôles. Preuve : AdminPage, admin routes/schemas/services et rôles/statuts Prisma; frontend/backend builds et suites unitaires passent.
- [x] F03 — Gestion des pays : liste, détail, création, modification, suppression contrôlée. Preuve : routes/services/schemas pays, pages Angular et couverture de parité des routes; frontend/backend builds et suites unitaires passent.
- [x] F04 — Entrepôts et affectations : CRUD, capacité, archivage, périmètre utilisateur. Preuve : routes/services/schemas entrepôts, UserWarehouse et pages liste/détail/formulaire; frontend/backend builds et suites unitaires passent.
- [x] F05 — Expéditions : registre, recherche/filtres, création, modification, suppression, transactions capacité. Preuve : routes/services transactionnels, modèles Prisma et pages registre/détail/formulaire; frontend/backend builds et suites unitaires passent.
- [x] F06 — Cockpit exécutif : KPI, occupation, alertes, agrégats, navigation. Preuve : dashboard routes/service, modèles agrégés et OverviewPage; frontend/backend builds et suites unitaires passent. Formules métier fines encore UNKNOWN dans `project_spec.md` §8, suivies par Q03.
- [x] F07 — Approbation équipe : demandes, approbation/suspension et permissions PDG. Preuve : TeamApprovalsPage, API/service/schemas et tests de rôle/tenant; PR #8 fusionnée (`0701cfe`). Intégration PostgreSQL/API détaillée suivie par Q12/Q13.
- [x] F08 — Ressources entreprise : liste, création, édition, suppression/statuts. Preuve : UI/API/service/schema/migration et tests frontend/backend; PR #9 fusionnée (`5140569`). Intégration PostgreSQL détaillée suivie par Q12/Q13.
- [x] F09 — Messagerie interne : personnes, inbox, sent, composer, marquer lu. Preuve : UI/API/services/schemas, tests frontend/backend et clé étrangère tenant; PR #10 fusionnée (`36ec6a5`). Intégration PostgreSQL détaillée suivie par Q12/Q13.
- [x] F10 — Santé API, Swagger/OpenAPI et observabilité de base. Preuve : endpoint health, OpenAPI, gestion d'erreurs/logs sûrs et tests HTTP 200/503 + contrat; PR #11 fusionnée (`1572baf`). Vérification de disponibilité avec PostgreSQL réel suivie par Q12.
- [ ] F11 — Tâches d’équipe : affectation chef d’équipe → employé, priorité/consignes/échéance, lecture des tâches affectées et mise à jour d’état par l’employé. Décision confirmée le 2026-12-02 : périmètre actif de la même entreprise; états `TODO`, `IN_PROGRESS`, `BLOCKED`, `DONE`. Implémentation locale et tests unitaires passent; migration/intégration PostgreSQL bloquées par l’absence de serveur local, livraison dédiée en attente.

> F01–F10 : implémentations verticales présentes sur `main`, builds et suites unitaires vérifiés le 2026-11-29. Les tests PostgreSQL/API et E2E qui restent à exécuter demeurent suivis dans Q12–Q14; l'inconnue de règles KPI reste Q03.

> Les features ci-dessus reprennent le découpage du blueprint fourni. Ajouter toute feature découverte/clarifiée sans omettre de comportement existant. La liste n'est complète que lorsque le rapport de couverture confirme chaque route, écran, permission et règle.

## F. Vérification fonctionnelle et non fonctionnelle
- [x] Q01 Vérifier parité de chaque page et route UI du catalogue. Preuve : `project_spec.md` réconcilié avec les 20 chemins Angular; `frontend npm test -- --watch=false` passe avec 7 tests, dont la comparaison chemins/composants lazy et la redirection wildcard.
- [ ] Q02 Vérifier parité de chaque opération API et contrat JSON.
- [ ] Q03 Vérifier toutes les règles métier et cas limites.
- [ ] Q04 Vérifier permissions ADMIN, PDG, CHEF_EQUIPE et EMPLOYE.
- [ ] Q05 Vérifier isolation multi-tenant et périmètre UserWarehouse.
- [ ] Q06 Vérifier contraintes, indexes et transactions PostgreSQL.
- [ ] Q07 Vérifier loading/empty/error/success et validation UI.
- [ ] Q08 Vérifier responsive et accessibilité clavier/lecteur d'écran.
- [ ] Q09 Vérifier sécurité auth, JWT, CORS, rate limit et secrets.
- [ ] Q10 Vérifier performance, pagination et requêtes critiques.
- [ ] Q11 Exécuter tests unitaires frontend/backend.
- [ ] Q12 Exécuter tests intégration PostgreSQL.
- [ ] Q13 Exécuter tests API et permissions.
- [ ] Q14 Exécuter tests E2E des workflows métier complets.
<<<<<<< HEAD:docs/tasks.md
- [x] Q15 Exécuter tests d'architecture et frontières. Preuve : `backend npm run architecture:test` passe (7 tests, incluant appels inter-modules par API publique et interdiction application → HTTP); `backend npm run architecture:check` passe sur 65 fichiers sans cycle.
>>>>>>> origin/main:tasks.md
- [ ] Q16 Actualiser Graphify et analyser cycles/dépendances.
- [ ] Q17 Vérifier absence de SQLite dans tout le dépôt.
- [ ] Q18 Générer rapport de couverture fonctionnalités/routes/API/données.

## G. Documentation, rapport et présentation
- [ ] G01 Maintenir `project_spec.md` synchronisé avec le produit livré.
- [ ] G02 Documenter architecture et décisions dans `docs/`.
- [ ] G03 Documenter diagrammes modules, dépendances et ERD PostgreSQL.
- [ ] G04 Documenter API OpenAPI et exemples.
- [ ] G05 Documenter installation, variables, scripts et dépannage.
- [ ] G06 Documenter tests, CI, Docker et déploiement.
- [ ] G07 Préparer rapport technique complet dans `rapport/`.
- [ ] G08 Préparer rapport de conception et réalisation dans `rapport/`.
- [ ] G09 Préparer présentation finale dans `presentation/`.
- [ ] G10 Vérifier captures d'écran et parcours démontrés.
- [ ] G11 Vérifier que la documentation n'affirme rien qui n'a pas été testé.

## H. Livraison finale
- [ ] H01 Toutes les features requises sont mergées dans `main`.
- [ ] H02 `main` est à jour après le dernier merge (`git pull --ff-only origin main`).
- [ ] H03 Build Docker reproductible depuis un clone propre.
- [ ] H04 Initialisation PostgreSQL depuis base vide validée.
- [ ] H05 Parcours E2E complet validé.
- [ ] H06 Toutes les gates CI passent.
- [ ] H07 Rapport final de couverture et limites remis.
- [ ] H08 Backup, restore et procédure d'exploitation documentés.
- [ ] H09 Aucun secret ou fichier local sensible dans Git.
- [ ] H10 Démonstration finale et présentation validées.

## Journal de livraison des features

Pour chaque feature, ajouter une entrée avec : ID, date, skills consultées, branche `feature/...`, résumé du cœur livré, tests exécutés, Graphify, commit SHA, PR, merge SHA et pull de `main` confirmé. Ne remplir que les résultats observés.

- **C01–C14 — 2026-11-29 (fusionné)** : skills consultées — `token-efficient-workflow`, `angular-developer`, `graphify`; branche `feature/angular-native-rules`, créée depuis `main` après merge B (`fc91d3b`). Navigation Angular active accessible, retour sécurisé vers l'URL demandée après login, nettoyage par `DestroyRef`, conventions Angular documentées et tests de guards/services/formulaires/navigation ajoutés. Vérifications : frontend lint, format:check, typecheck, tests (16), build; `backend npm run architecture:check` — tout passe. Graphify code-only actualisé : 860 nœuds, 1637 arêtes, 56 communautés; documentation omise faute de clé LLM, six migrations SQL non analysées faute de `tree_sitter_sql`. Commit `bba9bb7`, push confirmé; PR #19 fusionnée dans `main`, merge `4d8633a`, pull confirmé. Validation runtime Q08 reste ouverte.

- **D01–D08 — 2026-11-29 (lot D fusionné, vérification DB partielle)** : skills consultées — `token-efficient-workflow`, `express`, `security-best-practices` (Express + frontend), `graphify`; branche `feature/security-foundations`, créée depuis `main` après pull C (`4d8633a`). Clés étrangères composites d'isolation, helpers hash/JWT, contrôles middleware, événements d'audit sans identifiants et tests d'isolation PostgreSQL ajoutés. Vérifications locales : Prisma validate/generate, backend lint/format, build, `npm test` (20 tests), 5 tests d'architecture et quality gate. Graphify code-only : 880 nœuds, 1694 arêtes, 58 communautés; documentation omise faute de clé LLM et sept migrations SQL ignorées faute de `tree_sitter_sql`. D01/D03/D06/D07 cochées. Commit `e1d8341`, PR #20 fusionnée (`42243d5`), pull confirmé. Le commit documentaire `c3e3100` a été poussé sur la branche D après cette fusion et n'est pas dans `main`. D02 reste ouverte faute de décision sur les droits fins CHEF_EQUIPE/EMPLOYE; D04/D05/D08 attendent un résultat PostgreSQL observé. Docker daemon indisponible lors de l'implémentation D.

- **F07 — 2026-11-29 (fusionnée)** : skills consultées — `token-efficient-workflow`, `angular-developer`, `express`, `ui-ux`; branche `feature/team-approvals`. UI/API et tests unitaires livrés; commits `373d04b`, `135769a`, `2e00734`; PR #8 fusionnée (`0701cfe`), pull confirmé. Tests HTTP/PostgreSQL complémentaires suivis par Q12/Q13.
- **F08 — 2026-11-29 (fusionnée)** : skills consultées — `token-efficient-workflow`, `angular-developer`, `express`, `ui-ux`; branche `feature/company-resources`. UI/API, migration et tests unitaires livrés; PR #9 fusionnée (`5140569`), pull confirmé. Tests HTTP/PostgreSQL complémentaires suivis par Q12/Q13.
- **F09 — 2026-11-29 (fusionnée)** : skills consultées — `token-efficient-workflow`, `angular-developer`, `express`, `ui-ux`; branche `feature/internal-messaging`. Modèle/migration, API tenant, OpenAPI, service/UI et tests livrés; PR #10 fusionnée (`36ec6a5`), pull confirmé. Tests HTTP/PostgreSQL complémentaires suivis par Q12/Q13.
- **F10 — 2026-11-29 (fusionnée)** : skills consultées — `token-efficient-workflow`, `graphify`, `express`; branche `feature/platform-health-docs`. OpenAPI, health endpoint, erreurs/logs sûrs, tests HTTP 200/503 avec probe et contrat ajoutés; PR #11 fusionnée (`1572baf`), pull confirmé. Health avec PostgreSQL réel suivie par Q12.
- **F11 — 2026-12-02 (implémentation locale, non livrée)** : skills consultées — `token-efficient-workflow`, `angular-developer`, `express`, `ui-ux`, `graphify`; affectation aux employés actifs du même tenant et mise à jour d’état confirmées. UI, API, modèle/migration PostgreSQL, OpenAPI et tests ajoutés. Frontend : 20 tests, build et lint réussis; backend : 23 tests, build, typecheck, lint et contrôles d’architecture réussis. `prisma migrate deploy` bloquée (`P1001`, PostgreSQL inaccessible); le test d’intégration n’a donc pas démarré. Graphify non actualisé; branche existante `feature/design-system` et worktree déjà modifié, aucun commit/PR/push effectué.
- **F01 — 2026-11-29 (présente sur main)** : LoginPage/AuthService, API identity, schémas et modèles Company/User. Commit d'implémentation observé `0e65024`; suites backend/frontend et builds repassés. Inscription avec PostgreSQL réel suivie par Q12/Q14; historique PR non consigné.
- **F02 — 2026-11-29 (présente sur main)** : AdminPage, routes/schemas/services et gestion des entreprises/utilisateurs. Commit `a4182ee`; suites et builds repassés. Parité complète des permissions API suivie par Q13; historique PR non consigné.
- **F03 — 2026-11-29 (présente sur main)** : CRUD pays Angular/Express/Zod. Commit `80d5b5a`; builds/suites repassés, routes incluses à Q01. Scénarios PostgreSQL suivis par Q12; historique PR non consigné.
- **F04 — 2026-11-29 (présente sur main)** : CRUD entrepôts, archivage et affectations UserWarehouse API/UI. Commit `7e4f6fe`; builds/suites repassés. Permissions de périmètre suivies par Q12/Q13; historique PR non consigné.
- **F05 — 2026-11-29 (présente sur main)** : opérations d'expédition et transactions de capacité API/UI. Commit `aa8c9ff`; builds/suites repassés. Tests transactionnels PostgreSQL suivis par Q12; historique PR non consigné.
- **F06 — 2026-11-29 (présente sur main)** : cockpit dashboard API/UI avec agrégats et alertes. Commit `2441169`; builds/suites repassés. Formules métier UNKNOWN suivies par Q03, agrégats/performance par Q10; historique PR non consigné.
- **Q01 — 2026-11-29 (vérifiée)** : branche `feature/ui-route-parity`, créée depuis `main` après le merge F10. Comparé `frontend/src/app/app.routes.ts` au catalogue de `project_spec.md`; celui-ci sous-déclarait les routes de détail/édition et associait les formulaires aux pages de liste. Catalogue mis à jour pour les 20 chemins et noms de composants actuels, ainsi que la route wildcard. `frontend npm test -- --watch=false` : 7 tests réussis, incluant chemins exacts, composants lazy, guards présents et redirection des inconnus; `frontend npm run build` réussi. Graphify après merge F10 : 741 nœuds, 1445 arêtes; aucune modification de topologie au rafraîchissement. Commit `b724f96`; commit du journal et PR/merge à consigner après observation.

## Journal du bootstrap

- Date : 2026-11-28.
- Branche : `feature/platform-foundation`, créée depuis `main` après l'initialisation du dépôt.
- Skills consultées : token-efficient-workflow, Graphify, Angular Developer, Express, Docker Compose Patterns, Docker Build Strategies.
- Progression : scaffold Angular/Express, Company/User et migration Prisma, health endpoint, Swagger/OpenAPI, Compose, Nginx et documentation initiale.
- Vérifications exécutées : Angular et backend builds; validation syntaxique Compose. Aucun test ni démarrage PostgreSQL exécuté. Docker image build impossible : Docker daemon indisponible.
- Graphify : graphe actualisé après la fondation; 293 nœuds et 352 arêtes. Le SQL n'est pas analysé car l'extracteur `tree_sitter_sql` est absent; le dépôt ignore les artefacts Graphify.
- Commit/PR/merge/pull : commit bootstrap `bec967c` poussé sur `main`; commit de la feature, PR, merge et pull restent à faire.
- Inconnues : le dépôt distant s'appelle `VECTRA_CORE` alors que le blueprint contient un placeholder de nom; permissions fines CHEF_EQUIPE/EMPLOYE et décisions métier restantes inchangées.

## Journal de la parité frontend de référence

- Date : 2026-11-29.
- Branche : `feature/reference-frontend-parity` (empilée sur les correctifs Docker et migrations en attente de fusion).
- Skills consultées : `token-efficient-workflow`, `angular-developer`, `frontend-design`, `graphify`; skill navigateur lue, CLI non installé.
- Progression: reference styles retained with a white, light-lavender, and light-blue palette; responsive shell aligned and existing API, admin, and login screens preserved. Tenant label uses its ID because the API does not return a company name.
- Verification: original stylesheet hash matched the reference before palette adjustment; frontend production build passed; Docker images rebuilt; API healthy, migrations current, frontend HTTP 200 and served CSS contains lavender/blue colors. No browser screenshot: agent-browser CLI unavailable.
- Graphify : actualisé en code-only, 884 nœuds, 1698 arêtes, 57 communautés; huit migrations SQL restent hors graphe faute de `tree_sitter_sql`.
- Commit UI `672a234` poussé; PR : https://github.com/SaberOps/VECTRA_CORE/pull/new/feature/reference-frontend-parity. Merge/pull de `main` en attente.
- Inconnues : parité visuelle contrôlée par égalité des styles et build, sans comparaison de captures d’écran.

- **Parité auth/admin et thème clair — 2026-11-29** : branche `feature/reference-frontend-parity`; skills consultées : `angular-developer`, `frontend-design`, `ui-ux`, `graphify`, `token-efficient-workflow`. Gabarits auth/admin alignés sur la composition de référence (carte de rôles, visuel réseau, compteurs, liste des entreprises et tableau de gestion); variantes d’utilitaires sombres recensées sur les pages de rôle puis remappées en surfaces blanches/lavande/bleu clair. Flux AuthService/AdminService et API conservés. Build Angular réussi après le dernier ajustement CSS; `git diff --check` réussi. Graphify code-only : 885 nœuds, 1700 arêtes, 59 communautés; huit migrations SQL non analysées faute de `tree_sitter_sql`. Vérification navigateur indisponible (agent-browser/Playwright absents); Docker daemon inaccessible. Contrôle visuel runtime et responsive/clavier Q08 restent ouverts. Commits `6ff0caa`, `e1dc66b`, `583b526` poussés.
- **Précision du gabarit auth — 2026-11-29** : après comparaison directe avec `VECTRA-CORE/frontend/src/app/features/auth/login.page.ts` et ses styles, suppression des overrides de mise en page qui empêchaient d’utiliser les points de rupture de la référence; restitution des états de succès d’inscription PDG actif/demande en attente et conservation du retour d’URL sécurisé et des appels auth actuels. Inspection Playwright en direct des deux applications avec captures desktop (1440×960) et mobile (390×844) : positions/dimensions du panneau, contenu, titre, visuel, bouton et marque identiques; formulaire inscription et trois cartes de rôle également présents; aucune erreur runtime côté projet courant. Réponse `companies` simulée pour la comparaison visuelle; authentification réelle non testée, backend absent. `frontend npm run build` et `git diff --check` réussis. Graphify code-only : 884 nœuds, 1700 arêtes, 57 communautés; huit migrations SQL hors graphe faute de `tree_sitter_sql`. Commit/push du contrôle visuel à confirmer.
- **Parité des écrans de travail — 2026-11-29** : gabarits du cockpit, pays, entrepôts, équipe, ressources, messagerie et expéditions alignés sur les composants/styles de `C:\DEV\VECTRA-CORE`; thème clair propagé aux formulaires et détails restants. Inspection Playwright du projet courant avec réponses API simulées, sans erreur runtime observée : captures desktop 1440×960 pour les écrans de rôle et mobile 390×844 pour le cockpit; comparaison des composants et tokens avec la source de référence. Les appels API existants restent utilisés. Build frontend et `git diff --check` réussis. Graphify code-only : 890 nœuds, 1704 arêtes, 52 communautés; huit fichiers SQL restent hors graphe faute de `tree_sitter_sql`. Q08 reste ouvert pour clavier/lecteur d’écran et revue pixel-par-pixel de toutes les routes; captures dans `%TEMP%` seulement. Commit 377f9bb poussé sur origin/feature/reference-frontend-parity.
- **Swagger UI autonome — 2026-11-29** : branche `feature/swagger-ui-container` créée depuis `main`. Ajout du conteneur Swagger UI officiel et versionné (`v5.36.0`) sur `http://localhost:8081/`; l’API Express conserve le document JSON sur `http://localhost:5000/swagger.json`, CORS autorise uniquement les origines frontend et Swagger configurées, l’interface Swagger embarquée et sa dépendance Express sont supprimées. README, docs API/architecture, Nginx et contrat OpenAPI ajustés. Vérifié : build backend réussi, `docker compose --env-file .env.example config --quiet` réussi, `git diff --check` réussi. Graphify actualisé : 894 nœuds, 1710 arêtes, 57 communautés; huit migrations SQL hors graphe faute de `tree_sitter_sql`. Conteneurs non démarrés; vérifier l’exécution après disponibilité du daemon Docker. Commit 924e0a4 poussé sur origin/feature/swagger-ui-container.


## I. Premium enterprise frontend
- [x] I01 Audit existing pages, routes, UI architecture, styles, states, and responsive behavior before interface edits. Evidence: docs/FRONTEND_AUDIT.md; Chromium inspection at 1440x900 and 390x844; 18 protected routes rendered with contract-shaped API fixtures and no runtime errors. Branch: feature/frontend-audit.
- [x] I02 Complete the Impeccable critique with two isolated assessments after the required authorization. Evidence: `docs/FRONTEND_CRITIQUE.md`; independent design review and detector/browser assessment, including successful overlay injection.
- [ ] I03 Define and document the shared visual system before page changes.
- [ ] I04 Fix mobile/keyboard navigation, document language, and readable typography.
- [ ] I05 Improve the dashboard using only DashboardService data and harmonize operations and collaboration modules.
- [ ] I06 Correct the stale AuthService stub in app.spec.ts and pass frontend gates after each increment.
- [ ] I07 Verify every route at desktop, tablet, and mobile sizes; validate real API, keyboard, and screen reader behavior when backend services are available.

## J. Vérification de la consigne du module Angular — 2026-12-05

> [x] signifie que l’élément est présent et qu’une preuve locale a été vérifiée. Les éléments externes, incomplets ou non exécutés restent décochés; ce bilan n’affirme pas que le projet satisfait toute la consigne.

### Application Angular et API
- [ ] J01 Confirmer que le projet est individuel et que son sujet est unique dans la classe. Non vérifiable dans le dépôt seul.
- [x] J02 Composant réutilisable avec communication `@Input` / `@Output`. `EmptyState` est utilisé par les pages tâches et expéditions; son test vérifie les entrées et l’événement d’action.
- [x] J03 Directives structurelles et pipe personnalisé. Les templates utilisent `@if`/`@for`; `TranslatePipe` (`frontend/src/app/core/i18n/translate.pipe.ts`) est personnalisé.
- [x] J04 Services, injection de dépendances, `HttpClient` et état Signals. Services `providedIn: 'root'` injectent `HttpClient`; `AuthService` conserve la session dans un Signal.
- [x] J05 Routage avec navigation et paramètres. `frontend/src/app/app.routes.ts` utilise Router, guards, routes dynamiques (`:id`, `:warehouseId`) et chargement paresseux.
- [x] J06 Formulaire réactif avec validateur personnalisé. L’inscription confirme le mot de passe via `fieldsMatchValidator`; le test vérifie mismatch puis match.
- [x] J07 CRUD complet pour au moins deux entités via l’API REST. Vérifié dans `CountryService` et `ResourceService` (lecture, création, modification et suppression), avec routes API correspondantes.
- [x] J08 Tests unitaires d’au moins un service et un composant. Vérification locale : build Angular réussi; `npm test -- --watch=false` — 11 fichiers, 26 tests réussis, comprenant `App`, `EmptyState` et des services. `backend npm test` — 24 tests réussis.
- [x] J09 Bonus Guards et Interceptors. Guards de routes présents; `authInterceptor` ajoute le bearer token et normalise les erreurs HTTP.
- [x] J10 Documentation complète de tous les endpoints OpenAPI. Les 44 opérations, 17 schémas de requête, 218 réponses et 25 paramètres path/query sont documentés; `openapi.contract.test.ts` vérifie ces exigences.
- [x] J11 Swagger UI accessible sous `/swagger`. Nginx redirige `/swagger` vers `/swagger/` et relaie l’UI; vérifié en HTTP 200 sur `http://localhost:4200/swagger/`.
- [x] J12 Capture Swagger UI intégrée au `README.md` : `docs/swagger-ui.png`.

### Docker, dépôt et livrables
- [x] J13 Dockerfiles frontend/API, Compose et fichiers `.dockerignore`. Frontend : build multi-étapes Node puis Nginx; Dockerfile backend présent; Compose orchestre PostgreSQL, API, frontend et Swagger UI; `.dockerignore` présent à la racine et dans chaque contexte de build.
- [x] J14 Lancement avec une commande après configuration initiale des secrets locaux. `docker compose up --build -d` a construit et démarré les quatre services; DB, API et Swagger UI sont healthy, frontend et Swagger répondent en HTTP 200. Le README indique `docker compose up --build`; `.env` doit être préparé une seule fois.
- [x] J15 `.env.example` fourni sans secret réel détecté; ses valeurs sensibles sont des exemples à remplacer.
- [x] J16 README avec prérequis, instructions de lancement et URL des services. `README.md` documente l’application sur `localhost:4200`, Swagger sous `/swagger/`, l’API sur `localhost:5000` et l’UI directe sur `localhost:8081`.
- [ ] J17 Dépôt GitHub au nom `nom-prenom-projet-angular`, dans l’organisation du cours, avec l’enseignant ajouté. Le dépôt courant est `SaberOps/VECTRA_CORE`, hors convention demandée; l’identité, l’invitation et le collaborateur ne sont pas vérifiables ici.
- [ ] J18 Projet GitHub Projects avec colonnes requises et Issues comprenant responsable, description, échéance et état. L’utilisateur confirme que le tableau n’existe pas encore; il reste à le créer dans le dépôt GitHub et à ajouter les Issues.
- [ ] J19 Organisation GitHub par branches, commits réguliers et Pull Requests. Des PR antérieures sont consignées dans ce fichier, mais l’état Git actuel contient de nombreuses modifications locales non commitées; la régularité complète et l’intégration des changements courants ne sont pas validées.
- [x] J20 Dossiers `frontend/`, `backend/`, `docs/`, `rapport/` et `presentation/` présents.
- [x] J21 Rapport final en PDF. Export du document Word vers `rapport/Rapport_Technique_VECTRA_Core.pdf`; les deux formats sont référencés dans `rapport/README.md`.
- [x] J22 Support de présentation présent : `presentation/VECTRA_Core_Architecture_Market_Study_Requirements.pptx`.
- [ ] J23 Démonstration individuelle, maîtrise du code et soutenance validées. À évaluer lors de la soutenance.
- [ ] J24 Sources externes citées dans `README.md` lorsque nécessaire. Les références officielles Angular, Express, Prisma, PostgreSQL, Docker Compose et OpenAPI figurent maintenant dans le README; l’auteur doit encore confirmer et citer tout autre code, contenu ou asset externe utilisé.
- [x] J25 Configuration et démarrage Compose vérifiés : `docker compose config --quiet` a réussi; `docker compose up --build -d` a démarré les quatre services; DB, API et Swagger UI healthy et routes HTTP vérifiées. Les conteneurs de validation ont ensuite été arrêtés sans supprimer le volume de données.
