"use client";

import {
  ArrowUpRight,
  Ban,
  Box,
  CalendarPlus,
  Clock,
  CreditCard,
  Search,
  ShieldAlert,
  Undo2,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import type { StaffRole } from "@/data/staff";
import {
  DottedColumns,
  HatchBars,
  OccupancyBar,
  RadialGauge,
} from "@/features/admin/charts";
import type { DashboardSnapshot } from "@/features/admin/dashboard-data";
import {
  ActionMenu,
  AdminCard,
  ArrowLink,
  PillTabs,
  SectionTitle,
  StatusChip,
} from "@/features/admin/primitives";
import { HeroStat, StatCard } from "@/features/admin/stat-cards";
import { AdminTopbar } from "@/features/admin/topbar";
import { formatBdt } from "@/lib/format";

const iconFor = {
  online: {
    Icon: CreditCard,
    bg: "bg-status-reserved-bg text-status-reserved",
  },
  "walk-in": { Icon: Wallet, bg: "bg-status-paid-bg text-status-paid" },
  hold: { Icon: Clock, bg: "bg-status-pending-bg text-status-pending" },
  cancel: { Icon: Undo2, bg: "bg-status-cancelled-bg text-status-cancelled" },
  block: { Icon: Ban, bg: "bg-status-pending-bg text-status-pending" },
} as const;

const chartViews = ["By sport (today)", "Next 7 days", "Next 14 days"] as const;
type ChartView = (typeof chartViews)[number];

export function DashboardView({
  data,
  staffName,
  role,
}: {
  data: DashboardSnapshot;
  staffName: string;
  role: StaffRole;
}) {
  const [tab, setTab] = useState("Summary");
  const [chartView, setChartView] = useState<ChartView>("Next 7 days");
  const isAdmin = role === "admin";
  const show = (...tabs: string[]) => tab === "Summary" || tabs.includes(tab);

  const columns =
    chartView === "By sport (today)"
      ? data.bySportColumns
      : chartView === "Next 7 days"
        ? data.daily7Columns
        : data.daily14Columns;

  const columnRows = () => [
    ["Label", "Collected / Scheduled (BDT)", "Projected (BDT)"],
    ...columns.map((c) => [c.label, c.collected, c.target]),
  ];

  const occupancyRows = () => [
    ["Sport", "Filled slots today", "Total slots today"],
    ...data.sportOccupancy.map((s) => [s.name, s.filled, s.total]),
  ];

  return (
    <div className="rise">
      <AdminTopbar
        title="Dashboard"
        subtitle={data.todaySubtitle}
        staffName={staffName}
        role={role}
        exportName="abg-sports-city-dashboard"
        exportRows={() => [
          ["Metric", "Value"],
          ["Net revenue (BDT)", data.netRevenue],
          ["Active bookings", data.activeBookings],
          ["Cancelled bookings", data.cancelledBookings],
          ["Today occupancy (%)", data.occupancyPct],
          ["Open courts", `${data.openCourts} / ${data.totalCourts}`],
          [],
          ...occupancyRows(),
        ]}
      />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <PillTabs
          id="admin-dash"
          tabs={["Summary", "Bookings", "Revenue", "Courts"]}
          active={tab}
          onChange={setTab}
        />
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/venue"
            className="flex items-center gap-2 rounded-full bg-admin-surface px-5 py-2.5 text-sm font-medium text-admin-ink shadow-admin-card transition hover:bg-admin-surface-2"
          >
            <Box size={16} aria-hidden="true" />
            3D live view
          </Link>
          <Link
            href="/admin/schedule"
            className="flex items-center gap-2 rounded-full bg-admin-nav-active px-5 py-2.5 text-sm font-medium text-admin-nav-active-ink transition hover:scale-[1.02]"
          >
            <CalendarPlus size={16} aria-hidden="true" />
            Walk-in &amp; schedule
          </Link>
          <Link
            href="/admin/lookup"
            className="flex items-center gap-2 rounded-full bg-admin-surface px-5 py-2.5 text-sm font-medium text-admin-ink shadow-admin-card transition hover:bg-admin-surface-2"
          >
            <Search size={16} aria-hidden="true" />
            Find a booking
          </Link>
        </div>
      </div>

      <div className="grid gap-[var(--admin-gap)] md:grid-cols-2 xl:grid-cols-12">
        {show("Revenue") && (
          <div className="xl:col-span-3">
            <HeroStat
              label="Net revenue (live)"
              value={data.netRevenue}
              prefix="BDT "
              delta={`${data.activeBookings} active`}
              note={
                data.refunded > 0
                  ? `${formatBdt(data.refunded)} refunded`
                  : "Demo money · day of play"
              }
              sparkline={data.sparkline}
              href={isAdmin ? "/admin/reports" : undefined}
            />
          </div>
        )}

        {show("Courts") && (
          <div className="xl:col-span-3">
            <StatCard
              label="Today's occupancy"
              value={data.occupancyPct}
              suffix="%"
              delta={`${data.filledToday} / ${data.totalSlotsToday} slots`}
              note={
                data.liveFilledToday > 0
                  ? `${data.liveFilledToday} live · sample mix`
                  : "Includes sample occupancy"
              }
              tint="var(--admin-accent-2)"
              href="/admin/schedule"
            />
          </div>
        )}

        {show("Bookings", "Revenue") && (
          <div className="xl:col-span-3">
            <StatCard
              label="Bookings in store"
              value={data.activeBookings}
              delta={`${data.walkInCount} walk-in`}
              good
              note={`${data.onlineCount} online · ${data.cancelledBookings} cancelled`}
              tint="var(--admin-accent-3)"
              href="/admin/lookup"
            />
          </div>
        )}

        {show("Courts") && (
          <div className="xl:col-span-3">
            <AdminCard className="flex h-full min-h-[230px] flex-col justify-between">
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-xl font-light tracking-tight">
                  Courts &amp; blocks
                </h2>
                {isAdmin && (
                  <ArrowLink href="/admin/closures" label="Open closures" />
                )}
              </div>
              <div>
                <div className="tnum text-[46px] leading-none font-light">
                  {data.openCourts}
                  <span className="text-2xl text-admin-muted">
                    /{data.totalCourts}
                  </span>
                </div>
                <p className="mt-3 text-sm text-admin-muted">
                  {data.closedCourts} closed · {data.activeBlocksCount} active
                  blocks
                </p>
                {isAdmin && (
                  <Link
                    href="/admin/closures"
                    className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium whitespace-nowrap text-admin-brand hover:underline"
                  >
                    Manage closures
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </Link>
                )}
              </div>
            </AdminCard>
          </div>
        )}

        {show("Revenue") && (
          <div
            className={`md:col-span-2 ${tab === "Summary" ? "xl:col-span-8" : "xl:col-span-12"}`}
          >
            <AdminCard className="flex h-full flex-col justify-between">
              <div>
                <SectionTitle
                  action={
                    <div className="flex gap-2">
                      <ActionMenu
                        label="Choose view"
                        text={chartView}
                        items={chartViews.map((v) => ({
                          label: v,
                          active: v === chartView,
                          onClick: () => setChartView(v),
                        }))}
                      />
                      <ActionMenu
                        items={[
                          {
                            label: "Download CSV",
                            onClick: () =>
                              import("@/features/admin/export").then((m) =>
                                m.downloadCsv("venue-demand", columnRows()),
                              ),
                          },
                          ...(isAdmin
                            ? [
                                {
                                  label: "Open reports",
                                  href: "/admin/reports",
                                },
                              ]
                            : []),
                        ]}
                      />
                    </div>
                  }
                >
                  Demand &amp; revenue summary
                </SectionTitle>
                <div className="mb-3 flex flex-wrap gap-5 text-xs text-admin-muted">
                  <span className="flex items-center gap-1.5">
                    <i className="size-2.5 rounded-full bg-admin-brand" />
                    {data.paidRevenue > 0
                      ? "Collected / scheduled"
                      : "Scheduled value (sample + live)"}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <i className="size-2.5 rounded-full bg-admin-accent-2" />
                    Projected
                  </span>
                </div>
              </div>
              <DottedColumns key={chartView} data={columns} />
            </AdminCard>
          </div>
        )}

        {show("Courts") && (
          <div className="md:col-span-2 xl:col-span-4">
            <AdminCard className="flex h-full flex-col justify-between">
              <div>
                <SectionTitle
                  action={
                    <ArrowLink href="/admin/schedule" label="Open schedule" />
                  }
                >
                  Slots today
                </SectionTitle>
                <div className="mb-3 flex items-center gap-2 text-xs text-admin-muted">
                  <span className="live-dot size-2 rounded-full bg-success" />
                  Live · Asia/Dhaka schedule
                </div>
              </div>
              <RadialGauge
                value={data.filledToday}
                total={data.totalSlotsToday}
                label={`of ${data.totalSlotsToday} slots filled`}
                compact
              />
              <div className="mt-4 grid grid-cols-1 gap-x-5 gap-y-3 sm:grid-cols-2">
                {data.sportOccupancy.map((sport) => (
                  <OccupancyBar
                    key={sport.id}
                    name={sport.name}
                    filled={sport.filled}
                    total={sport.total}
                    accent={sport.accent}
                    compact
                  />
                ))}
              </div>
            </AdminCard>
          </div>
        )}

        {show("Bookings") && (
          <div
            className={`md:col-span-1 ${tab === "Bookings" ? "xl:col-span-8" : "xl:col-span-5"}`}
          >
            <AdminCard className="h-full">
              <SectionTitle
                action={
                  <ArrowLink href="/admin/lookup" label="Open booking lookup" />
                }
              >
                Recent activity
              </SectionTitle>
              {data.recentActivity.length === 0 ? (
                <div className="rounded-2xl bg-admin-surface-2/70 p-6 text-center">
                  <p className="text-sm font-medium">
                    No live bookings or holds recorded yet.
                  </p>
                  <p className="mt-1 text-xs text-admin-muted">
                    New walk-in cash sales and online bookings appear here as
                    they are made.
                  </p>
                  <Link
                    href="/admin/schedule"
                    className="mt-4 inline-flex items-center gap-2 rounded-full bg-admin-nav-active px-4 py-2 text-xs font-medium text-admin-nav-active-ink"
                  >
                    Open schedule
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </Link>
                </div>
              ) : (
                <ul className="space-y-1">
                  {data.recentActivity.map((item) => {
                    const { Icon, bg } = iconFor[item.kind];
                    return (
                      <li
                        key={item.id}
                        className="flex items-center gap-3.5 rounded-2xl p-2.5 transition hover:bg-admin-surface-2"
                      >
                        <span
                          className={`grid size-11 shrink-0 place-items-center rounded-full ${bg}`}
                        >
                          <Icon
                            size={18}
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-[15px] font-medium">
                            {item.who}
                          </div>
                          <div className="truncate text-xs text-admin-muted">
                            {item.what} · {item.meta}
                          </div>
                        </div>
                        <div className="text-right">
                          {item.amount && (
                            <div className="tnum text-[15px] font-medium">
                              {item.amount}
                            </div>
                          )}
                          <div className="text-xs text-admin-muted">
                            {item.time}
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </AdminCard>
          </div>
        )}

        {show("Courts", "Bookings") && (
          <div className="md:col-span-1 xl:col-span-4">
            <AdminCard className="h-full">
              <SectionTitle
                action={
                  <ArrowLink href="/admin/schedule" label="Open schedule" />
                }
              >
                Peak hours today
              </SectionTitle>
              <p className="mb-8 text-sm text-admin-muted">
                Scheduled slots by hour across all courts (8 AM – 10 PM)
              </p>
              <HatchBars
                data={data.peakHours}
                labels={data.peakLabels}
                highlight={data.busiestIndex}
              />
              <p className="mt-10 rounded-2xl bg-admin-surface-2 px-4 py-3 text-sm">
                Busiest hour today: <strong>{data.busiestHourLabel}</strong>.
                Peak court rates apply from 5:00 PM.
              </p>
            </AdminCard>
          </div>
        )}

        {show("Bookings", "Courts") && (
          <div
            className={`md:col-span-2 ${tab === "Bookings" ? "xl:col-span-4" : "xl:col-span-3"}`}
          >
            <AdminCard className="flex h-full flex-col justify-between">
              <div>
                <SectionTitle
                  action={
                    isAdmin ? (
                      <ArrowLink
                        href="/admin/prices"
                        label="Open prices and holidays"
                      />
                    ) : undefined
                  }
                >
                  Closures &amp; rates
                </SectionTitle>

                {data.upcomingBlocks.length > 0 ? (
                  <ul className="mb-4 space-y-2">
                    {data.upcomingBlocks.slice(0, 3).map((block) => (
                      <li
                        key={block.id}
                        className="flex items-start justify-between gap-2 rounded-2xl bg-admin-surface-2/80 p-3 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="truncate font-semibold">
                            {block.label}
                          </div>
                          <div className="text-admin-muted">{block.when}</div>
                        </div>
                        <StatusChip tone="pending">Blocked</StatusChip>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mb-4 flex items-center gap-2 rounded-2xl bg-admin-surface-2/70 px-3 py-2.5 text-xs text-admin-muted">
                    <ShieldAlert size={15} aria-hidden="true" />
                    No upcoming court blocks.
                  </p>
                )}

                <dl className="space-y-2 border-t border-admin-line/70 pt-3 text-xs">
                  {data.rates.slice(0, 4).map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center justify-between gap-2"
                    >
                      <dt className="text-admin-muted">{item.label}</dt>
                      <dd className="tnum font-semibold">
                        {formatBdt(item.price)}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <Link
                href={isAdmin ? "/admin/prices" : "/admin/schedule"}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-admin-surface-2 py-2.5 text-sm font-medium text-admin-ink hover:bg-admin-line/60"
              >
                {isAdmin ? "Edit prices & holidays" : "Open day schedule"}
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            </AdminCard>
          </div>
        )}
      </div>
    </div>
  );
}
