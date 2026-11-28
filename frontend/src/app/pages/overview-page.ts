import { ChangeDetectionStrategy, Component } from "@angular/core";

@Component({
  selector: "app-overview-page",
  template: `
    <div class="max-w-3xl">
      <p class="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-cyan-300">Platform foundation</p>
      <h1 class="text-4xl font-semibold tracking-tight text-white sm:text-6xl">Your logistics workspace starts here.</h1>
      <p class="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
        Vectra Core is being rebuilt one complete feature at a time. Tenant identity, access rules,
        and operational workflows will arrive in the sequence documented in the project blueprint.
      </p>
      <div class="mt-10 grid gap-4 sm:grid-cols-2">
        <article class="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
          <p class="text-sm text-slate-400">Frontend</p>
          <p class="mt-2 text-lg font-medium text-white">Angular 22 · Tailwind CSS 4</p>
        </article>
        <article class="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
          <p class="text-sm text-slate-400">Data platform</p>
          <p class="mt-2 text-lg font-medium text-white">Express · Prisma · PostgreSQL</p>
        </article>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OverviewPage {}
