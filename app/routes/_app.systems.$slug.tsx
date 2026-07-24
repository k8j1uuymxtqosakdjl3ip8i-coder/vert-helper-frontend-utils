import { Link, useNavigate, useParams } from "@remix-run/react";
import { Badge, Card, CardContent, Icons } from "@vert-capital/design-system-ui";
import { useMemo, useState } from "react";
import { Breadcrumbs } from "~/components/common/Breadcrumbs";
import { PageHeader } from "~/components/common/PageHeader";
import { StatusBadge } from "~/components/common/StatusBadge";
import routes from "~/common/routes";
import { useApplications } from "~/hooks/useApplications";
import { useDebounce } from "~/hooks/useDebounce";

function EnvironmentBadge({ environment }: { environment: "DEV" | "STG" | "PROD" | "HOMOLOG" }) {
  const colorMap = {
    DEV: "bg-sky-100 text-sky-700",
    STG: "bg-violet-100 text-violet-700",
    PROD: "bg-emerald-100 text-emerald-700",
    HOMOLOG: "bg-amber-100 text-amber-700"
  } as const;

  return <Badge className={colorMap[environment]}>{environment}</Badge>;
}

export default function ApplicationsRoute() {
  const { slug = "" } = useParams();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search);

  const { data, isLoading } = useApplications(slug, debouncedSearch);
  const applications = useMemo(() => data?.pages.flatMap((page) => page.results) ?? [], [data]);

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <PageHeader
        title="Aplicações"
        description="Cards com status e ambiente seguindo o padrão visual do front de referência."
        breadcrumb={
          <Breadcrumbs
            items={[
              { label: "Ecossistemas", to: routes.ecosystems },
              { label: "Sistemas", to: routes.ecosystems },
              { label: slug }
            ]}
          />
        }
      />

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <input
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-cyan-500"
          placeholder="Buscar aplicação"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {applications.map((application) => (
          <Link to={routes.applicationDetail(application.slug)} key={application.id} className="group">
            <Card className="border-2 border-emerald-200/70 bg-gradient-to-br from-emerald-50 to-cyan-100 transition duration-200 hover:-translate-y-0.5 hover:shadow-lg">
              <CardContent className="space-y-4 p-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold text-slate-900">{application.name}</h3>
                  <Icons.ChevronRight className="h-4 w-4 text-emerald-700 transition group-hover:translate-x-1" />
                </div>
                <div className="flex flex-wrap gap-2">
                  <StatusBadge status={application.status} />
                  <EnvironmentBadge environment={application.environment} />
                </div>
                <p className="truncate text-sm text-slate-600">{application.base_url}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3 font-semibold">Aplicação</th>
              <th className="px-4 py-3 font-semibold">Base URL</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Ambiente</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td className="px-4 py-4" colSpan={4}>
                  Carregando...
                </td>
              </tr>
            ) : applications.length ? (
              applications.map((application) => (
                <tr
                  key={`table-${application.id}`}
                  className="cursor-pointer border-t border-slate-100 transition hover:bg-slate-50"
                  onClick={() => navigate(routes.applicationDetail(application.slug))}
                >
                  <td className="px-4 py-3">{application.name}</td>
                  <td className="px-4 py-3 text-slate-600">{application.base_url}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={application.status} />
                  </td>
                  <td className="px-4 py-3">
                    <EnvironmentBadge environment={application.environment} />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td className="px-4 py-4 text-slate-500" colSpan={4}>
                  Nenhuma aplicação encontrada.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
