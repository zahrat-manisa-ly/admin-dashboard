"use client";

import { useState } from "react";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { EyeIcon, ScaleIcon } from "lucide-react";

import { AccessError } from "@/app/(main)/dashboard/_components/access/access-feedback";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useI18n } from "@/i18n/language-provider";
import { getApiErrorMessage } from "@/lib/api/api-error";
import { adminPaymentsApi } from "@/lib/api/services/admin-payments";
import type { TlyncReconciliationReport, TlyncReconciliationSummary } from "@/lib/api/types/admin-payments";
import type { Page } from "@/lib/api/types/users";
import { notify } from "@/lib/notify";
import {
  adminTlyncReconciliationQueryOptions,
  adminTlyncReconciliationsListQueryOptions,
} from "@/lib/query/admin-payments";
import { adminPaymentKeys } from "@/lib/query/keys";

const pageSize = 10;
const maxWindowMs = 31 * 24 * 60 * 60 * 1000;

export function ReconciliationWorkspace() {
  const { t, formatNumber, formatDateTime, inlineEnd } = useI18n();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  //--------list----//
  const listQuery = useQuery(adminTlyncReconciliationsListQueryOptions({ page, size: pageSize }));
  //-------end-list----//

  //--------detail----//
  const detailQuery = useQuery(adminTlyncReconciliationQueryOptions(selectedId));
  //-------end-detail----//

  const pageInfo = listQuery.data;
  const total = pageInfo?.total ?? 0;

  return (
    <div className="flex flex-col gap-5">
      {/* //--------header----// */}
      <div className="flex flex-col gap-1">
        <h1 className="font-semibold text-2xl tracking-tight">{t("reconciliation.title")}</h1>
        <p className="text-muted-foreground text-sm">{t("reconciliation.summary")}</p>
      </div>
      {/* //-------end-header----// */}

      <Card className="gap-0 py-0">
        {/* //--------table-header----// */}
        <CardHeader className="border-b pt-(--card-spacing)">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-1">
              <CardTitle className="flex items-center gap-2">
                {t("reconciliation.reports")}
                {total > 0 ? (
                  <Badge variant="secondary" className="bg-primary/10 font-normal text-primary">
                    {t("reconciliation.totalCount", { count: formatNumber(total) })}
                  </Badge>
                ) : null}
              </CardTitle>
              <CardDescription>{t("reconciliation.summary")}</CardDescription>
            </div>
            <Button size="sm" onClick={() => setCreateOpen(true)}>
              {t("reconciliation.createReport")}
            </Button>
          </div>
        </CardHeader>
        {/* //-------end-table-header----// */}

        {/* //--------table----// */}
        <CardContent className="flex flex-col gap-4 p-4" aria-busy={listQuery.isFetching}>
          {listQuery.isPending ? <Skeleton className="h-48 w-full" /> : null}
          {pageInfo ? (
            <>
              <ReportsTable rows={pageInfo.items} onView={setSelectedId} formatDateTime={formatDateTime} />
              <ReportsPagination page={pageInfo} onPageChange={setPage} />
            </>
          ) : null}
          {!listQuery.isPending && !listQuery.data ? (
            <AccessError error={listQuery.error} retry={() => void listQuery.refetch()} busy={listQuery.isFetching} />
          ) : null}
        </CardContent>
        {/* //-------end-table----// */}
      </Card>

      {/* //--------detail-sheet----// */}
      <Sheet open={Boolean(selectedId)} onOpenChange={(open) => !open && setSelectedId(null)}>
        <SheetContent side={inlineEnd} className="overflow-y-auto sm:max-w-xl">
          <SheetHeader>
            <SheetTitle>{t("reconciliation.details")}</SheetTitle>
            <SheetDescription>{selectedId}</SheetDescription>
          </SheetHeader>
          <div className="flex flex-col gap-4 px-4 pb-4">
            {detailQuery.isPending ? <Skeleton className="h-40 w-full" /> : null}
            {detailQuery.data ? <ReportDetails report={detailQuery.data} formatDateTime={formatDateTime} /> : null}
            {!detailQuery.isPending && !detailQuery.data && selectedId ? (
              <AccessError
                error={detailQuery.error}
                retry={() => void detailQuery.refetch()}
                busy={detailQuery.isFetching}
              />
            ) : null}
          </div>
        </SheetContent>
      </Sheet>
      {/* //-------end-detail-sheet----// */}

      <CreateReportDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreated={(reportId) => {
          void queryClient.invalidateQueries({ queryKey: adminPaymentKeys.reconciliations.all });
          setSelectedId(reportId);
        }}
      />
    </div>
  );
}

function ReportsTable({
  rows,
  onView,
  formatDateTime,
}: {
  rows: TlyncReconciliationSummary[];
  onView: (id: string) => void;
  formatDateTime: (value: string) => string;
}) {
  const { t } = useI18n();

  if (rows.length === 0) {
    return (
      <Empty className="border">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <ScaleIcon />
          </EmptyMedia>
          <EmptyTitle>{t("reconciliation.empty")}</EmptyTitle>
          <EmptyDescription>{t("reconciliation.emptyDescription")}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="text-start">{t("reconciliation.id")}</TableHead>
          <TableHead className="text-start">{t("reconciliation.status")}</TableHead>
          <TableHead className="text-start">{t("reconciliation.findingCount")}</TableHead>
          <TableHead className="text-start">{t("reconciliation.created")}</TableHead>
          <TableHead className="text-end" />
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.id}>
            <TableCell>
              <span className="max-w-48 truncate font-mono text-xs" dir="ltr">
                {row.id}
              </span>
            </TableCell>
            <TableCell>
              <Badge variant="secondary" className="font-normal">
                {row.status}
              </Badge>
            </TableCell>
            <TableCell>{row.finding_count}</TableCell>
            <TableCell>
              <span className="text-muted-foreground text-sm" dir="ltr">
                {formatDateTime(row.created_at)}
              </span>
            </TableCell>
            <TableCell className="text-end">
              <Button variant="outline" size="sm" onClick={() => onView(row.id)}>
                <EyeIcon data-icon="inline-start" />
                {t("reconciliation.view")}
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function ReportsPagination({
  page,
  onPageChange,
}: {
  page: Pick<Page<unknown>, "page" | "pages">;
  onPageChange: (page: number) => void;
}) {
  const { t, formatNumber } = useI18n();
  if (page.pages <= 1) return null;

  return (
    <div className="flex items-center justify-between gap-3 border-t pt-4">
      <p className="text-muted-foreground text-sm">
        {t("reconciliation.pageOf", {
          page: formatNumber(page.page),
          pages: formatNumber(page.pages),
        })}
      </p>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" disabled={page.page <= 1} onClick={() => onPageChange(page.page - 1)}>
          {t("reconciliation.previous")}
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={page.page >= page.pages}
          onClick={() => onPageChange(page.page + 1)}
        >
          {t("reconciliation.next")}
        </Button>
      </div>
    </div>
  );
}

function ReportDetails({
  report,
  formatDateTime,
}: {
  report: TlyncReconciliationReport;
  formatDateTime: (value: string) => string;
}) {
  const { t } = useI18n();
  const dash = t("reconciliation.notAvailable");

  return (
    <div className="flex flex-col gap-4">
      <Badge variant="secondary" className="w-fit font-normal">
        {report.status}
      </Badge>
      <div className="flex flex-col gap-3">
        <p className="font-medium text-sm">{t("reconciliation.fields")}</p>
        {[
          { label: t("reconciliation.id"), value: report.id, dir: "ltr" as const },
          { label: t("reconciliation.requestedBy"), value: report.requested_by, dir: "ltr" as const },
          { label: t("reconciliation.start"), value: formatDateTime(report.start), dir: "ltr" as const },
          { label: t("reconciliation.end"), value: formatDateTime(report.end), dir: "ltr" as const },
          { label: t("reconciliation.provider"), value: report.provider },
          { label: t("reconciliation.coverage"), value: report.coverage },
          {
            label: t("reconciliation.statementComplete"),
            value: report.provider_statement_complete ? t("reconciliation.yes") : t("reconciliation.no"),
          },
          { label: t("reconciliation.snapshotAt"), value: formatDateTime(report.snapshot_at), dir: "ltr" as const },
          {
            label: t("reconciliation.completedAt"),
            value: report.completed_at ? formatDateTime(report.completed_at) : dash,
            dir: "ltr" as const,
          },
          { label: t("reconciliation.paymentCount"), value: String(report.payment_count) },
          { label: t("reconciliation.matchedCount"), value: String(report.matched_count) },
          { label: t("reconciliation.findingCount"), value: String(report.finding_count) },
        ].map((row) => (
          <div key={row.label} className="flex flex-col gap-1">
            <p className="text-muted-foreground text-sm">{row.label}</p>
            <p className="break-all font-medium text-sm" dir={row.dir}>
              {row.value}
            </p>
          </div>
        ))}
      </div>
      <Separator />
      <div className="flex flex-col gap-3">
        <p className="font-medium text-sm">{t("reconciliation.items")}</p>
        {report.items.length === 0 ? (
          <p className="text-muted-foreground text-sm">{t("reconciliation.emptyItems")}</p>
        ) : (
          report.items.map((item) => (
            <div key={item.payment_id} className="flex flex-col gap-2 rounded-lg border p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate font-mono text-xs" dir="ltr">
                  {item.payment_id}
                </span>
                <Badge variant="secondary" className="font-normal">
                  {item.result}
                </Badge>
              </div>
              <p className="text-muted-foreground text-sm">
                {item.purpose} · {item.amount_minor} {item.currency}
              </p>
              <p className="text-sm">
                {t("reconciliation.findings")}: {item.findings.length}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function CreateReportDialog({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (reportId: string) => void;
}) {
  const { t } = useI18n();
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID());

  function resetForm() {
    setStart("");
    setEnd("");
    setFieldError("");
    setIdempotencyKey(crypto.randomUUID());
  }

  //--------create-report----//
  const createReport = useMutation({
    mutationFn: () =>
      adminPaymentsApi.createTlyncReconciliation(
        {
          start: new Date(start).toISOString(),
          end: new Date(end).toISOString(),
        },
        idempotencyKey,
      ),
    onSuccess: (report) => {
      notify.success(t("reconciliation.createSuccess"));
      resetForm();
      onOpenChange(false);
      onCreated(report.id);
    },
    onError: (error) => {
      notify.error(getApiErrorMessage(error));
    },
  });
  //-------end-create-report----//

  function handleSubmit() {
    if (!start || !end) {
      setFieldError(t("reconciliation.windowRequired"));
      return;
    }
    const startDate = new Date(start);
    const endDate = new Date(end);
    if (!(endDate.getTime() > startDate.getTime())) {
      setFieldError(t("reconciliation.windowOrder"));
      return;
    }
    if (endDate.getTime() - startDate.getTime() > maxWindowMs) {
      setFieldError(t("reconciliation.windowLimit"));
      return;
    }
    setFieldError("");
    createReport.mutate();
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        onOpenChange(nextOpen);
        if (!nextOpen) resetForm();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("reconciliation.createTitle")}</DialogTitle>
          <DialogDescription>{t("reconciliation.createDescription")}</DialogDescription>
        </DialogHeader>
        <FieldGroup>
          <Field data-invalid={fieldError ? true : undefined}>
            <FieldLabel htmlFor="reconciliation-start">{t("reconciliation.start")}</FieldLabel>
            <Input
              id="reconciliation-start"
              type="datetime-local"
              value={start}
              disabled={createReport.isPending}
              aria-invalid={fieldError ? true : undefined}
              onChange={(event) => setStart(event.target.value)}
            />
          </Field>
          <Field data-invalid={fieldError ? true : undefined}>
            <FieldLabel htmlFor="reconciliation-end">{t("reconciliation.end")}</FieldLabel>
            <Input
              id="reconciliation-end"
              type="datetime-local"
              value={end}
              disabled={createReport.isPending}
              aria-invalid={fieldError ? true : undefined}
              onChange={(event) => setEnd(event.target.value)}
            />
            {fieldError ? <FieldError>{fieldError}</FieldError> : null}
          </Field>
        </FieldGroup>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" disabled={createReport.isPending}>
              {t("reconciliation.cancel")}
            </Button>
          </DialogClose>
          <Button type="button" disabled={createReport.isPending} onClick={handleSubmit}>
            {createReport.isPending ? <Spinner data-icon="inline-start" /> : null}
            {t("reconciliation.submit")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
