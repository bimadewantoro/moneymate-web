"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

interface MonthlyData {
  month: string;
  monthLabel: string;
  income: number;
  expense: number;
  net: number;
}

interface MonthlyTrendChartProps {
  data: MonthlyData[];
}

interface TooltipPayload {
  value?: number;
  dataKey?: string;
  color?: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayload[];
  label?: string;
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
    notation: "compact",
  }).format(amount / 100);
}

function formatCurrencyFull(amount: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount / 100);
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (active && payload && payload.length) {
    const income = payload.find(p => p.dataKey === "income")?.value || 0;
    const expense = payload.find(p => p.dataKey === "expense")?.value || 0;
    const net = Number(income) - Number(expense);

    return (
      <div className="rounded-xl border p-3 shadow-lg" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)", color: "var(--foreground)" }}>
        <p className="mb-2 font-medium text-foreground">{label}</p>
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-4">
            <span className="text-green-600 text-sm">Income</span>
            <span className="font-medium text-green-600">
              +{formatCurrencyFull(Number(income))}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-red-600 text-sm">Expense</span>
            <span className="font-medium text-red-600">
              -{formatCurrencyFull(Number(expense))}
            </span>
          </div>
          <div className="mt-1 border-t border-border pt-1">
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm text-muted-foreground">Net</span>
              <span className={`font-bold ${net >= 0 ? "text-green-600" : "text-red-600"}`}>
                {net >= 0 ? "+" : ""}{formatCurrencyFull(net)}
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }
  return null;
}

export function MonthlyTrendChart({ data }: MonthlyTrendChartProps) {
  if (data.length === 0 || data.every(d => d.income === 0 && d.expense === 0)) {
    return (
      <div className="flex flex-col items-center justify-center h-[300px] text-slate-500">
        <div className="mb-3 text-4xl">📈</div>
        <p className="text-sm">No trend data yet</p>
        <p className="text-xs mt-1">Add transactions to see monthly trends</p>
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
        <XAxis 
          dataKey="monthLabel" 
          tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
        />
        <YAxis 
          tickFormatter={(value) => formatCurrency(value)}
          tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
          width={80}
        />
        <Tooltip content={<CustomTooltip />} />
        <Legend 
          wrapperStyle={{ paddingTop: '20px' }}
          formatter={(value) => (
            <span className="text-sm capitalize text-muted-foreground">{value}</span>
          )}
        />
        <Bar 
          dataKey="income" 
          name="Income"
          fill="var(--income)"
          radius={[4, 4, 0, 0]}
        />
        <Bar 
          dataKey="expense" 
          name="Expense"
          fill="var(--expense)"
          radius={[4, 4, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
