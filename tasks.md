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
- [ ] A08 Vérifier les inconnues du blueprint et obtenir les décisions humaines nécessaires. Audit comparé à `VECTRA_CORE_SPEC/01-inventaire-et-completude.md`, `project_spec.md` §14 et aux résultats Graphify (744 nœuds). Les inconnues restent ouvertes : données/DDL du volume SQLite historique; permissions CHEF_EQUIPE/EMPLOYE; formules KPI/droits; pagination, fuseau et audit; besoin d'exports/fichiers/notifications/intégrations; backup/restore, rotation JWT et bootstrap production; validation responsive pixel-perfect. Aucune décision métier n'a été fournie; ne pas inférer ni cocher avant validation humaine.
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
- [ ] B14 Valider les frontières Clean Architecture et modular monolith. Audit : zéro cycle et domaines sans dépendances externes, mais application importe directement Prisma et certaines routes appellent les services d'autres modules (`docs/ARCHITECTURE.md`, `docs/CONVENTIONS.md`). Frontières incomplètes; refactor nécessaire avant validation.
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
- [ ] D02 Modéliser User, UserRole, UserStatus et politiques d'accès. Modèles/énums et middleware de rôles présents et testés; règles détaillées CHEF_EQUIPE/EMPLOYE restent UNKNOWN dans `project_spec.md` §7, donc politique complète non cochée.
- [x] D03 Implémenter hash mot de passe, JWT, expiration et configuration secrète. Preuve : helpers BCrypt 12 rounds et JWT HS256 avec durée env; tests locaux vérifient salt/hash, signature/claims et expiration; `env.ts` impose un secret d'au moins 32 caractères.
- [ ] D04 Implémenter middleware d'authentification et compte actif. `requireAuth` vérifie Bearer/JWT puis relit utilisateur et société active à chaque requête; tests unitaires couvrent statut/scope. Révocation après suspension doit encore être observée dans le test PostgreSQL D08.
- [ ] D05 Implémenter autorisation par rôle et tenant côté backend. Guards de rôle et filtres tenant présents; tests unitaires couvrent les principaux prédicats. La vérification API A/B et l'absence d'IDOR attendent le test PostgreSQL D08.
- [x] D06 Implémenter gestion centralisée erreurs et validation DTO. Preuve : enveloppes d'erreur sûres et Zod aux frontières HTTP; `backend npm test` couvre le handler, schemas et routes OpenAPI (20 tests passent).
- [x] D07 Implémenter audit/logging minimal nécessaire sans exposer PII/secrets. Preuve : événements allowlistés connexion/inscription, administration et approbation dans `src/infrastructure/logging/security-audit.ts`; test vérifie l'absence d'identifiants, PII, credentials et token. Sortie stdout; conservation/export restent UNKNOWN.
- [ ] D08 Tester IDOR et accès croisé tenant A/B. Suite HTTP + contraintes relationnelles PostgreSQL ajoutée et branchée dans le job CI après migrations; non exécutée localement (Docker/PostgreSQL indisponible) et résultat CI de la PR D encore en attente.

## E. Features verticales — chaque feature suit intégralement le cycle Git de `agent.md`
- [ ] F01 — Identité, inscription, connexion et tenant : Angular UI/routes/Signals/forms, API/use cases, PostgreSQL, rôles, tests et docs. Branche `feature/tenant-identity`.
- [ ] F02 — Administration système : entreprises, utilisateurs, statuts et rôles. Branche `feature/system-admin`.
- [ ] F03 — Gestion des pays : liste, détail, création, modification, suppression contrôlée. Branche `feature/country-management`.
- [ ] F04 — Entrepôts et affectations : CRUD, capacité, archivage, périmètre utilisateur. Branche `feature/warehouse-management`.
- [ ] F05 — Expéditions : registre, recherche/filtres, création, modification, suppression, transactions capacité. Branche `feature/shipment-operations`.
- [ ] F06 — Cockpit exécutif : KPI, occupation, alertes, agrégats, navigation. Branche `feature/executive-dashboard`.
- [ ] F07 — Approbation équipe : demandes, approbation/suspension et permissions PDG. Branche `feature/team-approvals`. PR #8 fusionnée dans `main` (`0701cfe`), pull confirmé et Graphify code actualisé; tests d'intégration HTTP/PostgreSQL restent à exécuter avant de cocher.
- [ ] F08 — Ressources entreprise : liste, création, édition, suppression/statuts. Branche `feature/company-resources`. UI/API, migration et tests unitaires en place; rester décochée jusqu'aux tests HTTP/PostgreSQL.
- [ ] F09 — Messagerie interne : personnes, inbox, sent, composer, marquer lu. Branche `feature/internal-messaging`. PR #10 fusionnée dans `main` (`36ec6a5`), pull confirmé et Graphify actualisé; tests d'intégration HTTP/PostgreSQL restent requis.
- [ ] F10 — Santé API, Swagger/OpenAPI et observabilité de base. Branche `feature/platform-health-docs`. PR #11 fusionnée dans `main` (`1572baf`), pull confirmé et Graphify actualisé; vérification health avec PostgreSQL réel reste nécessaire.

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
- [ ] Q15 Exécuter tests d'architecture et frontières.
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

- **D01–D08 — 2026-11-29 (lot D poussé, vérification DB partielle)** : skills consultées — `token-efficient-workflow`, `express`, `security-best-practices` (Express + frontend), `graphify`; branche `feature/security-foundations`, créée depuis `main` après pull de `origin/main`, PR #19/merge C `4d8633a` confirmé. Ajout des clés étrangères composites d'isolation, helpers hash/JWT testés, vérifications middleware, événements d'audit sans identifiants et tests d'isolation HTTP/PostgreSQL branchés au job CI. Vérifications locales : Prisma validate/generate, backend lint/format, build, `npm test` (20 tests), 5 tests d'architecture et quality gate. Graphify code-only : 880 nœuds, 1694 arêtes, 58 communautés; documentation omise faute de clé LLM et sept migrations SQL ignorées faute de `tree_sitter_sql`. D01/D03/D06/D07 cochées. Commit `e1d8341`, push confirmé; PR à ouvrir par l'utilisateur. D02 reste ouverte faute de décision sur les droits fins CHEF_EQUIPE/EMPLOYE; D04/D05/D08 attendent l'exécution PostgreSQL réelle. Docker daemon indisponible localement; CI de la PR D à observer après son ouverture.

- **F07 — 2026-11-29 (livrée, intégration DB à vérifier)** : skills consultées — `token-efficient-workflow`, `angular-developer`, `express`, `ui-ux`; branche `feature/team-approvals`. UI/API et tests unitaires livrés; `frontend npm run build`, `backend npm run typecheck`, `backend npm test` (4 tests réussis). Commits `373d04b`, `135769a`, `2e00734`; PR #8 fusionnée, merge `0701cfe`, pull de `main` confirmé. Graphify code mis à jour après merge. Tests HTTP/PostgreSQL non exécutés (pas de configuration DB locale); F07 reste décochée pour cette preuve manquante.
- **F08 — 2026-11-29 (fusionnée, intégration DB à vérifier)** : skills consultées — `token-efficient-workflow`, `angular-developer` (Reactive Forms, HttpClient, tests), `express`, `ui-ux`; branche `feature/company-resources`. UI/API, migration et tests unitaires livrés. Vérifications précédentes : `frontend npm run build`, `frontend npm test -- --watch=false` (3 tests), `backend npm test` (9 tests), `backend npm run typecheck`, `backend npm run build`; validation du modèle Prisma et génération SQL. PR #9 fusionnée; commit de merge `5140569`, pull de `main` confirmé. Graphify code actualisé après la fusion. Tests d'intégration HTTP/PostgreSQL non exécutés faute de configuration DB locale; F08 reste décochée pour cette preuve manquante.
- **F09 — 2026-11-29 (fusionnée, intégration DB à vérifier)** : skills consultées — `token-efficient-workflow`, `angular-developer` (Reactive Forms, HttpClient, testing), `express`, `ui-ux`; branche `feature/internal-messaging`, créée depuis `main` après la fusion F08. Modèle/migration Prisma, API tenant et recipient-scoped, OpenAPI, service et interface Angular livrés. Vérifications : backend tests (11), typecheck/build, frontend tests (5)/build, Prisma schema-to-SQL diff. Commits `1082b73`, `3937c73`, `117a4e9`; push confirmé. PR #10 fusionnée, merge `36ec6a5`, pull de `main` confirmé. Graphify actualisé après merge (726 nœuds, 1416 arêtes; extraction SQL indisponible faute de `tree_sitter_sql`). Tests d'intégration HTTP/PostgreSQL non exécutés faute de configuration DB locale; F09 reste décochée pour cette preuve manquante.
- **F10 — 2026-11-29 (fusionnée, DB réelle à vérifier)** : skills consultées — `token-efficient-workflow`, `graphify`, `express`; branche `feature/platform-health-docs`, créée depuis `main` après la fusion F09. Graphify après merge F09 : 726 nœuds, 1416 arêtes; après F10 : 741 nœuds, 1445 arêtes (SQL ignoré car `tree_sitter_sql` est absent). Ajout des 9 opérations Express manquantes dans OpenAPI, réponses par défaut HTTP 500, erreurs JSON sûres avec logs sans message d'exception, guide API à jour, tests HTTP de health 200/503, tests d'erreur et parité routeur/OpenAPI. Vérifications : `backend npm test` (15 tests), `backend npm run typecheck`, `backend npm run build`. Commits `eb58f5f`, `d26a724`, `89fad48`; push confirmé. PR #11 fusionnée, merge `1572baf`, pull de `main` confirmé. Aucun PostgreSQL local configuré; test health utilise probe injecté, donc disponibilité réelle avec DB n'est pas vérifiée; F10 reste décochée pour cette preuve manquante.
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
