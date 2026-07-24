import { useParams } from "@remix-run/react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  Icons
} from "@vert-capital/design-system-ui";
import { useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Breadcrumbs } from "~/components/common/Breadcrumbs";
import { PageHeader } from "~/components/common/PageHeader";
import { StatusBadge } from "~/components/common/StatusBadge";
import routes from "~/common/routes";
import { useActionsList, useExecuteAction, useServices } from "~/hooks/useActions";
import { useDebounce } from "~/hooks/useDebounce";
import { useInfiniteScroll } from "~/hooks/useInfiniteScroll";
import { getApplication } from "~/services/application.service";
import { getAction } from "~/services/action.service";
import type { Action, Question, Status } from "~/types/api";

// ─── Utility ──────────────────────────────────────────────────────────────────

function formatDateToSaoPaulo(dateString: string | null): string {
  if (!dateString) return "—";
  try {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("pt-BR", {
      timeZone: "America/Sao_Paulo",
      year: "2-digit",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit"
    }).format(date);
  } catch {
    return "—";
  }
}

// ─── Service Mini Card ────────────────────────────────────────────────────────

function StatusDot({ status }: { status: Status }) {
  const base = "inline-block h-2.5 w-2.5 rounded-full";
  if (status === "OK") return <span className={`${base} bg-emerald-500 animate-pulse`} />;
  if (status === "FAILED") return <span className={`${base} bg-red-500`} />;
  return <span className={`${base} bg-slate-400`} />;
}

function ServiceMiniCard({
  name,
  status,
  lastCheckedAt,
  lastStatusChangeAt
}: {
  name: string;
  status: Status;
  lastCheckedAt: string | null;
  lastStatusChangeAt: string | null;
}) {
  return (
    <Card className="border border-slate-200 bg-white transition hover:shadow-sm">
      <CardContent className="space-y-2.5 px-3 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-sm font-medium text-slate-800">{name}</span>
          <div className="flex shrink-0 items-center gap-1.5">
            <StatusDot status={status} />
            <span
              className={`text-xs font-semibold ${
                status === "OK"
                  ? "text-emerald-600"
                  : status === "FAILED"
                    ? "text-red-600"
                    : "text-slate-500"
              }`}
            >
              {status}
            </span>
          </div>
        </div>
        <div className="space-y-1 border-t border-slate-100 pt-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">Última verificação:</span>
            <span className="text-xs font-medium text-slate-700">
              {formatDateToSaoPaulo(lastCheckedAt)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">Última mudança:</span>
            <span className="text-xs font-medium text-slate-700">
              {formatDateToSaoPaulo(lastStatusChangeAt)}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Action Card ──────────────────────────────────────────────────────────────

function ActionCard({
  action,
  onClick
}: {
  action: Action;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group w-full text-left"
    >
      <Card className="h-full border-2 border-slate-200/80 transition duration-200 hover:-translate-y-0.5 hover:border-cyan-300 hover:shadow-lg">
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="text-base font-semibold text-slate-900 group-hover:text-cyan-700">
              {action.name}
            </CardTitle>
            <div className="flex shrink-0 flex-col items-end gap-1.5">
              {action.is_recommended ? (
                <Badge className="bg-amber-100 text-amber-700 border-amber-200 text-xs">
                  <Icons.Star className="mr-1 h-3 w-3" />
                  Recomendado
                </Badge>
              ) : null}
              <Icons.ChevronRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-cyan-600" />
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3 pt-0">
          {action.description ? (
            <p className="line-clamp-2 text-sm text-slate-600">{action.description}</p>
          ) : null}
          {action.services.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {action.services.map((svc) => (
                <Badge
                  key={svc}
                  className="bg-slate-100 text-slate-600 text-xs"
                >
                  {svc}
                </Badge>
              ))}
            </div>
          ) : null}
        </CardContent>
      </Card>
    </button>
  );
}

// ─── Question Field ───────────────────────────────────────────────────────────

function QuestionField({
  question,
  value,
  onChange
}: {
  question: Question;
  value: string | undefined;
  onChange: (val: string) => void;
}) {
  const inputClass =
    "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-cyan-500 focus:ring-1 focus:ring-cyan-200";

  if (question.type === "radio" && question.options) {
    return (
      <div className="flex flex-wrap gap-4">
        {question.options.map((opt) => (
          <label key={opt} className="flex cursor-pointer items-center gap-2 text-sm">
            <input
              type="radio"
              name={question.id}
              value={opt}
              checked={value === opt}
              onChange={() => onChange(opt)}
              className="accent-cyan-600"
            />
            {opt}
          </label>
        ))}
      </div>
    );
  }

  if (question.type === "select" && question.options) {
    return (
      <select
        className={inputClass}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">Selecione...</option>
        {question.options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    );
  }

  if (question.type === "textarea") {
    return (
      <textarea
        rows={4}
        className={inputClass}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={question.label}
      />
    );
  }

  return (
    <input
      type="text"
      className={inputClass}
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
      placeholder={question.label}
    />
  );
}

// ─── Action Modal ─────────────────────────────────────────────────────────────

function ActionModal({
  action,
  onClose
}: {
  action: Action;
  onClose: () => void;
}) {
  const { slug: appSlug = "" } = useParams();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<{
    status: "success" | "error" | "info";
    message: string;
    steps?: { name: string; status: "completed" | "in_progress" | "pending" }[];
  } | null>(null);

  // Fetch full action details with questions
  const { data: fullAction, isLoading: actionLoading } = useQuery({
    queryKey: ["action", appSlug, action.slug],
    queryFn: () => getAction(appSlug, action.slug),
    enabled: Boolean(appSlug && action.slug)
  });

  const { mutate: execute, isPending } = useExecuteAction(appSlug);

  // Use full action details if available, otherwise fallback to the action prop
  const actionData = fullAction || action;

  const visibleQuestions = (actionData.questions ?? []).filter((q) => {
    if (!q.parent_question || !q.parent_value) return true;
    return answers[q.parent_question] === q.parent_value;
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    execute(
      { actionSlug: action.slug, answers },
      {
        onSuccess: (data) =>
          setResult({ status: data.status, message: data.message, steps: data.steps }),
        onError: (err) => setResult({ status: "error", message: String(err) })
      }
    );
  }

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {actionLoading ? "Carregando..." : actionData.name}
            {actionData.is_recommended ? (
              <Badge className="bg-amber-100 text-amber-700 border-amber-200 text-xs">
                Recomendado
              </Badge>
            ) : null}
          </DialogTitle>
          {actionData.description ? (
            <p className="text-sm text-slate-600">{actionData.description}</p>
          ) : null}
        </DialogHeader>

        {result ? (
          <div
            className={`mt-2 rounded-xl border p-4 ${
              result.status === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : result.status === "info"
                  ? "border-cyan-200 bg-cyan-50 text-cyan-800"
                  : "border-red-200 bg-red-50 text-red-800"
            }`}
          >
            <div className="flex items-center gap-2 font-semibold">
              {result.status === "success" ? (
                <Icons.CheckCircle className="h-5 w-5 shrink-0" />
              ) : result.status === "info" ? (
                <Icons.Loader className="h-5 w-5 shrink-0" />
              ) : (
                <Icons.XCircle className="h-5 w-5 shrink-0" />
              )}
              {result.status === "success"
                ? "Ação executada com sucesso!"
                : result.status === "info"
                  ? "Em processamento"
                  : "Erro ao executar"}
            </div>
            <p className="mt-1 text-sm">{result.message}</p>
            {result.steps && result.steps.length > 0 ? (
              <ol className="mt-3 space-y-1.5">
                {result.steps.map((step) => (
                  <li key={step.name} className="flex items-center gap-2 text-sm">
                    {step.status === "completed" ? (
                      <Icons.CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                    ) : step.status === "in_progress" ? (
                      <Icons.Loader className="h-4 w-4 shrink-0 animate-spin" />
                    ) : (
                      <Icons.Circle className="h-4 w-4 shrink-0 text-slate-400" />
                    )}
                    {step.name}
                  </li>
                ))}
              </ol>
            ) : null}
            <Button variant="outline" size="sm" className="mt-3" onClick={onClose}>
              Fechar
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-2 space-y-5">
            {actionLoading ? (
              <div className="flex items-center justify-center py-8">
                <Icons.Loader className="h-5 w-5 animate-spin text-slate-400" />
              </div>
            ) : visibleQuestions.length === 0 ? (
              <p className="text-sm text-slate-500">Nenhuma pergunta necessária para esta ação.</p>
            ) : (
              visibleQuestions.map((q) => (
                <div key={q.id} className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700">
                    {q.label}
                    {q.is_required ? <span className="ml-1 text-red-500">*</span> : null}
                  </label>
                  <QuestionField
                    question={q}
                    value={answers[q.id]}
                    onChange={(val) => setAnswers((prev) => ({ ...prev, [q.id]: val }))}
                  />
                </div>
              ))
            )}

            <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
              <Button type="button" variant="outline" onClick={onClose} disabled={isPending || actionLoading}>
                Cancelar
              </Button>
              <Button type="submit" disabled={isPending || actionLoading}>
                {isPending ? (
                  <>
                    <Icons.Loader className="mr-2 h-4 w-4 animate-spin" />
                    Executando...
                  </>
                ) : (
                  "Executar ação"
                )}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

// ─── Route ────────────────────────────────────────────────────────────────────

export default function ApplicationDetailRoute() {
  const { slug = "" } = useParams();

  const [selectedAction, setSelectedAction] = useState<Action | null>(null);
  const [actionSearch, setActionSearch] = useState("");
  const debouncedActionSearch = useDebounce(actionSearch, 500);

  // Application detail
  const { data: application, isLoading: appLoading } = useQuery({
    queryKey: ["application", slug],
    queryFn: () => getApplication(slug),
    enabled: Boolean(slug)
  });

  // Services (infinite)
  const {
    data: servicesData,
    fetchNextPage: fetchNextServices,
    hasNextPage: hasMoreServices,
    isFetchingNextPage: fetchingMoreServices
  } = useServices(slug);

  const servicesSentinelRef = useRef<HTMLDivElement>(null);
  useInfiniteScroll({
    target: servicesSentinelRef,
    hasNextPage: Boolean(hasMoreServices),
    isFetchingNextPage: fetchingMoreServices,
    fetchNextPage: fetchNextServices
  });

  const services = useMemo(
    () => servicesData?.pages.flatMap((p) => p.results) ?? [],
    [servicesData]
  );

  // Actions (infinite)
  const {
    data: actionsData,
    fetchNextPage: fetchNextActions,
    hasNextPage: hasMoreActions,
    isFetchingNextPage: fetchingMoreActions
  } = useActionsList(slug, debouncedActionSearch);

  const actionsSentinelRef = useRef<HTMLDivElement>(null);
  useInfiniteScroll({
    target: actionsSentinelRef,
    hasNextPage: Boolean(hasMoreActions),
    isFetchingNextPage: fetchingMoreActions,
    fetchNextPage: fetchNextActions
  });

  const actions = useMemo(
    () => actionsData?.pages.flatMap((p) => p.results) ?? [],
    [actionsData]
  );

  const appName = application?.name ?? slug;
  const systemSlug = application?.system ?? "";
  const envColorMap = {
    DEV: "bg-sky-100 text-sky-700",
    STG: "bg-violet-100 text-violet-700",
    PROD: "bg-emerald-100 text-emerald-700",
    HOMOLOG: "bg-amber-100 text-amber-700"
  } as const;

  return (
    <main className="mx-auto w-full max-w-6xl space-y-8 px-4 py-6 sm:px-6 lg:px-8">
      <PageHeader
        title={appLoading ? "Carregando..." : appName}
        description={application?.base_url}
        breadcrumb={
          <Breadcrumbs
            items={[
              { label: "Ecossistemas", to: routes.ecosystems },
              { label: "Sistemas", to: systemSlug ? routes.applications(systemSlug) : routes.ecosystems },
              { label: appName }
            ]}
          />
        }
        action={
          application ? (
            <div className="flex items-center gap-2">
              <StatusBadge status={application.status} />
              {application.environment ? (
                <Badge className={envColorMap[application.environment]}>
                  {application.environment}
                </Badge>
              ) : null}
            </div>
          ) : null
        }
      />

      {/* Application description card */}
      {application?.description ? (
        <Card className="border border-slate-200 bg-white">
          <CardContent className="p-4">
            <p className="text-sm text-slate-700">{application.description}</p>
          </CardContent>
        </Card>
      ) : null}

      {/* Services Section */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-100 text-cyan-700">
            <Icons.Activity className="h-4 w-4" />
          </span>
          <h2 className="text-lg font-semibold text-slate-900">Serviços</h2>
          <Badge className="bg-slate-100 text-slate-600 text-xs">{services.length}</Badge>
        </div>

        {services.length === 0 ? (
          <Card className="border border-slate-200 bg-white">
            <CardContent className="flex items-center justify-center py-10">
              <p className="text-sm text-slate-500">Nenhum serviço encontrado.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {services.map((service) => (
              <ServiceMiniCard
                key={service.id}
                name={service.name}
                status={service.status}
                lastCheckedAt={service.last_checked_at}
                lastStatusChangeAt={service.last_status_change_at}
              />
            ))}
          </div>
        )}
        <div ref={servicesSentinelRef} />
      </section>

      {/* Actions Section */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700">
            <Icons.Play className="h-4 w-4" />
          </span>
          <h2 className="text-lg font-semibold text-slate-900">Ações</h2>
          <Badge className="bg-slate-100 text-slate-600 text-xs">{actions.length}</Badge>
        </div>

        <Card className="border border-slate-200 bg-white">
          <CardContent className="p-3">
            <input
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-cyan-500"
              placeholder="Buscar ação"
              value={actionSearch}
              onChange={(event) => setActionSearch(event.target.value)}
            />
          </CardContent>
        </Card>

        {actions.length === 0 ? (
          <Card className="border border-slate-200 bg-white">
            <CardContent className="flex items-center justify-center py-10">
              <p className="text-sm text-slate-500">Nenhuma ação disponível.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {actions.map((action) => (
              <ActionCard
                key={action.id}
                action={action}
                onClick={() => setSelectedAction(action)}
              />
            ))}
          </div>
        )}
        <div ref={actionsSentinelRef} />
      </section>

      {/* Action Modal */}
      {selectedAction ? (
        <ActionModal action={selectedAction} onClose={() => setSelectedAction(null)} />
      ) : null}
    </main>
  );
}

