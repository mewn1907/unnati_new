import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import { api } from "@/services/api";
import type { DriverOpportunity } from "@/types";
import { formatINR } from "@/utils/format";

function DemoBadge() {
  return (
    <span className="bg-tertiary text-on-tertiary font-label-mono text-[10px] px-1.5 py-0.5 rounded-sm">
      Demo
    </span>
  );
}

function DemoDataBadge() {
  return (
    <span className="bg-tertiary text-on-tertiary font-label-mono text-[10px] px-2 py-0.5 rounded-sm">
      Demo Data
    </span>
  );
}

interface LocationState {
  results?: DriverOpportunity[];
  hub?: string;
  capacity?: number;
  radius?: string;
}

export default function LoadResultsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const state = (location.state ?? {}) as LocationState;
  const [selectedCrop, setSelectedCrop] = useState<string | null>(null);

  // Refetch when the page is opened directly (e.g. after a refresh).
  const needsRefetch = !state.results;
  const { data: refetched, isLoading: refetching } = useQuery({
    queryKey: [
      "driverOpportunities",
      state.hub,
      state.capacity,
      state.radius,
    ],
    queryFn: () =>
      api.driverOpportunities({
        origin_name: state.hub,
        capacity_kg: Number(state.capacity),
        radius_km: state.radius ? Number(state.radius) : null,
      }),
    enabled: needsRefetch && !!state.capacity,
  });

  const results = state.results ?? refetched ?? [];
  const isLoading = needsRefetch && refetching;

  if (isLoading) {
    return (
      <div className="w-full min-h-[60vh] flex flex-col items-center justify-center gap-4 px-container-padding">
        <div className="w-12 h-12 rounded-full border-2 border-primary/20 border-t-primary animate-spin"></div>
        <span className="font-label-mono text-label-mono text-on-surface-variant uppercase">
          Loading matched loads…
        </span>
      </div>
    );
  }

  if (results.length === 0 || !state.capacity) {
    return (
      <div className="w-full min-h-[60vh] flex items-center justify-center px-container-padding">
        <div className="max-w-md bg-surface-container/60 backdrop-blur-md border border-error/40 rounded-2xl p-8 text-center flex flex-col gap-4">
          <h1 className="font-headline-md text-headline-md text-on-surface">
            No loads matched your trip
          </h1>
          <p className="font-body-md text-on-surface-variant">
            We couldn't find harvest-ready farmer loads that fit your truck near this
            location. Try widening your pickup radius or checking another hub.
          </p>
          <ul className="text-left font-body-md text-sm text-on-surface-variant list-disc pl-6">
            <li>Increase the pickup radius slider</li>
            <li>Try a nearby hub like Mundka or Bawana</li>
            <li>Check back soon — new listings appear daily</li>
          </ul>
          <button className="btn-primary" onClick={() => navigate("/find-loads")}>
            Edit Trip Details
          </button>
        </div>
      </div>
    );
  }

  const active =
    results.find((r) => r.crop === selectedCrop) ?? results[0];
  const { best_option: best, other_options: others, loads } = active;

  return (
    <div className="w-full max-w-7xl mx-auto px-container-padding py-8 flex flex-col gap-4">
      {/* Hero Recommends Panel */}
      <section className="relative w-full rounded-2xl bg-surface-container/60 backdrop-blur-xl border border-primary/20 overflow-hidden shadow-2xl p-8 md:p-12 mt-6">
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,rgba(78,222,163,0.1)_0%,transparent_70%)]"></div>
        <div className="relative z-10 flex flex-col items-center text-center">
          <div className="flex items-center gap-3 mb-6">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse shadow-[0_0_8px_rgba(78,222,163,0.8)]"></span>
            <span className="font-label-mono text-label-mono text-primary tracking-widest uppercase">
              Unnati Recommends · Haul This
            </span>
            <DemoDataBadge />
          </div>
          <div className="font-display-hero text-display-hero md:text-[80px] md:leading-[88px] font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-primary via-primary-fixed to-secondary-fixed mb-6 drop-shadow-[0_0_24px_rgba(78,222,163,0.3)] tabular-nums">
            ≈{formatINR(best.est_gross_inr)}
          </div>
          <p className="text-headline-md font-headline-md text-on-surface-variant max-w-2xl mx-auto mb-4 leading-snug">
            Carry{" "}
            <span className="text-on-surface">{active.load_count} farmer load{active.load_count === 1 ? "" : "s"}</span>{" "}
            of <span className="text-on-surface capitalize">{active.crop}</span> ·{" "}
            {Math.round(active.total_kg).toLocaleString("en-IN")} kg to{" "}
            <span className="text-on-surface">{best.mandi}</span>
          </p>
          <p className="font-body-md text-on-surface-variant max-w-xl mx-auto mb-10">
            Estimated trip gross using the same transport model farmers pay — computed
            by our deterministic engine, never guessed.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto justify-center">
            <Link
              to="/chat"
              className="bg-gradient-to-r from-secondary to-primary text-on-primary font-headline-md text-base px-8 py-4 rounded-lg shadow-[0_0_20px_rgba(78,222,163,0.3)] hover:shadow-[0_0_30px_rgba(78,222,163,0.5)] transition-all duration-300 flex items-center justify-center gap-2 group"
            >
              PLAN THIS TRIP WITH AI
              <span className="material-symbols-outlined transition-transform duration-300 group-hover:translate-x-1">
                arrow_forward
              </span>
            </Link>
            <button
              className="bg-surface-container-high/50 text-on-surface border border-primary/20 px-8 py-4 rounded-lg font-headline-md text-base hover:bg-surface-container-highest transition-colors duration-300 flex items-center justify-center gap-2"
              onClick={() =>
                document.getElementById("why-section")?.scrollIntoView({ behavior: "smooth" })
              }
            >
              <span className="material-symbols-outlined text-[20px]">analytics</span>
              See Why
            </button>
          </div>
        </div>
      </section>

      {/* Status Strip */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-surface-container/60 backdrop-blur-md rounded-xl p-6 border border-outline-variant/30 relative flex flex-col justify-between">
          <DemoBadge />
          <div className="flex items-center gap-2 mb-4">
            <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
              local_shipping
            </span>
            <span className="font-label-mono text-label-mono text-on-surface-variant uppercase">
              Truck Fill
            </span>
          </div>
          <div className="flex items-end justify-between">
            <span className="font-data-lg text-data-lg text-on-surface text-3xl">
              {active.utilization_pct}%
            </span>
            <div className="w-24 h-2 bg-surface-container-highest rounded-full overflow-hidden">
              <div
                className="h-full bg-primary rounded-full shadow-[0_0_8px_rgba(78,222,163,0.5)]"
                style={{ width: `${Math.min(active.utilization_pct, 100)}%` }}
              ></div>
            </div>
          </div>
        </div>

        <div className="bg-surface-container/60 backdrop-blur-md rounded-xl p-6 border border-outline-variant/30 relative flex flex-col justify-between">
          <DemoBadge />
          <div className="flex items-center gap-2 mb-4">
            <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
              inventory_2
            </span>
            <span className="font-label-mono text-label-mono text-on-surface-variant uppercase">
              Hauled Volume
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-data-lg text-data-lg text-on-surface text-3xl">
              {Math.round(active.total_kg).toLocaleString("en-IN")}
            </span>
            <span className="font-label-mono text-on-surface-variant">kg</span>
          </div>
          <p className="text-sm text-primary mt-1 flex items-center gap-1">
            <span className="material-symbols-outlined text-[14px]">group</span>
            from {active.load_count} farmer listing{active.load_count === 1 ? "" : "s"}
          </p>
        </div>

        <div className="bg-surface-container/60 backdrop-blur-md rounded-xl p-6 border border-outline-variant/30 relative flex flex-col justify-between">
          <DemoBadge />
          <div className="flex items-center gap-2 mb-4">
            <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
              storefront
            </span>
            <span className="font-label-mono text-label-mono text-on-surface-variant uppercase">
              Destination Mandi
            </span>
          </div>
          <div className="flex items-baseline gap-3">
            <span className="font-headline-md text-2xl uppercase tracking-wider text-primary">
              {best.mandi}
            </span>
          </div>
          <p className="text-xs text-on-surface-variant mt-2">
            {Math.round(best.distance_km)} km away · ₹{best.price_per_kg.toFixed(0)}/kg
          </p>
        </div>
      </section>

      {/* Crop bundle switcher */}
      {results.length > 1 && (
        <section className="flex flex-wrap items-center gap-3 mt-2">
          <span className="material-symbols-outlined text-primary text-[16px]">
            swap_horiz
          </span>
          <span className="font-label-mono text-[10px] text-on-surface-variant uppercase">
            Other bundles for your truck:
          </span>
          {results.map((r) => (
            <button
              key={r.crop}
              onClick={() => setSelectedCrop(r.crop)}
              className={`px-4 py-1.5 rounded-full border font-label-mono text-xs uppercase tracking-wider transition-colors ${
                r.crop === active.crop
                  ? "bg-primary/20 border-primary text-primary"
                  : "bg-surface-container-highest border-outline-variant/40 text-on-surface hover:border-primary"
              }`}
            >
              {r.crop} · ≈{formatINR(r.best_option.est_gross_inr)}
            </button>
          ))}
        </section>
      )}

      {/* Details Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-4">
        <div className="lg:col-span-2 flex flex-col gap-6">
          {/* Route Summary */}
          <div className="bg-surface-container/60 backdrop-blur-md border border-outline-variant/30 rounded-2xl overflow-hidden relative min-h-[180px] p-6">
            <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_80%_0%,rgba(78,222,163,0.08)_0%,transparent_60%)]"></div>
            <div className="relative z-10 flex justify-between items-start">
              <div>
                <div className="font-label-mono text-[10px] text-on-surface-variant uppercase mb-1">
                  Optimal Route Generated
                </div>
                <div className="font-data-lg text-primary">
                  {Math.round(best.distance_km)} km to {best.mandi}
                </div>
                <div className="mt-4 flex items-center gap-3 font-body-md text-sm text-on-surface-variant">
                  <span className="material-symbols-outlined text-primary">group</span>
                  Pickups
                  <div className="flex-1 border-t border-dashed border-primary/40 min-w-[60px] relative">
                    <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-primary rounded-full animate-ping"></span>
                  </div>
                  <span className="material-symbols-outlined text-primary">
                    local_shipping
                  </span>
                  <div className="flex-1 border-t border-dashed border-outline/30 min-w-[60px]"></div>
                  <span className="material-symbols-outlined text-primary">storefront</span>
                  {best.mandi}
                </div>
              </div>
              <DemoBadge />
            </div>
          </div>

          {/* Ranked Mandis */}
          <div className="bg-surface-container/60 backdrop-blur-md rounded-2xl border border-outline-variant/30 p-6">
            <h3 className="font-headline-md text-xl mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">storefront</span>
              Destination Analysis
            </h3>
            <div className="flex flex-col gap-3">
              {[best, ...others].map((m, i) =>
                i === 0 ? (
                  <div
                    key={m.mandi}
                    className="bg-primary/10 border border-primary/30 rounded-lg p-4 flex items-center justify-between relative overflow-hidden group"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <div className="flex items-center gap-4 relative z-10">
                      <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
                        1
                      </div>
                      <div>
                        <div className="font-bold text-on-surface flex items-center gap-2">
                          {m.mandi}
                          <span className="text-[10px] bg-primary text-on-primary px-1.5 py-0.5 rounded-sm uppercase tracking-wider font-label-mono">
                            Best Paying
                          </span>
                        </div>
                        <div className="text-sm text-on-surface-variant">
                          Distance: {Math.round(m.distance_km)}km
                        </div>
                      </div>
                    </div>
                    <div className="text-right relative z-10 flex flex-col items-end">
                      <div className="font-data-lg text-primary text-xl">
                        ₹{m.price_per_kg.toFixed(0)}/kg
                      </div>
                      <DemoBadge />
                    </div>
                  </div>
                ) : (
                  <div
                    key={m.mandi}
                    className="bg-surface-container-low border border-outline-variant/10 rounded-lg p-4 flex items-center justify-between opacity-70 hover:opacity-100 transition-opacity"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center text-on-surface-variant font-bold">
                        {i + 1}
                      </div>
                      <div>
                        <div className="font-bold text-on-surface">{m.mandi}</div>
                        <div className="text-sm text-on-surface-variant">
                          Distance: {Math.round(m.distance_km)}km
                        </div>
                      </div>
                    </div>
                    <div className="text-right flex flex-col items-end">
                      <div className="font-data-lg text-on-surface-variant text-xl">
                        ₹{m.price_per_kg.toFixed(0)}/kg
                      </div>
                    </div>
                  </div>
                ),
              )}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="flex flex-col gap-6" id="why-section">
          {/* Deterministic facts — engines compute, numbers are never invented */}
          <div className="bg-surface-container/60 backdrop-blur-md rounded-2xl border border-outline-variant/30 p-6 relative">
            <div className="absolute top-4 right-4"><DemoBadge /></div>
            <h3 className="font-headline-md text-lg mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-secondary">verified</span>
              Why this bundle?
            </h3>
            <ul className="space-y-4">
              <li className="flex gap-3 items-start">
                <span className="material-symbols-outlined text-primary text-[18px] mt-0.5">
                  check_circle
                </span>
                <div className="text-xs text-on-surface-variant mt-0.5">
                  {best.mandi} offers the highest estimated gross among every mandi
                  scanned for this load ({formatINR(best.est_gross_inr)}).
                </div>
              </li>
              <li className="flex gap-3 items-start">
                <span className="material-symbols-outlined text-primary text-[18px] mt-0.5">
                  check_circle
                </span>
                <div className="text-xs text-on-surface-variant mt-0.5">
                  All {active.load_count} pickups fit within your truck's capacity —{" "}
                  {active.utilization_pct}% utilisation on this run.
                </div>
              </li>
              <li className="flex gap-3 items-start">
                <span className="material-symbols-outlined text-primary text-[18px] mt-0.5">
                  check_circle
                </span>
                <div className="text-xs text-on-surface-variant mt-0.5">
                  Every pickup is within your selected radius, so you collect all loads
                  before a single empty kilometre.
                </div>
              </li>
              <li className="flex gap-3 items-start">
                <span className="material-symbols-outlined text-primary text-[18px] mt-0.5">
                  check_circle
                </span>
                <div className="text-xs text-on-surface-variant mt-0.5">
                  Earnings use the same transport-cost model farmers pay — prices are
                  seeded demo values.
                </div>
              </li>
            </ul>
          </div>

          {/* Farmers on this route */}
          <div className="bg-surface-container/60 backdrop-blur-md rounded-2xl border border-outline-variant/30 p-6 relative flex-grow">
            <div className="absolute top-4 right-4"><DemoBadge /></div>
            <h3 className="font-headline-md text-lg mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-on-surface-variant">
                diversity_3
              </span>
              Farmers On This Route
            </h3>
            <div className="space-y-4">
              {loads.map((load) => {
                const share = active.total_kg
                  ? Math.round((load.quantity_kg / active.total_kg) * 100)
                  : 0;
                return (
                  <div key={load.listing_id} className="flex items-center justify-between p-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center border border-outline-variant">
                        <span className="text-xs font-bold text-on-surface-variant">
                          {load.farmer_name
                            .split(" ")
                            .map((p) => p[0])
                            .slice(0, 2)
                            .join("")}
                        </span>
                      </div>
                      <div>
                        <div className="text-sm text-on-surface capitalize">
                          {load.farmer_name}
                        </div>
                        <div className="text-xs text-on-surface-variant">
                          {load.village} Village ·{" "}
                          {Math.round(load.quantity_kg).toLocaleString("en-IN")}kg ·{" "}
                          {load.distance_km}km away
                        </div>
                      </div>
                    </div>
                    <div className="font-data-lg text-sm text-on-surface-variant">
                      {share}%
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
