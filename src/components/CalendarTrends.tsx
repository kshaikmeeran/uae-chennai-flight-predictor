import { MonthlyTrend } from "../types";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from "recharts";
import { Star, TrendingDown, Award, Sparkles, Calendar, HeartCrack, HelpCircle } from "lucide-react";

interface CalendarTrendsProps {
  trends: MonthlyTrend[];
}

export default function CalendarTrends({ trends }: CalendarTrendsProps) {
  // Map monthly rating score to visual star representations
  const renderStars = (rating: number) => {
    if (rating === 0) return <span className="text-rose-400 font-semibold text-xs flex items-center gap-1">❌ High Season</span>;
    return (
      <div className="flex items-center gap-0.5">
        {Array.from({ length: 5 }).map((_, idx) => (
          <Star
            key={idx}
            className={`h-3 w-3 ${idx < rating ? "text-amber-400 fill-amber-400" : "text-slate-700"}`}
          />
        ))}
      </div>
    );
  };

  // Format Recharts data
  const chartData = trends.map(t => ({
    name: t.month.slice(0, 3),
    Average: t.averageFare,
    Lowest: t.lowestFare,
    monthFull: t.month
  }));

  // Find overall absolute cheapest month
  const cheapestMonth = trends.reduce((min, cur) => (cur.lowestFare < min.lowestFare ? cur : min), trends[0]);

  return (
    <div className="space-y-6">
      {/* Dynamic Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-2xl p-5 flex items-start gap-4 shadow-xl">
          <div className="h-11 w-11 rounded-xl bg-cyan-500/20 flex items-center justify-center text-cyan-400 shrink-0">
            <TrendingDown className="h-5 w-5" />
          </div>
          <div>
            <h4 className="text-[10px] font-semibold text-cyan-400 uppercase tracking-widest">Absolute Lowest Fare</h4>
            <div className="text-2xl font-mono font-bold text-white mt-1">
              {cheapestMonth.lowestFare} <span className="text-sm font-sans font-normal text-slate-400">AED</span>
            </div>
            <p className="text-xs text-slate-300 mt-1.5">
              Found in <span className="font-semibold text-cyan-300">{cheapestMonth.month}</span>. Typical airline: <span className="font-semibold">{cheapestMonth.bestAirline}</span>.
            </p>
          </div>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl p-5 flex items-start gap-4 shadow-xl">
          <div className="h-11 w-11 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 shrink-0">
            <Award className="h-5 w-5" />
          </div>
          <div>
            <h4 className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">Best Rated Months</h4>
            <div className="text-sm font-semibold text-white mt-1.5 flex items-center gap-1.5">
              <span>February & October</span>
              <span className="text-amber-400 text-xs">⭐⭐⭐⭐⭐</span>
            </div>
            <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
              Lowest passenger demand, highest seat inventory, and optimal off-peak budget options.
            </p>
          </div>
        </div>

        <div className="bg-orange-500/10 border border-orange-500/20 rounded-2xl p-5 flex items-start gap-4 shadow-xl">
          <div className="h-11 w-11 rounded-xl bg-orange-500/10 flex items-center justify-center text-orange-400 shrink-0">
            <HeartCrack className="h-5 w-5" />
          </div>
          <div>
            <h4 className="text-[10px] font-semibold text-orange-400 uppercase tracking-widest">Avoid Peak Periods</h4>
            <div className="text-sm font-semibold text-white mt-1.5">
              June, July & December
            </div>
            <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
              Highest airfares due to school vacations, Eid and New Year holiday rushes. Fares exceed 1,400 AED.
            </p>
          </div>
        </div>
      </div>

      {/* Recharts Analytics Chart */}
      <div className="bg-white/5 border border-white/10 backdrop-blur-xl rounded-2xl p-6 shadow-2xl">
        <div className="mb-6">
          <h3 className="text-[11px] uppercase tracking-widest text-slate-400 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-cyan-400" /> Annual Price Trend Analytics (UAE ↔ Chennai)
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Analyzing deterministic calendar year flight database to identify price fluctuations and lowest fare windows.
          </p>
        </div>

        <div className="h-80 w-full font-mono text-xs">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
              <XAxis dataKey="name" stroke="#64748b" />
              <YAxis domain={[400, 1800]} stroke="#64748b" />
              <Tooltip
                contentStyle={{ backgroundColor: "#020408", borderColor: "rgba(255,255,255,0.1)", color: "#f1f5f9" }}
                cursor={{ fill: "rgba(255, 255, 255, 0.05)" }}
              />
              <Legend verticalAlign="top" height={36} wrapperStyle={{ fontFamily: "Inter, sans-serif" }} />
              <Bar dataKey="Average" fill="#f97316" name="Average Fare (AED)" radius={[4, 4, 0, 0]} barSize={20} />
              <Bar dataKey="Lowest" fill="#22d3ee" name="Lowest Fare (AED)" radius={[4, 4, 0, 0]} barSize={20} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Month-by-Month Scanner Board */}
      <div className="bg-white/5 border border-white/10 backdrop-blur-xl rounded-2xl p-6 shadow-2xl">
        <h3 className="text-[11px] uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-2">
          <Calendar className="h-4 w-4 text-cyan-400" /> Full Year Price Matrix Overview
        </h3>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-slate-500 text-[10px] font-semibold uppercase tracking-widest">
                <th className="py-3 px-4">Month</th>
                <th className="py-3 px-4">Average Fare</th>
                <th className="py-3 px-4">Lowest Fare</th>
                <th className="py-3 px-4 text-center">Score Rating</th>
                <th className="py-3 px-4">Lowest Cost Carrier</th>
                <th className="py-3 px-4">Cheapest Week</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-sm">
              {trends.map((t) => {
                const isVeryCheap = t.lowestFare < 700;
                return (
                  <tr
                    key={t.month}
                    className={`hover:bg-white/5 transition-colors ${
                      isVeryCheap ? "bg-cyan-500/5 text-cyan-300" : "text-slate-300"
                    }`}
                  >
                    <td className="py-3.5 px-4 font-semibold">{t.month}</td>
                    <td className="py-3.5 px-4 font-mono">{t.averageFare} AED</td>
                    <td className="py-3.5 px-4 font-mono font-semibold text-cyan-400">{t.lowestFare} AED</td>
                    <td className="py-3.5 px-4 text-center">{renderStars(t.rating)}</td>
                    <td className="py-3.5 px-4 text-slate-400 font-medium">{t.bestAirline}</td>
                    <td className="py-3.5 px-4 text-xs font-mono text-slate-500">{t.bestWeek}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
