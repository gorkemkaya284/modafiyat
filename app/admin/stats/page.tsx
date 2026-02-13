"use client";

import { useState, useEffect } from "react";

interface TopOffer {
  offerId: string;
  productName: string;
  store: string;
  price: number;
  clicks: number;
}

interface TopProduct {
  productId: string;
  productName: string;
  slug: string;
  clicks: number;
}

interface StoreClicks {
  store: string;
  clicks: number;
}

interface CategoryClicks {
  category: string;
  clicks: number;
}

interface Stats {
  totalClicks: number;
  totalClicksLast7Days: number;
  topOffers: TopOffer[];
  topProductsLast7Days: TopProduct[];
  clicksPerStore: StoreClicks[];
  clicksPerCategory: CategoryClicks[];
}

export default function AdminStatsPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/stats")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load stats");
        return res.json();
      })
      .then(setStats)
      .catch((e) => setError(e.message ?? "Error"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="py-12 text-center text-slate-500">
        Loading stats...
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-red-800">
        <p className="font-medium">Could not load stats</p>
        <p className="mt-1 text-sm">{error ?? "Unknown error"}</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-slate-900">Admin – Click stats</h1>
      <p className="text-sm text-slate-500">
        MVP: no auth. Keep this page isolated in production.
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-medium text-slate-500">Total clicks (all time)</h2>
          <p className="mt-2 text-3xl font-bold text-slate-900">{stats.totalClicks}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-medium text-slate-500">Clicks (last 7 days)</h2>
          <p className="mt-2 text-3xl font-bold text-slate-900">{stats.totalClicksLast7Days}</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <h2 className="border-b border-slate-200 bg-slate-50 px-4 py-3 font-semibold text-slate-900">
          Clicks per store
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80">
                <th className="px-4 py-3 font-medium text-slate-700">Store</th>
                <th className="px-4 py-3 font-medium text-slate-700">Clicks</th>
              </tr>
            </thead>
            <tbody>
              {stats.clicksPerStore.length === 0 ? (
                <tr>
                  <td colSpan={2} className="px-4 py-6 text-center text-slate-500">No data yet</td>
                </tr>
              ) : (
                stats.clicksPerStore.map((s) => (
                  <tr key={s.store} className="border-b border-slate-100 last:border-0">
                    <td className="px-4 py-3 font-medium text-slate-900">{s.store}</td>
                    <td className="px-4 py-3 text-slate-600">{s.clicks}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <h2 className="border-b border-slate-200 bg-slate-50 px-4 py-3 font-semibold text-slate-900">
          Clicks per category (last 7 days)
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80">
                <th className="px-4 py-3 font-medium text-slate-700">Category</th>
                <th className="px-4 py-3 font-medium text-slate-700">Clicks</th>
              </tr>
            </thead>
            <tbody>
              {stats.clicksPerCategory.length === 0 ? (
                <tr>
                  <td colSpan={2} className="px-4 py-6 text-center text-slate-500">No data yet</td>
                </tr>
              ) : (
                stats.clicksPerCategory.map((c) => (
                  <tr key={c.category} className="border-b border-slate-100 last:border-0">
                    <td className="px-4 py-3 font-medium text-slate-900">{c.category}</td>
                    <td className="px-4 py-3 text-slate-600">{c.clicks}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <h2 className="border-b border-slate-200 bg-slate-50 px-4 py-3 font-semibold text-slate-900">
          Top clicked products (last 7 days)
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[320px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80">
                <th className="px-4 py-3 font-medium text-slate-700">Product</th>
                <th className="px-4 py-3 font-medium text-slate-700">Clicks</th>
              </tr>
            </thead>
            <tbody>
              {(stats.topProductsLast7Days ?? []).length === 0 ? (
                <tr>
                  <td colSpan={2} className="px-4 py-6 text-center text-slate-500">No data yet</td>
                </tr>
              ) : (
                (stats.topProductsLast7Days ?? []).map((p) => (
                  <tr key={p.productId} className="border-b border-slate-100 last:border-0">
                    <td className="px-4 py-3 font-medium text-slate-900">
                      <a href={`/p/${p.slug}`} className="hover:text-primary-600">
                        {p.productName}
                      </a>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{p.clicks}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <h2 className="border-b border-slate-200 bg-slate-50 px-4 py-3 font-semibold text-slate-900">
          Top clicked offers (last 7 days)
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[400px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80">
                <th className="px-4 py-3 font-medium text-slate-700">Product</th>
                <th className="px-4 py-3 font-medium text-slate-700">Store</th>
                <th className="px-4 py-3 font-medium text-slate-700">Price</th>
                <th className="px-4 py-3 font-medium text-slate-700">Clicks</th>
              </tr>
            </thead>
            <tbody>
              {stats.topOffers.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-slate-500">
                    No clicks in the last 7 days
                  </td>
                </tr>
              ) : (
                stats.topOffers.map((o) => (
                  <tr key={o.offerId} className="border-b border-slate-100 last:border-0">
                    <td className="px-4 py-3 font-medium text-slate-900">{o.productName}</td>
                    <td className="px-4 py-3 text-slate-600">{o.store}</td>
                    <td className="px-4 py-3 text-slate-600">{o.price.toFixed(2)} ₺</td>
                    <td className="px-4 py-3 font-semibold text-slate-900">{o.clicks}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
