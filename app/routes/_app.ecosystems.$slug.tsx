import { Link, useParams } from "@remix-run/react";
import { Badge, Card, CardContent, Icons } from "@vert-capital/design-system-ui";
import { useMemo, useState } from "react";
import { Breadcrumbs } from "~/components/common/Breadcrumbs";
import { PageHeader } from "~/components/common/PageHeader";
import routes from "~/common/routes";
import { useDebounce } from "~/hooks/useDebounce";
import { useSystems } from "~/hooks/useSystems";

export default function SystemsRoute() {
  const { slug = "" } = useParams();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search);

  const { data, isLoading } = useSystems(slug, debouncedSearch);
  const systems = useMemo(() => data?.pages.flatMap((page) => page.results) ?? [], [data]);

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <PageHeader
        title="Sistemas"
        description="Selecione um sistema para ver suas aplicações."
        breadcrumb={
          <Breadcrumbs
            items={[
              { label: "Ecossistemas", to: routes.ecosystems },
              { label: slug }
            ]}
          />
        }
      />

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <input
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-cyan-500"
          placeholder="Buscar sistema"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      {isLoading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={String(i)} className="h-32 animate-pulse rounded-xl bg-slate-200" />
          ))}
        </div>
      ) : systems.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white py-16">
          <Icons.Folder className="mb-3 h-10 w-10 text-slate-300" />
          <p className="text-sm text-slate-500">Nenhum sistema encontrado.</p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {systems.map((system) => (
            <Link to={routes.applications(system.slug)} key={system.id} className="group">
              <Card className="h-full border-2 border-indigo-200/70 bg-gradient-to-br from-indigo-50 to-violet-100 transition duration-200 hover:-translate-y-0.5 hover:shadow-lg">
                <CardContent className="space-y-3 p-4">
                  <div className="flex items-center justify-between">
                    <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-700/10 text-indigo-700 group-hover:bg-indigo-700 group-hover:text-white">
                      <Icons.Folder className="h-5 w-5" />
                    </div>
                    <Badge
                      className={system.is_active ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"}
                    >
                      {system.is_active ? "Ativo" : "Inativo"}
                    </Badge>
                  </div>
                  <h3 className="text-base font-semibold text-slate-900">{system.name}</h3>
                  {system.description ? (
                    <p className="line-clamp-2 text-sm text-slate-600">{system.description}</p>
                  ) : null}
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3 font-semibold">Sistema</th>
              <th className="px-4 py-3 font-semibold">Slug</th>
              <th className="px-4 py-3 font-semibold">Ecossistemas</th>
              <th className="px-4 py-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td className="px-4 py-4 text-slate-500" colSpan={4}>Carregando...</td>
              </tr>
            ) : systems.length ? (
              systems.map((system) => (
                <tr key={`table-${system.id}`} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-medium">{system.name}</td>
                  <td className="px-4 py-3 text-slate-600">{system.slug}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {system.ecosystems.map((eco) => (
                        <Badge key={eco} className="bg-cyan-100 text-cyan-700 text-xs">{eco}</Badge>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      className={system.is_active ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"}
                    >
                      {system.is_active ? "Ativo" : "Inativo"}
                    </Badge>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td className="px-4 py-4 text-slate-500" colSpan={4}>Nenhum sistema encontrado.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}

