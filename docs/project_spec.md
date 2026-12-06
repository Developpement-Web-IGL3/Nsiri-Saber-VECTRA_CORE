# VECTRA CORE — spécification complète de reconstruction

**Statut :** spécification de reconstruction issue du blueprint fourni. Les faits observés sont distingués des éléments à confirmer. Ce document évolue avec les décisions approuvées et constitue la référence fonctionnelle et technique du nouveau dépôt.

## 1. Identité et objectif

Vectra Core est une application web multi-entreprise de pilotage logistique. Elle permet de gérer des entreprises/tenants, utilisateurs et accès, pays, entrepôts, expéditions, ressources et messagerie, avec un cockpit exécutif.

Objectif du rebuild : reproduire les fonctionnalités, règles métier, parcours, permissions, contrats et comportements observés, tout en imposant une architecture modulaire propre, Angular natif, API séparée et PostgreSQL exclusif. Ne pas ajouter ou retirer de fonction sans décision explicite.

## 2. Stack observée et stack cible

| Couche | Référence observée | Cible de reconstruction |
|---|---|---|
| Frontend | Angular 22 standalone, TypeScript, Tailwind CSS 4 | Angular standalone + APIs natives Angular; confirmer versions dans lockfile |
| Navigation | Angular Router (`app.routes.ts`) | `provideRouter`, `Routes`, `RouterOutlet`, `RouterLink`, guards, lazy loading |
| État UI | Angular Signals | Signals (`signal`, `computed`, `effect` limité aux side effects) par défaut |
| HTTP | Angular HttpClient/services | HttpClient typé, functional interceptors, services par domaine |
| Formulaires | Reactive Forms | Reactive Forms et validators |
| Backend | Node.js, Express 5, TypeScript strict | Conserver sauf raison approuvée |
| Validation | Zod | Conserver Zod si confirmé compatible avec contrats |
| ORM | Prisma 7.10.1 | Prisma avec provider PostgreSQL, version à vérifier |
| Base cible | PostgreSQL dans le dépôt audité | PostgreSQL uniquement; SQLite interdit |
| Déploiement | Docker Compose, Nginx proxy | Docker Compose, Dockerfile frontend/backend, PostgreSQL |

Toute modification de stack exige une décision dans `docs/DECISIONS_ARCHITECTURE.md`.

## 3. Structure racine obligatoire du nouveau dépôt

Le nom du dépôt est `nom-prenom-projet-angular` (remplacer le placeholder par le nom convenu, sans changer la structure interne) :

```text
nom-prenom-projet-angular/
├── README.md
├── docker-compose.yml
├── .env.example
├── agent.md
├── frontend/                 # Application Angular + Dockerfile
│   └── Dockerfile
├── backend/                  # API + Dockerfile
│   └── Dockerfile
├── docs/                     # Architecture, API, diagrammes, décisions
│   ├── project_spec.md
│   └── tasks.md
├── rapport/                  # Rapport technique/académique
└── presentation/             # Présentation et supports
```

Dans ce dépôt, `agent.md` reste à la racine et `project_spec.md` ainsi que `tasks.md` sont rangés sous `docs/`. Conserver cette structure cohérente avec les liens du README; ne pas la remplacer par `apps/`, `packages/` ou une structure alternative.

## 4. Modules et fonctionnalités métier observés

1. **F01 — Identité, inscription et tenant** : inscription, login, entreprises ouvertes à l'inscription, premier PDG actif, autres comptes en attente, session JWT.
2. **F02 — Administration système** : gestion entreprises et utilisateurs, statut et rôle via ADMIN.
3. **F03 — Pays** : consultation tenant, création/modification/suppression contrôlée, code ISO unique par tenant.
4. **F04 — Entrepôts et affectations** : liste/index, création/modification/archivage, capacités, pays et UserWarehouse.
5. **F05 — Expéditions** : registre, mouvements par site, filtres, CRUD, réservation/libération de capacité transactionnelle.
6. **F06 — Cockpit exécutif** : agrégats, valeur en transit, nombre de sites, occupation, alertes >85 %, droits estimés, répartitions et activité.
7. **F07 — Approbation équipe** : le PDG approuve/suspend les membres de son tenant.
8. **F08 — Ressources entreprise** : inventaire partagé, création, modification, retrait et statuts.
9. **F09 — Messagerie interne** : collègues, inbox, sent, envoi, lecture.
10. **F10 — Santé et documentation API** : health, Swagger/OpenAPI, contrôles de disponibilité.
11. **F11 — Tâches d’équipe** : affectation par le chef d’équipe, échéance/priorité/consignes, suivi d’état par l’employé.

Les fiches `features/F01...F10` sont les fiches détaillées. Les nombres ne doivent pas masquer les sous-capacités UI. Si l'analyse du code source complet révèle d'autres fonctions, les ajouter avant de déclarer la parité.

## 5. Routes frontend observées

| Chemin | Page | Accès/usage constaté |
|---|---|---|
| `/login` | LoginPage | public, connexion/inscription |
| `/admin` | AdminPage | ADMIN |
| `/` | — | redirige vers `/overview` |
| `/overview` | OverviewPage | session + entreprise |
| `/equipe/acces` | TeamApprovalsPage | PDG via `companyRoleGuard` |
| `/taches` | TasksPage | CHEF_EQUIPE et EMPLOYE via `taskRoleGuard` |
| `/ressources` | ResourcesPage | ressources tenant |
| `/messagerie` | MessagesPage | messagerie |
| `/pays` | CountriesPage | consultation tenant |
| `/pays/nouveau` | CountryFormPage | PDG, création |
| `/pays/:paysId/modifier` | CountryFormPage | PDG, édition |
| `/pays/:paysId/entrepots` | WarehousesPage | liste du pays |
| `/pays/:paysId/entrepots/nouveau` | WarehouseFormPage | PDG, création |
| `/pays/:paysId/entrepots/:warehouseId/modifier` | WarehouseFormPage | PDG, édition |
| `/entrepots` | WarehousesPage | index tenant |
| `/entrepots/:warehouseId` | WarehouseDetailPage | détail tenant |
| `/entrepots/:warehouseId/expeditions` | ShipmentsPage | mouvements du site |
| `/expeditions` | ShipmentsPage | registre tenant |
| `/expeditions/nouveau` | ShipmentFormPage | création tenant, garde de formulaire non enregistré |
| `/expeditions/:id/modifier` | ShipmentFormPage | édition tenant, garde de formulaire non enregistré |
| `/expeditions/:id` | ShipmentDetailPage | détail tenant |

Le catalogue décrit les 21 chemins déclarés, dont un redirect racine, et les 15 types de composants de page lazy-loaded. Le routeur comporte aussi un fallback `**` qui redirige les chemins inconnus vers `/overview`. Les guards Angular contrôlent la navigation, tandis que les permissions métier restent appliquées par l'API.

## 6. API backend observée

Les routes détaillées et schémas d'entrée sont dans `02-api.md` et `06-contrats-et-sqlite.md`. Opérations observées :

- Health et Swagger : `GET /health/`, `/swagger`, `/swagger.json`.
- Auth : `GET /api/auth/companies`, `POST /api/auth/register`, `POST /api/auth/login`.
- Admin : `GET/POST /api/admin/companies`, `GET /api/admin/users`, `PATCH /api/admin/users/:id`.
- Membres tenant : `GET /api/company/members`, `PATCH /api/company/members/:id`.
- Ressources : `GET/POST /api/resources`, `PUT/DELETE /api/resources/:id`.
- Messagerie : `GET /api/messages/people|inbox|sent`, `POST /api/messages`, `PATCH /api/messages/:id/read`.
- Pays : `GET /api/countries`, `GET /api/countries/:countryId/warehouses`, `POST /api/countries`, `GET/PUT/DELETE /api/countries/:id`.
- Entrepôts : `GET/POST /api/warehouses`, `GET/PATCH/DELETE /api/warehouses/:id`, `GET /api/warehouses/:warehouseId/shipments`.
- Expéditions : `GET/POST /api/shipments`, `GET/PATCH/DELETE /api/shipments/:id`.
- Cockpit : `GET /api/dashboard/overview`.
- Tâches : `GET /api/tasks/assignees`, `GET/POST /api/tasks`, `PATCH /api/tasks/:id/status`.

Le blueprint compte 36 opérations métier + health, et Swagger UI/spec séparés. Réconcilier ce compte avec les routeurs exacts avant livraison. Les DTO complets de réponses sont à vérifier dans controllers/OpenAPI; ne pas inventer.

## 7. Rôles et sécurité

Rôles : `ADMIN`, `PDG`, `CHEF_EQUIPE`, `EMPLOYE`. Statuts utilisateur : `EN_ATTENTE`, `ACTIF`, `SUSPENDU`.

- ADMIN gère sociétés/comptes/statuts/rôles, sans tenant métier.
- PDG gère les opérations de son entreprise et l'approbation des membres.
- CHEF_EQUIPE dispose d'un périmètre associé à `UserWarehouse`; pour les tâches, il peut affecter un employé actif de la même entreprise et voir ses affectations.
- EMPLOYE voit uniquement les tâches qui lui sont affectées et peut mettre à jour leur état (`TODO`, `IN_PROGRESS`, `BLOCKED`, `DONE`).
- Les routes de ressources sont réservées aux membres actifs de l'entreprise; les restrictions d'écriture plus fines par rôle restent UNKNOWN.
- Chaque requête privée revalide compte actif, rôle, tenant et affectation côté backend.
- Les tâches enregistrent titre, consignes optionnelles, priorité, échéance, créateur, employé affecté et état; le `companyId` vient du compte authentifié et les liens utilisateurs sont protégés par des clés étrangères composites tenant.
- Ne jamais faire confiance à un `companyId` fourni par le client; le dériver de l'acteur authentifié.
- Angular guards contrôlent l'expérience utilisateur mais ne remplacent jamais l'autorisation serveur.
- Préserver hash bcrypt, JWT, rate limiting, Helmet, CORS allowlist, limite JSON et gestion d'erreurs, avec secrets forts en environnement.

## 8. Règles métier vérifiées

- Code ISO unique par entreprise.
- Référence expédition unique par entreprise.
- Un pays avec entrepôts liés ne peut pas être supprimé (409).
- Un entrepôt avec expédition active ne peut pas être supprimé; archivage logique conserve l'historique.
- Capacité actuelle ne dépasse pas capacité totale.
- Sites de départ et d'arrivée doivent être distincts.
- Création expédition réserve le volume à destination; update ajuste réservation; delete libère capacité, le tout en transaction.
- Première inscription PDG active; inscriptions suivantes en attente; approbation par PDG du même tenant.
- Comptes suspendus doivent perdre l'accès lors de la requête suivante.
- Ressources et messages isolés par tenant.
- Resource comprend nom, catégorie, description optionnelle, quantité (0–1 000 000), unité, emplacement optionnel, créateur et statut DISPONIBLE/UTILISEE/MAINTENANCE; companyId et createdById sont dérivés du membre authentifié. Les quantités et statuts sont validés côté API et PostgreSQL.
- Messages envoyés seulement à un membre actif du même tenant; seul destinataire marque reçu comme lu.
- Cockpit agrège données tenant et périmètre autorisé; formule exacte de droits douaniers, arrondi, devise et période restent à confirmer.

## 9. Données et PostgreSQL cible

Modèles observés : Company, Country, Warehouse, Shipment, User, UserWarehouse, Resource, Message. Enums : ShipmentStatus, UserRole, UserStatus, ResourceStatus.

- PostgreSQL uniquement, y compris tests et environnement de développement.
- Prisma provider PostgreSQL.
- Intégrité tenant renforcée par clés étrangères appropriées, y compris cohérence tenant/site sur Shipment.
- `Resource.createdById` et les participants de `Message` doivent appartenir au même `companyId` que leur ressource/message (clés étrangères composites). La suppression d'une entreprise, non exposée par l'API actuelle, cascade ses membres tenant et données liées; les comptes ADMIN sans entreprise restent hors périmètre tenant.
- Contraintes départ ≠ arrivée et occupation ≤ capacité totale.
- Montants/taux : décider explicitement `numeric(p,s)` selon règles métier; ne pas utiliser Float par défaut pour valeurs monétaires.
- Indexes selon filtres tenant et usages démontrés.
- Transactions et stratégie anti-surallocation concurrente.
- Migrations reproductibles depuis base vide; seeds sûrs.
- Les données réelles du volume SQLite historique n'ont pas été inspectées; migration historique éventuelle doit être opt-in, testée et documentée. SQLite n'est jamais une cible ou fallback du nouveau système.

## 10. Architecture cible

Modular monolith, Clean Architecture, séparation Domain/Application/Infrastructure/HTTP, frontières explicites, dépendances vers l'intérieur, ports/adaptateurs, tests d'architecture et CI bloquante. Le domaine ne dépend pas d'Angular, Express, Prisma ou PostgreSQL. Les contrôleurs et composants Angular restent minces. Les détails et règles sont dans `04-architecture-cible.md` et `docs/` à créer dans le nouveau dépôt.

### Angular natif obligatoire

- Angular Router : `provideRouter`, `Routes`, `RouterOutlet`, `RouterLink`, `RouterLinkActive`, navigation via Router API, guards et lazy loading.
- Angular Signals : `signal`, `computed`, `effect` réservé aux effets de bord; Signals est le choix par défaut pour l'état UI.
- Angular DI : `inject()`/constructor injection.
- `HttpClient`, functional interceptors et services API typés.
- Reactive Forms et validators.
- Standalone components, syntaxe `@if/@for/@switch`, cycle de vie Angular et `DestroyRef`/`takeUntilDestroyed`.
- Tests Angular/TestBed et gates statiques vérifiant les patterns.
- Pas de routeur maison, navigation DOM, HTTP direct dans composants, ou store/routeur tiers sans exception approuvée.

## 11. Processus de développement et Git

Chaque fonctionnalité est un incrément vertical complet et indépendant. Branches obligatoirement `feature/<nom_feature>`.

Séquence : mettre `main` à jour → créer branche feature → implémenter frontend + backend + PostgreSQL + permissions + tests + docs → vérifier toutes les gates → commit cohérent contenant le cœur de la feature → push branche → PR vers main → CI/review → merge → checkout main → pull main → feature suivante.

Aucune feature dépendante ne commence avant le merge de ses prérequis. Pas de push direct sur main ni de merge si CI échoue. Si les accès GitHub manquent, l'agent rapporte le blocage sans simuler la publication.

## 12. Graphify et skills

Graphify doit être installé et initialisé dès le début, avant le développement. Générer le graphe initial puis le mettre à jour après chaque feature mergée ou refactor significatif. L'agent doit découvrir et consulter les skills pertinentes avant chaque étape et chaque feature, consigner les skills utilisées et suivre leurs instructions. Ne jamais inventer une procédure Graphify ou une skill absente.

## 13. Tests et critères d'acceptation globaux

- Parité de toutes les pages, routes, interactions et états UI.
- Parité des endpoints et contrats API.
- Tests des règles métier, limites et erreurs.
- Tests permissions par rôle et isolation multi-tenant.
- Tests transactionnels/capacité sur PostgreSQL.
- Tests Angular routes, guards, Signals, forms, services et composants.
- Tests unitaires, intégration, API et E2E.
- Contrôles statiques architecture, cycles, modules et absence SQLite.
- Docker build et démarrage depuis clone propre.
- Rapport de couverture qui identifie explicitement tout manque/UNKNOWN.

## 14. Inconnues qui nécessitent validation

1. DB SQLite réelle du volume Docker et ses données : non inspectées.
2. Permissions CHEF_EQUIPE et EMPLOYE hors règles F11 des tâches, confirmées le 2026-12-02.
3. Formule/taux/arrondi/devise/périodes des droits douaniers et KPI.
4. Pagination, fuseau horaire, audit/conservation.
5. Besoin d'exports, pièces jointes, stockage documentaire, notifications et intégrations externes.
6. Sauvegarde/restauration, rotation JWT et bootstrap ADMIN/PDG en production.
7. Détail pixel-perfect responsive à valider avec captures/runtime.

Aucune de ces inconnues ne doit être résolue par invention. Consigner décision et validation.

## 15. Documents liés

- `agent.md` : règles impératives de l'agent.
- `tasks.md` : checklist complète et vivante.
- `README.md` : démarrage et index du blueprint.
- `01-inventaire-et-completude.md` à `07-tracabilite.md` : inventaire technique.
- `features/` : spécifications par fonctionnalité.
