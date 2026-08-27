import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import { api } from "@/services/api";
import { formatKg } from "@/utils/format";

const HUB_COLORS = ["#4edea3", "#ffb95f", "#62dcad", "#7aa2ff", "#ff8fa3", "#c792ea"];

/** Demo driver-contact numbers derived from farmer id — seeded prototype data. */
function demoPhone(farmerId: number): string {
  let h = 0;
  for (const ch of String(farmerId * 7919)) h = (h * 31 + ch.charCodeAt(0)) % 100000;
  return `+9198200${String(h).padStart(5, "0")}`;
}

export default function DriverNetworkPage() {
  const { data: dashboard } = useQuery({
    queryKey: ["driverDashboard"],
    queryFn: api.driverDashboard,
    staleTime: 30_000,
  });
  const { data: prices } = useQuery({ queryKey: ["prices"], queryFn: api.prices });
  const { data: farmers } = useQuery({
    queryKey: ["farmers"],
    queryFn: api.farmers,
    staleTime: 60_000,
  });

  const [payoutCrop, setPayoutCrop] = useState<string | null>(null);
  const [showAllLoads, setShowAllLoads] = useState(false);
  const [contactFarmerId, setContactFarmerId] = useState<number | null>(null);

  const demandRows = useMemo(() => {
    const rows = [...(dashboard?.demand_by_crop ?? [])];
    const max = Math.max(...rows.map((r) => r.quantity_kg), 1);
    return rows.map((r) => ({ ...r, pct: Math.round((r.quantity_kg / max) * 100) }));
  }, [dashboard]);

  const cropsWithPayouts = useMemo(() => {
    const set = new Set((prices ?? []).map((p) => p.crop));
    return [...set];
  }, [prices]);

  const activeCrop = payoutCrop ?? cropsWithPayouts[0] ?? "";

  // What each destination mandi pays for the selected crop right now.
  const payoutBars = useMemo(() => {
    const rows = (prices ?? []).filter((p) => p.crop === activeCrop);
    if (rows.length === 0) return [];
    const max = Math.max(...rows.map((r) => r.price_per_kg), 1);
    return rows
      .map((r) => ({
        label: r.mandi,
        price_per_kg: r.price_per_kg,
        heightPct: Math.round((r.price_per_kg / max) * 100),
        isMax: r.price_per_kg === max,
      }))
      .sort((a, b) => b.price_per_kg - a.price_per_kg);
  }, [prices, activeCrop]);

  const loadRows = useMemo(
    () =>
      (farmers ?? []).flatMap((f) =>
        f.listings
          .filter((l) => l.status === "AVAILABLE")
          .map((l) => ({ farmer: f, listing: l })),
      ),
    [farmers],
  );
  const visibleLoadRows = showAllLoads ? loadRows : loadRows.slice(0, 6);

  const contactFarmer = (farmers ?? []).find((f) => f.id === contactFarmerId) ?? null;

  const priceSourceLabel = prices?.[0]?.label ?? "Demo price · seeded prototype data";

  return (
    <div className="w-full max-w-7xl mx-auto px-container-padding flex flex-col gap-8 pb-16">
      {/* Header */}
      <section className="flex flex-col space-y-4 pt-8">
        <div className="flex items-center gap-4">
          <div className="w-3 h-3 rounded-full bg-primary shadow-[0_0_12px_rgba(78,222,163,0.8)] animate-pulse"></div>
          <h1 className="text-headline-lg font-headline-lg text-primary tracking-tight uppercase">
            Delhi NCR · freight radar
          </h1>
        </div>
        <p className="text-body-md font-body-md text-on-surface-variant max-w-2xl">
          Where produce is piling up, which destinations pay the most, and every load
          waiting for pickup. Prices shown here are{" "}
          <span className="font-label-mono text-label-mono text-tertiary uppercase">
            demo data
          </span>
          .
        </p>
      </section>

      {/* Stat Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-card-gap">
        <div className="relative bg-surface-container/60 backdrop-blur-xl rounded-xl p-6 overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          <div className="absolute top-0 right-0 w-24 h-24 bg-primary/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
          <div className="flex justify-between items-start mb-6">
            <span className="text-on-surface-variant font-label-mono text-label-mono uppercase">
              Ready To Haul
            </span>
            <span className="material-symbols-outlined text-primary">inventory_2</span>
          </div>
          <div className="text-display-hero font-display-hero text-primary">
            {dashboard ? formatKg(dashboard.total_ready_kg) : "—"}
          </div>
          <div className="flex items-center gap-2 mt-4 text-secondary text-sm">
            <span className="material-symbols-outlined text-[16px]">radar</span>
            <span className="font-label-mono text-label-mono">Live network · demo</span>
          </div>
        </div>

        <div className="relative bg-surface-container/60 backdrop-blur-xl rounded-xl p-6 overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-tertiary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          <div className="absolute top-0 right-0 w-24 h-24 bg-tertiary/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
          <div className="flex justify-between items-start mb-6">
            <span className="text-on-surface-variant font-label-mono text-label-mono uppercase">
              Open Listings
            </span>
            <span className="material-symbols-outlined text-tertiary">pending_actions</span>
          </div>
          <div className="text-display-hero font-display-hero text-tertiary">
            {dashboard?.available_listings ?? "—"}
          </div>
          <div className="flex items-center gap-2 mt-4 text-tertiary text-sm">
            <span className="material-symbols-outlined text-[16px]">group</span>
            <span className="font-label-mono text-label-mono">Farmers waiting</span>
          </div>
        </div>

        <div className="relative bg-surface-container/60 backdrop-blur-xl rounded-xl p-6 overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-error/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          <div className="absolute top-0 right-0 w-24 h-24 bg-error/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
          <div className="flex justify-between items-start mb-6">
            <span className="text-on-surface-variant font-label-mono text-label-mono uppercase">
              Trucks On Net
            </span>
            <span className="material-symbols-outlined text-error">local_shipping</span>
          </div>
          <div className="text-display-hero font-display-hero text-error">
            {dashboard?.active_trucks ?? "—"}
          </div>
          <div className="flex items-center gap-2 mt-4 text-error text-sm">
            <span className="material-symbols-outlined text-[16px]">route</span>
            <span className="font-label-mono text-label-mono">Your competition</span>
          </div>
        </div>

        <div className="relative bg-surface-container/60 backdrop-blur-xl rounded-xl p-6 overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-secondary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          <div className="absolute top-0 right-0 w-24 h-24 bg-secondary/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
          <div className="flex justify-between items-start mb-6">
            <span className="text-on-surface-variant font-label-mono text-label-mono uppercase">
              Return Trips
            </span>
            <span className="material-symbols-outlined text-secondary">eco</span>
          </div>
          <div className="text-display-hero font-display-hero text-secondary">
            {dashboard?.return_trips ?? "—"}
          </div>
          <div className="flex items-center gap-2 mt-4 text-secondary text-sm">
            <span className="material-symbols-outlined text-[16px]">currency_rupee</span>
            <span className="font-label-mono text-label-mono">Cheapest runs</span>
          </div>
        </div>
      </section>

      {/* Cargo heat ranking + payout board (stacked) */}
      <section className="flex flex-col gap-card-gap">
        {/* Cargo heat ranking */}
        <div className="bg-surface-container/80 backdrop-blur-md rounded-xl p-8 relative">
          <div className="absolute right-4 top-4">
            <span className="bg-tertiary/20 text-tertiary px-3 py-1 rounded font-label-mono text-label-mono shadow-[0_0_8px_rgba(255,185,95,0.3)]">
              DEMO DATA
            </span>
          </div>
          <h2 className="text-headline-md font-headline-md text-on-surface mb-2">
            Cargo Heat Ranking
          </h2>
          <p className="text-label-mono font-label-mono text-on-surface-variant uppercase mb-8">
            Where volume is piling up right now
          </p>
          <div className="flex flex-col gap-5">
            {demandRows.length === 0 && (
              <div className="font-label-mono text-label-mono text-on-surface-variant animate-pulse py-10 text-center">
                LOADING DEMAND FEED…
              </div>
            )}
            {demandRows.map((row, i) => (
              <div key={row.crop} className="flex items-center gap-4">
                <span className="font-data-lg text-data-lg w-6 text-right" style={{ color: HUB_COLORS[i % HUB_COLORS.length] }}>
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-baseline mb-1.5">
                    <span className="font-body-md capitalize text-on-surface">{row.crop}</span>
                    <span className="font-label-mono text-[10px] text-on-surface-variant uppercase whitespace-nowrap ml-2">
                      {formatKg(row.quantity_kg)} · {row.listings} loads
                    </span>
                  </div>
                  <div className="h-2 bg-surface-container-highest rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${Math.max(row.pct, 4)}%`,
                        background:
                          i === 0
                            ? "linear-gradient(90deg,#6ffbbe,#4edea3)"
                            : HUB_COLORS[i % HUB_COLORS.length] + "99",
                        boxShadow: i === 0 ? "0 0 10px rgba(78,222,163,0.5)" : undefined,
                      }}
                    ></div>
                  </div>
                </div>
                <Link
                  to="/find-loads"
                  title={`Scan loads near you for ${row.crop}`}
                  className="shrink-0 material-symbols-outlined text-outline hover:text-primary transition-colors text-[20px]"
                >
                  arrow_forward
                </Link>
              </div>
            ))}
          </div>
        </div>

        {/* Destination payout board */}
        <div className="bg-surface-container/80 backdrop-blur-md rounded-xl p-8 relative flex flex-col">
          <div className="absolute right-4 top-4 flex items-center gap-2">
            <span className="bg-tertiary/20 text-tertiary px-3 py-1 rounded font-label-mono text-label-mono shadow-[0_0_8px_rgba(255,185,95,0.3)]">
              DEMO DATA
            </span>
          </div>
          <div className="mb-8">
            <h2 className="text-headline-md font-headline-md text-on-surface mb-2 capitalize">
              {activeCrop || "…"} Payout Board
            </h2>
            <p className="text-label-mono font-label-mono text-on-surface-variant uppercase">
              What each mandi pays per kg today
            </p>
            {cropsWithPayouts.length > 1 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {cropsWithPayouts.map((c) => (
                  <button
                    key={c}
                    onClick={() => setPayoutCrop(c)}
                    className={`px-3 py-1 rounded-full border font-label-mono text-[10px] uppercase tracking-wider transition-colors ${
                      c === activeCrop
                        ? "bg-primary/20 border-primary text-primary"
                        : "border-outline-variant/40 text-on-surface-variant hover:border-primary/50"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="relative flex-1 min-h-[220px] flex items-end justify-around gap-4 px-4 pb-12">
            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none pb-12">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="w-full h-px bg-outline/10"></div>
              ))}
            </div>
            {payoutBars.map((bar) => (
              <div
                key={bar.label}
                className="relative h-full flex flex-col items-center justify-end group w-full max-w-[80px]"
                title={`${bar.label}: ₹${bar.price_per_kg.toFixed(0)}/kg · ${priceSourceLabel}`}
              >
                <div
                  className={`absolute -top-8 font-data-lg text-data-lg opacity-0 group-hover:opacity-100 transition-opacity ${
                    bar.isMax ? "text-primary" : "text-on-surface-variant"
                  }`}
                >
                  ₹{bar.price_per_kg.toFixed(0)}
                </div>
                <div
                  className={`w-full rounded-t-md transition-colors ${
                    bar.isMax
                      ? "bg-primary shadow-[0_0_15px_rgba(78,222,163,0.4)] hover:bg-primary-fixed"
                      : "bg-primary/50 hover:bg-primary"
                  }`}
                  style={{ height: `${Math.max(bar.heightPct, 6)}%` }}
                ></div>
                <div className="absolute -bottom-9 font-label-mono text-label-mono text-on-surface-variant truncate w-full text-center uppercase">
                  {bar.label}
                </div>
              </div>
            ))}
            {payoutBars.length === 0 && (
              <div className="w-full text-center font-label-mono text-label-mono text-on-surface-variant pb-16 animate-pulse">
                LOADING PAYOUT FEED…
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Loads waiting for pickup */}
      <section className="bg-surface-container/60 backdrop-blur-xl rounded-xl p-8 relative">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h3 className="text-headline-md font-headline-md text-on-surface">
              Farmers Waiting For Pickup
            </h3>
            <p className="text-label-mono font-label-mono text-on-surface-variant uppercase mt-1">
              Live Feed · Location & Contact — Demo Network
            </p>
          </div>
          <button
            className="bg-primary hover:bg-primary-fixed text-on-primary font-label-mono text-label-mono px-6 py-2 rounded uppercase tracking-wider transition-colors shadow-[0_0_10px_rgba(78,222,163,0.3)] disabled:opacity-50"
            disabled={loadRows.length <= 6}
            onClick={() => setShowAllLoads((v) => !v)}
          >
            {showAllLoads ? "Show Less" : "View All"}
          </button>
        </div>
        <div className="w-full overflow-x-auto" id="load-table">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline/10 text-on-surface-variant font-label-mono text-label-mono uppercase">
                <th className="py-4 px-2 font-medium">Listing</th>
                <th className="py-4 px-2 font-medium">Farmer</th>
                <th className="py-4 px-2 font-medium">Crop</th>
                <th className="py-4 px-2 font-medium">Weight</th>
                <th className="py-4 px-2 font-medium">Pickup Village</th>
                <th className="py-4 px-2 font-medium text-right">Status</th>
                <th className="py-4 px-2 font-medium text-right">Contact</th>
              </tr>
            </thead>
            <tbody className="font-data-lg text-data-lg text-on-surface">
              {visibleLoadRows.map(({ farmer: f, listing: l }) => (
                <tr
                  key={l.id}
                  className="border-b border-outline/5 hover:bg-surface/50 transition-colors cursor-pointer"
                >
                  <td className="py-5 px-2 text-primary">#LST-{String(f.id * 1000 + l.id)}</td>
                  <td className="py-5 px-2 font-body-md text-body-md">{f.name}</td>
                  <td className="py-5 px-2 capitalize">{l.crop}</td>
                  <td className="py-5 px-2">
                    {l.quantity_kg.toLocaleString("en-IN")} kg
                  </td>
                  <td className="py-5 px-2 font-body-md text-body-md text-on-surface-variant">
                    {f.village}, {f.state}
                  </td>
                  <td className="py-5 px-2 text-right">
                    <div className="inline-flex items-center gap-2 bg-primary/10 px-3 py-1 rounded-full">
                      <div className="w-2 h-2 rounded-full bg-primary animate-pulse"></div>
                      <span className="font-label-mono text-label-mono text-primary uppercase">
                        awaiting pickup
                      </span>
                    </div>
                  </td>
                  <td className="py-5 px-2 text-right">
                    <button
                      className="inline-flex items-center gap-1.5 rounded-lg border border-primary/25 bg-primary/[0.06] px-3 py-1.5 font-label-mono text-[10px] font-semibold uppercase tracking-widest text-primary transition-colors hover:border-primary/50 hover:bg-primary/[0.12]"
                      onClick={() => setContactFarmerId(f.id)}
                    >
                      <span className="material-symbols-outlined text-[14px]">call</span>
                      Contact
                    </button>
                  </td>
                </tr>
              ))}
              {loadRows.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center font-label-mono text-label-mono text-on-surface-variant animate-pulse">
                    LOADING NETWORK…
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Contact farmer modal (demo) */}
      {contactFarmer && (
        <>
          <div
            className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm"
            onClick={() => setContactFarmerId(null)}
          />
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 pointer-events-none">
            <div className="pointer-events-auto w-full max-w-sm bg-surface-container rounded-2xl ring-1 ring-primary/20 shadow-2xl shadow-black/60 p-6 flex flex-col gap-4">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="text-headline-md font-headline-md text-on-surface">
                    {contactFarmer.name}
                  </h4>
                  <p className="text-label-mono font-label-mono text-on-surface-variant uppercase mt-1">
                    {contactFarmer.village.toUpperCase()}, {contactFarmer.district.toUpperCase()},{" "}
                    {contactFarmer.state.toUpperCase()}
                  </p>
                </div>
                <button
                  onClick={() => setContactFarmerId(null)}
                  className="text-on-surface-variant hover:text-primary transition-colors"
                  aria-label="Close"
                >
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>
              <div className="rounded-lg bg-surface-container-high/60 p-3 font-label-mono text-[10px] uppercase tracking-wider text-on-surface-variant">
                Demo farmer contact · seeded prototype data
              </div>
              <a
                href={`tel:${demoPhone(contactFarmer.id)}`}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 font-label-mono text-label-mono font-semibold uppercase tracking-widest text-on-primary transition-colors hover:bg-primary-fixed"
              >
                <span className="material-symbols-outlined text-[16px]">call</span>
                Call Farmer · {demoPhone(contactFarmer.id)}
              </a>
              <a
                href={`https://wa.me/${demoPhone(contactFarmer.id).replace("+", "")}`}
                target="_blank"
                rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-secondary/40 bg-secondary/[0.08] px-4 py-3 font-label-mono text-label-mono font-semibold uppercase tracking-widest text-secondary transition-colors hover:bg-secondary/[0.15]"
              >
                <span className="material-symbols-outlined text-[16px]">chat</span>
                WhatsApp
              </a>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
