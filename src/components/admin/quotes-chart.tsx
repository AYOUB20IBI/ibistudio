"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function QuotesChart({ data }: { data: { label: string; total: number }[] }) {
  return (
    <div className="h-64 w-full" role="img" aria-label={`Demandes de devis par mois : ${data.map((d) => `${d.label} ${d.total}`).join(", ")}`}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -24 }}>
          <CartesianGrid vertical={false} stroke="#E5E5E5" />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#666666" }} />
          <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#666666" }} />
          <Tooltip
            cursor={{ fill: "#F5F5F5" }}
            contentStyle={{ borderRadius: 0, border: "1px solid #E5E5E5", fontSize: 12 }}
            formatter={(v) => [String(v), "Demandes"]}
          />
          <Bar dataKey="total" fill="#F50008" maxBarSize={36} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
