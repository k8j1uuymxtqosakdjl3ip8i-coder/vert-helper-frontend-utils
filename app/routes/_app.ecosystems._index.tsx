import { Link } from "@remix-run/react";
import { Badge, Card, CardContent, Icons } from "@vert-capital/design-system-ui";
import { useMemo, useRef, useState } from "react";
import { PageHeader } from "~/components/common/PageHeader";
import routes from "~/common/routes";
import { useDebounce } from "~/hooks/useDebounce";
import { useEcosystems } from "~/hooks/useEcosystems";
import { useInfiniteScroll } from "~/hooks/useInfiniteScroll";

function EcosystemCard({
  slug,
  name,
  is_active
}: {
  slug: string;
  name: string;
  is_active: boolean;
}) {
  return (
    <Link to={routes.systems(slug)} className="group">
      <Card className="border-2 border-cyan-200/70 bg-gradient-to-br from-cyan-50 to-sky-100 transition duration-200 hover:-translate-y-0.5 hover:shadow-lg">
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-600/10 text-cyan-700 transition group-hover:bg-cyan-600 group-hover:text-white">
                  <Icons.Layers className="h-5 w-5" />
                </span>
                <h3 className="text-base font-semibold text-slate-900">{name}</h3>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge
                className={is_active ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"}
              >
                {is_active ? "Ativo" : "Inativo"}
              </Badge>
              <Icons.ChevronRight className="h-4 w-4 text-cyan-700 transition group-hover:translate-x-1" />
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

export default function EcosystemsIndexRoute() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search);
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } =
    useEcosystems(debouncedSearch);

  const sentinelRef = useRef<HTMLDivElement>(null);

  useInfiniteScroll({
    target: sentinelRef,
    hasNextPage: Boolean(hasNextPage),
    isFetchingNextPage,
    fetchNextPage
  });

  const ecosystems = useMemo(
    () => data?.pages.flatMap((page) => page.results) ?? [],
    [data]
  );

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <PageHeader
        title="Ecossistemas"
        description="Selecione um ecossistema para navegar por sistemas, aplicações e ações."
      />

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-600">
          Buscar ecossistema
        </label>
        <input
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-cyan-500"
          placeholder="Digite o nome do ecossistema"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      {isLoading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={String(index)} className="h-36 animate-pulse rounded-xl bg-slate-200" />
          ))}
        </div>
      ) : ecosystems.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white py-16">
          <Icons.Layers className="mb-3 h-10 w-10 text-slate-300" />
          <p className="text-sm text-slate-500">Nenhum ecossistema encontrado.</p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {ecosystems.map((ecosystem) => (
            <EcosystemCard
              key={ecosystem.id}
              slug={ecosystem.slug}
              name={ecosystem.name}
              is_active={ecosystem.is_active}
            />
          ))}
        </div>
      )}

      <div ref={sentinelRef} className="h-10" />

      {isFetchingNextPage ? (
        <p className="text-center text-sm text-slate-600">Carregando mais...</p>
      ) : null}
    </main>
  );
}
