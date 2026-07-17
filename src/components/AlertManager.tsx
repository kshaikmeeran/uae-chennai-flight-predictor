import React, { useState } from "react";
import { AlertRule, NotificationLog } from "../types";
import { BellRing, Plus, Trash2, Mail, MessageCircle, Send, CheckCircle, Tag, ShieldCheck, ToggleLeft, ToggleRight } from "lucide-react";

interface AlertManagerProps {
  alerts: AlertRule[];
  notifications: NotificationLog[];
  onAddAlert: (newAlert: Omit<AlertRule, "id" | "createdAt" | "isActive">) => Promise<void>;
  onToggleAlert: (id: string) => Promise<void>;
  onDeleteAlert: (id: string) => Promise<void>;
}

export default function AlertManager({ alerts, notifications, onAddAlert, onToggleAlert, onDeleteAlert }: AlertManagerProps) {
  const [routeFrom, setRouteFrom] = useState<string>("SHJ");
  const [routeTo, setRouteTo] = useState<string>("MAA");
  const [maxPrice, setMaxPrice] = useState<number>(900);
  const [email, setEmail] = useState<string>("shaikmeeran.in@gmail.com");
  const [channels, setChannels] = useState<{ email: boolean; telegram: boolean; whatsapp: boolean }>({
    email: true,
    telegram: true,
    whatsapp: false
  });
  const [telegramId, setTelegramId] = useState<string>("@ChennaiUAETravelBot");
  const [whatsapp, setWhatsapp] = useState<string>("+971501234567");

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string>("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setIsSubmitting(true);
    setSuccessMsg("");

    const route = `${routeFrom}-${routeTo}`;
    
    await onAddAlert({
      route,
      maxPrice,
      email,
      telegramId: channels.telegram ? telegramId : undefined,
      whatsapp: channels.whatsapp ? whatsapp : undefined
    });

    setSuccessMsg("Success! Alert successfully added to the daily 08:00 AM scanner rule database.");
    setIsSubmitting(false);

    // Auto-clear success message
    setTimeout(() => {
      setSuccessMsg("");
    }, 4000);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
      {/* Alert Rule Configuration Panel */}
      <div className="xl:col-span-1 space-y-4">
        <div className="bg-white/5 border border-white/10 backdrop-blur-xl rounded-2xl p-6 shadow-2xl">
          <h3 className="text-[11px] uppercase tracking-widest text-slate-400 flex items-center gap-2 mb-4 pb-3 border-b border-white/10 font-bold">
            <BellRing className="h-4.5 w-4.5 text-cyan-400" /> Create Price Alert Rule
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Route Selection */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-slate-500 mb-1.5 font-semibold">Origin</label>
                <select
                  value={routeFrom}
                  onChange={(e) => setRouteFrom(e.target.value)}
                  className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:ring-1 focus:ring-cyan-500"
                >
                  <option value="DXB">Dubai (DXB)</option>
                  <option value="SHJ">Sharjah (SHJ)</option>
                  <option value="AUH">Abu Dhabi (AUH)</option>
                  <option value="MAA">Chennai (MAA)</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-widest text-slate-500 mb-1.5 font-semibold">Destination</label>
                <select
                  value={routeTo}
                  onChange={(e) => setRouteTo(e.target.value)}
                  className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:ring-1 focus:ring-cyan-500"
                >
                  <option value="MAA">Chennai (MAA)</option>
                  <option value="DXB">Dubai (DXB)</option>
                  <option value="SHJ">Sharjah (SHJ)</option>
                  <option value="AUH">Abu Dhabi (AUH)</option>
                </select>
              </div>
            </div>

            {/* Threshold Limit */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold">Alert Threshold</label>
                <span className="text-xs font-mono font-bold text-cyan-400">{maxPrice} AED</span>
              </div>
              <input
                type="number"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                min="500"
                max="2000"
                className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:ring-1 focus:ring-cyan-500 font-mono"
              />
              <span className="text-[9px] text-slate-500 mt-1 block uppercase tracking-wide">Default threshold for ticket intelligence triggers: 900 AED.</span>
            </div>

            {/* Recipients Contact Info */}
            <div>
              <label className="block text-[10px] uppercase tracking-widest text-slate-500 mb-1.5 font-semibold">Alert Channels</label>
              <div className="space-y-3 bg-black/40 p-3 rounded-xl border border-white/5">
                {/* Email Channel */}
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-300 flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5 text-blue-400" /> Email Alert
                  </span>
                  <input
                    type="checkbox"
                    checked={channels.email}
                    onChange={(e) => setChannels(prev => ({ ...prev, email: e.target.checked }))}
                    className="accent-cyan-500 h-4 w-4 cursor-pointer"
                  />
                </div>
                {channels.email && (
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="shaikmeeran.in@gmail.com"
                    className="w-full bg-black/60 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-cyan-500/50"
                    required
                  />
                )}

                {/* Telegram Channel */}
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-300 flex items-center gap-2">
                    <Send className="h-3.5 w-3.5 text-sky-400" /> Telegram dispatch
                  </span>
                  <input
                    type="checkbox"
                    checked={channels.telegram}
                    onChange={(e) => setChannels(prev => ({ ...prev, telegram: e.target.checked }))}
                    className="accent-cyan-500 h-4 w-4 cursor-pointer"
                  />
                </div>
                {channels.telegram && (
                  <input
                    type="text"
                    value={telegramId}
                    onChange={(e) => setTelegramId(e.target.value)}
                    placeholder="@ChennaiUAETravelBot"
                    className="w-full bg-black/60 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-cyan-500/50"
                  />
                )}

                {/* WhatsApp Channel */}
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-300 flex items-center gap-2">
                    <MessageCircle className="h-3.5 w-3.5 text-emerald-400" /> WhatsApp alert
                  </span>
                  <input
                    type="checkbox"
                    checked={channels.whatsapp}
                    onChange={(e) => setChannels(prev => ({ ...prev, whatsapp: e.target.checked }))}
                    className="accent-cyan-500 h-4 w-4 cursor-pointer"
                  />
                </div>
                {channels.whatsapp && (
                  <input
                    type="text"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="+971501234567"
                    className="w-full bg-black/60 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-cyan-500/50"
                  />
                )}
              </div>
            </div>

            {successMsg && (
              <div className="bg-cyan-500/10 border border-cyan-500/25 rounded-xl p-3.5 text-xs text-cyan-300 flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
                <span>{successMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting || (!channels.email && !channels.telegram && !channels.whatsapp)}
              className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white rounded-xl py-2.5 text-xs uppercase tracking-wider font-semibold flex items-center justify-center gap-2 transition-all disabled:opacity-40 cursor-pointer shadow-[0_0_15px_rgba(6,182,212,0.15)]"
            >
              <Plus className="h-4 w-4" /> Save Alert Rule
            </button>
          </form>
        </div>
      </div>

      {/* Active Rules List and Notification logs */}
      <div className="xl:col-span-2 space-y-6">
        {/* Active Alert Rules */}
        <div className="bg-white/5 border border-white/10 backdrop-blur-xl rounded-2xl p-6 shadow-2xl">
          <h3 className="text-[11px] uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-2 font-bold">
            <ShieldCheck className="h-4.5 w-4.5 text-cyan-400" /> Active Scanner Subscriptions ({alerts.length})
          </h3>

          <div className="space-y-3">
            {alerts.length > 0 ? (
              alerts.map((alert) => (
                <div
                  key={alert.id}
                  className="bg-black/40 border border-white/5 rounded-xl p-4 flex justify-between items-center gap-4 hover:border-white/10 transition-all"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-white">{alert.route}</span>
                      <span className="text-[9px] bg-cyan-500/15 border border-cyan-500/20 text-cyan-300 px-2 py-0.5 rounded font-mono font-bold uppercase tracking-wider">
                        &lt;= {alert.maxPrice} AED
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs text-slate-500 font-mono">
                      {alert.email && (
                        <span className="flex items-center gap-1">
                          <Mail className="h-3.5 w-3.5 text-slate-600" /> {alert.email}
                        </span>
                      )}
                      {alert.telegramId && (
                        <span className="flex items-center gap-1">
                          <Send className="h-3.5 w-3.5 text-slate-600" /> {alert.telegramId}
                        </span>
                      )}
                      {alert.whatsapp && (
                        <span className="flex items-center gap-1">
                          <MessageCircle className="h-3.5 w-3.5 text-slate-600" /> {alert.whatsapp}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => onToggleAlert(alert.id)}
                      className="text-slate-400 hover:text-white transition-colors cursor-pointer"
                    >
                      {alert.isActive ? (
                        <ToggleRight className="h-6 w-6 text-cyan-400" />
                      ) : (
                        <ToggleLeft className="h-6 w-6 text-slate-600" />
                      )}
                    </button>
                    <button
                      onClick={() => onDeleteAlert(alert.id)}
                      className="p-2 text-slate-600 hover:text-rose-400 rounded-lg hover:bg-rose-950/25 transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-6 text-slate-500 text-xs uppercase tracking-wider font-mono">
                No active pricing scanner subcriptions. Create one above to monitor ticket prices.
              </div>
            )}
          </div>
        </div>

        {/* Live Notification Dispatches */}
        <div className="bg-white/5 border border-white/10 backdrop-blur-xl rounded-2xl p-6 shadow-2xl">
          <h3 className="text-[11px] uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-2 font-bold">
            <BellRing className="h-4.5 w-4.5 text-cyan-400" /> Real-time Dispatch Logs
          </h3>

          <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-slate-800">
            {notifications.length > 0 ? (
              notifications.map((log) => (
                <div
                  key={log.id}
                  className="bg-black/40 border border-white/5 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="bg-cyan-500/15 border border-cyan-500/20 text-cyan-300 font-semibold px-2 py-0.5 rounded font-mono text-[9px] uppercase tracking-wider">
                        ✈️ ALERT SENT
                      </span>
                      <span className="font-semibold text-white">{log.route} ({log.airline})</span>
                      <span className="text-slate-550">for</span>
                      <span className="text-slate-300 font-medium font-mono">{log.travelDate}</span>
                    </div>
                    <div className="text-slate-500 flex flex-wrap gap-x-2">
                      <span>Dispatch Fare: <strong className="text-cyan-400 font-mono font-bold">{log.price} AED</strong></span>
                      <span className="text-slate-700">|</span>
                      <span>Saved: <strong className="text-white font-mono font-semibold">{log.savings} AED</strong></span>
                    </div>
                  </div>

                  <div className="sm:text-right font-mono text-[10px] text-slate-500 uppercase tracking-wider">
                    <div className="flex items-center sm:justify-end gap-1 font-semibold text-slate-400">
                      {log.channel === "Telegram" ? (
                        <span className="text-sky-400">Telegram Bot</span>
                      ) : log.channel === "Email" ? (
                        <span className="text-blue-400">Email</span>
                      ) : (
                        <span className="text-cyan-400">WhatsApp</span>
                      )}
                      <span>➔</span>
                      <span className="text-slate-300">{log.recipient}</span>
                    </div>
                    <div className="mt-1 text-slate-600">{new Date(log.timestamp).toLocaleTimeString()}</div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-6 text-slate-500 text-xs uppercase tracking-wider font-mono">
                No notification alerts dispatched yet. Price drops below active thresholds will register here.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
