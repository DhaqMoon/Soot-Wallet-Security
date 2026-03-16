import { useState, useEffect } from "react";
import { BarChart3, ShieldAlert, Coins, FileSignature, Trash2 } from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend
} from "recharts";

interface AnalyticsData {
  totals: {
    spamNfts: number;
    scamTokens: number;
    approvalsRevoked: number;
    junkyardNfts: number;
  };
  activity: {
    date: string;
    nfts: number;
    tokens: number;
    approvals: number;
  }[];
}

export function Analytics() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await fetch('/api/analytics');
        const json = await res.json();
        setData(json);
      } catch (e) {
        console.error("Failed to fetch analytics", e);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center py-24 text-soot-muted">
        Loading analytics...
      </div>
    );
  }

  const stats = [
    { label: "Spam NFTs Detected", value: data.totals.spamNfts.toLocaleString(), icon: ShieldAlert, color: "text-soot-danger" },
    { label: "Scam Tokens Detected", value: data.totals.scamTokens.toLocaleString(), icon: Coins, color: "text-soot-warning" },
    { label: "Approvals Revoked", value: data.totals.approvalsRevoked.toLocaleString(), icon: FileSignature, color: "text-emerald-500" },
    { label: "NFTs in Junkyard", value: data.totals.junkyardNfts.toLocaleString(), icon: Trash2, color: "text-soot-accent" },
  ];

  return (
    <div className="space-y-8 mt-8">
      <div className="flex items-center gap-2 mb-6">
        <BarChart3 className="w-6 h-6 text-soot-muted" />
        <h2 className="text-xl font-medium text-white">Global Analytics</h2>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div key={i} className="bg-soot-card border border-soot-border rounded-xl p-6 shadow-lg flex items-center gap-4">
            <div className={`w-12 h-12 rounded-lg bg-soot-bg flex items-center justify-center ${stat.color}`}>
              <stat.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-soot-muted mb-1">{stat.label}</p>
              <p className="text-2xl font-bold text-white font-mono">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Activity Area Chart */}
        <div className="bg-soot-card border border-soot-border rounded-xl p-6 shadow-lg">
          <h3 className="text-lg font-medium text-white mb-6">Wallet Cleaning Activity (7 Days)</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.activity} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorNfts" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorApprovals" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" vertical={false} />
                <XAxis dataKey="date" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#141414', borderColor: '#2a2a2a', borderRadius: '8px' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Legend />
                <Area type="monotone" dataKey="nfts" name="Spam NFTs" stroke="#ef4444" fillOpacity={1} fill="url(#colorNfts)" />
                <Area type="monotone" dataKey="approvals" name="Revoked Approvals" stroke="#10b981" fillOpacity={1} fill="url(#colorApprovals)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Tokens Bar Chart */}
        <div className="bg-soot-card border border-soot-border rounded-xl p-6 shadow-lg">
          <h3 className="text-lg font-medium text-white mb-6">Scam Tokens Detected</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.activity} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" vertical={false} />
                <XAxis dataKey="date" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#141414', borderColor: '#2a2a2a', borderRadius: '8px' }}
                  itemStyle={{ color: '#fff' }}
                  cursor={{ fill: '#2a2a2a', opacity: 0.4 }}
                />
                <Bar dataKey="tokens" name="Scam Tokens" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
