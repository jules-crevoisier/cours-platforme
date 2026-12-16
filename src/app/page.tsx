import Link from "next/link";
import { redirect } from "next/navigation";
import { StaffTodo } from "@/app/_todo/staff-todo";
import { StudentTodo } from "@/app/_todo/student-todo";
import { StatusBadge } from "@/components/ui";
import { db } from "@/lib/db";
import { timeAgo } from "@/lib/format";
import { isStaff } from "@/lib/permissions";
import { loadResumeTarget } from "@/lib/page-progress";
import { getCurrentUser, type CurrentUser } from "@/lib/session";

const TZ = "Europe/Paris";

/** SAÉ de l'utilisateur (pour les annonces de SAÉ) : groupes (étudiant) ou SAÉ gérées (équipe pédagogique) */
async function mySaeIds(user: CurrentUser, staff: boolean): Promise<string[]> {
  if (staff) {
    const managed = await db.sae.findMany({
      where: { OR: [{ ownerId: user.id }, { teachers: { some: { id: user.id } } }] },
      select: { id: true },
      take: 50,
    });
    return managed.map((s) => s.id);
  }
  const memberships = await db.groupMember.findMany({
    where: { userId: user.id, group: { sae: { published: true } } },
    select: { group: { select: { saeId: true } } },
    take: 50,
  });
  return [...new Set(memberships.map((m) => m.group.saeId))];
}

function loadAnnouncements(user: CurrentUser, saeIds: string[]) {
  return db.announcement.findMany({
    where: {
      OR: [
        { scope: "GLOBAL" },
        { scope: "COHORT", cohort: { members: { some: { userId: user.id } } } },
        { scope: "SAE", saeId: { in: saeIds } },
        { scope: "COURSE", course: { OR: [{ ownerId: user.id }, { editors: { some: { id: user.id } } }] } },
      ],
    },
    select: {
      id: true,
      scope: true,
      title: true,
      body: true,
      pinned: true,
      createdAt: true,
      author: { select: { name: true } },
      cohort: { select: { name: true } },
      sae: { select: { code: true, title: true } },
      course: { select: { title: true } },
    },
    orderBy: [{ pinned: "desc" }, { createdAt: "desc" }],
    take: 5,
  });
}

type Announcement = Awaited<ReturnType<typeof loadAnnouncements>>[number];

/** Accueil : ce qu'il y a à faire, et les annonces. Visiteur non connecté → connexion. */
export default async function Home() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const now = new Date();
  const staff = isStaff(user);
  const [announcements, resume] = await Promise.all([
    mySaeIds(user, staff).then((ids) => loadAnnouncements(user, ids)),
    loadResumeTarget(user.id),
  ]);

  const firstName = user.name.trim().split(/\s+/)[0] || user.name;
  const hour = Number(new Intl.DateTimeFormat("fr-FR", { timeZone: TZ, hour: "numeric", hourCycle: "h23" }).format(now));
  const greeting = hour >= 18 || hour < 5 ? "Bonsoir" : "Bonjour";

  return (
    <div className="flex flex-col gap-12">
      <header className="flex flex-col gap-3">
        <p className="font-mono text-xs tracking-wide text-muted uppercase">
          {new Intl.DateTimeFormat("fr-FR", { timeZone: TZ, weekday: "long", day: "numeric", month: "long" }).format(now)}
        </p>
        <h1 className="text-5xl break-words md:text-6xl">
          {greeting} <span className="bg-hi px-2 text-hi-ink">{firstName}</span>
        </h1>
      </header>

      {resume && (
        <section aria-labelledby="reprendre" className="max-w-4xl">
          <h2 id="reprendre" className="sr-only">
            Reprendre
          </h2>
          <Link
            href={`/courses/${resume.slug}/pages/${resume.pageId}`}
            className="group flex flex-col gap-6 rounded-2xl border-[1.5px] border-edge bg-accent p-6 text-accent-ink no-underline transition-[translate,box-shadow] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[var(--stamp-lg)] md:flex-row md:items-end md:justify-between md:p-8"
          >
            <div className="flex min-w-0 flex-col gap-2">
              <span className="font-mono text-xs tracking-wide uppercase opacity-90">Reprendre · {resume.courseTitle}</span>
              <span className="font-display text-3xl leading-tight font-bold tracking-tight break-words md:text-4xl">
                {resume.pageTitle}
              </span>
              <span className="text-sm opacity-90">
                {resume.progress.read} lue{resume.progress.read > 1 ? "s" : ""} sur {resume.progress.total}
              </span>
            </div>
            <span className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg border-[1.5px] border-edge bg-hi px-5 font-semibold text-hi-ink shadow-[var(--stamp)] transition-transform group-hover:translate-x-0.5">
              Reprendre <span aria-hidden="true">→</span>
              <span className="sr-only"> : {resume.pageTitle}</span>
            </span>
          </Link>
        </section>
      )}

      <div className="grid gap-12 xl:grid-cols-[minmax(0,1fr)_20rem] xl:gap-16">
        <section aria-labelledby="a-faire" className="flex min-w-0 flex-col gap-6">
          <h2 id="a-faire" className="text-xl">
            À faire
          </h2>
          {staff ? <StaffTodo userId={user.id} now={now} /> : <StudentTodo userId={user.id} now={now} />}
        </section>

        <Announcements items={announcements} now={now} />
      </div>
    </div>
  );
}

const BODY_PREVIEW = 280;

function scopeLabel(a: Announcement) {
  if (a.scope === "COHORT") return a.cohort?.name ?? "Promo";
  if (a.scope === "SAE") return a.sae?.code ?? a.sae?.title ?? "SAÉ";
  if (a.scope === "COURSE") return a.course?.title ?? "Cours";
  return "Département";
}

function Announcements({ items, now }: { items: Announcement[]; now: Date }) {
  return (
    <section aria-labelledby="annonces" className="flex min-w-0 flex-col gap-6">
      <h2 id="annonces" className="text-xl">
        Annonces
      </h2>
      {items.length === 0 ? (
        <p className="text-muted">Aucune annonce.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-line border-y border-line">
          {items.map((a) => {
            const cut = a.body.length > BODY_PREVIEW ? a.body.lastIndexOf(" ", BODY_PREVIEW) : -1;
            const head = cut > 0 ? a.body.slice(0, cut) : a.body;
            const rest = cut > 0 ? a.body.slice(cut + 1) : "";
            return (
              <li key={a.id} className="flex flex-col gap-1.5 py-4">
                {a.pinned && <StatusBadge tone="accent">Épinglée</StatusBadge>}
                <h3 className="text-base break-words">{a.title}</h3>
                <p className="break-words whitespace-pre-line">
                  {head}
                  {rest && "…"}
                </p>
                {rest && (
                  <details className="group">
                    <summary className="inline-flex min-h-11 cursor-pointer items-center text-sm font-semibold text-accent hover:underline">
                      <span className="group-open:hidden">Lire la suite</span>
                      <span className="hidden group-open:inline">Réduire</span>
                    </summary>
                    <p className="break-words whitespace-pre-line">{rest}</p>
                  </details>
                )}
                <p className="flex flex-wrap gap-x-4 text-sm text-muted">
                  <span>{scopeLabel(a)}</span>
                  <span>{a.author.name}</span>
                  <time dateTime={a.createdAt.toISOString()}>{timeAgo(a.createdAt, now)}</time>
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
