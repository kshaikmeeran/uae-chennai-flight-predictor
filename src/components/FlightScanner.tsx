import { useState, useEffect } from "react";
import { Flight, ScanLog } from "../types";
import { Search, RotateCw, Plane, CheckCircle, Clock, ArrowRightLeft, ExternalLink, HelpCircle, Calendar, ShieldCheck, Tag } from "lucide-react";

interface FlightScannerProps {
  flights: Flight[];
  onTriggerScan: () => Promise<void>;
  scanHistory: ScanLog[];
  isScanning: boolean;
}

export default function FlightScanner({ flights, onTriggerScan, scanHistory, isScanning }: FlightScannerProps) {
  const [departure, setDeparture] = useState<string>("");
  const [arrival, setArrival] = useState<string>("");
  const [airline, setAirline] = useState<string>("");
  const [maxPrice, setMaxPrice] = useState<number>(2000);
  const [selectedYear, setSelectedYear] = useState<string>("");
  const [selectedMonth, setSelectedMonth] = useState<string>("");
  const [selectedDay, setSelectedDay] = useState<string>("");
  const [filteredFlights, setFilteredFlights] = useState<Flight[]>([]);

  // Month code to human name dictionary
  const MONTH_NAMES: { [key: string]: string } = {
    "01": "January",
    "02": "February",
    "03": "March",
    "04": "April",
    "05": "May",
    "06": "June",
    "07": "July",
    "08": "August",
    "09": "September",
    "10": "October",
    "11": "November",
    "12": "December"
  };

  // Get unique values for filters
  const departures = Array.from(new Set(flights.map(f => f.departureAirport)));
  const arrivals = Array.from(new Set(flights.map(f => f.arrivalAirport)));
  const airlines = Array.from(new Set(flights.map(f => f.airline)));
  const years = Array.from(new Set(flights.map(f => f.date.split("-")[0]))).sort();
  const months = Array.from(new Set(flights.map(f => f.date.split("-")[1]))).sort();
  const days = Array.from(new Set(flights.map(f => f.date.split("-")[2]))).sort();

  useEffect(() => {
    let result = flights;
    if (departure) {
      result = result.filter(f => f.departureAirport === departure);
    }
    if (arrival) {
      result = result.filter(f => f.arrivalAirport === arrival);
    }
    if (airline) {
      result = result.filter(f => f.airline === airline);
    }
    if (maxPrice) {
      result = result.filter(f => f.fare <= maxPrice);
    }
    if (selectedYear) {
      result = result.filter(f => f.date.split("-")[0] === selectedYear);
    }
    if (selectedMonth) {
      result = result.filter(f => f.date.split("-")[1] === selectedMonth);
    }
    if (selectedDay) {
      result = result.filter(f => f.date.split("-")[2] === selectedDay);
    }
    // Sort by fare ascending
    result.sort((a, b) => a.fare - b.fare);
    setFilteredFlights(result);
  }, [flights, departure, arrival, airline, maxPrice, selectedYear, selectedMonth, selectedDay]);

  return (
    <div className="space-y-6">
      {/* Search and Filters Header */}
      <div className="bg-white/5 border border-white/10 backdrop-blur-xl rounded-2xl p-6 shadow-2xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl font-display font-light text-white flex items-center gap-2">
              <Plane className="h-5 w-5 text-cyan-400 rotate-45" /> Live Flight Intelligence Cache
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Currently cached: {flights.length} flights scheduled across the 2027 calendar year.
            </p>
          </div>
          <button
            onClick={onTriggerScan}
            disabled={isScanning}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs uppercase tracking-wider font-semibold transition-all shadow-lg ${
              isScanning
                ? "bg-cyan-950/40 text-cyan-300 border border-cyan-800/50 cursor-not-allowed"
                : "bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white hover:shadow-cyan-500/20 cursor-pointer"
            }`}
          >
            <RotateCw className={`h-4 w-4 ${isScanning ? "animate-spin" : ""}`} />
            {isScanning ? "Scanning Airlines..." : "Trigger Live Scan Now"}
          </button>
        </div>

        {/* Filter Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-4">
          <div>
            <label className="block text-[10px] uppercase tracking-widest text-slate-500 mb-1.5 font-semibold">Departure Airport</label>
            <div className="relative">
              <select
                value={departure}
                onChange={(e) => setDeparture(e.target.value)}
                className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-white text-xs focus:outline-none focus:ring-1 focus:ring-cyan-500 focus:border-cyan-500 transition-all appearance-none cursor-pointer"
              >
                <option value="">All Airports</option>
                {departures.map(dep => (
                  <option key={dep} value={dep}>{dep === "MAA" ? "Chennai (MAA)" : dep === "DXB" ? "Dubai (DXB)" : dep === "SHJ" ? "Sharjah (SHJ)" : "Abu Dhabi (AUH)"}</option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-500 text-[10px]">▼</div>
            </div>
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-widest text-slate-500 mb-1.5 font-semibold">Destination Airport</label>
            <div className="relative">
              <select
                value={arrival}
                onChange={(e) => setArrival(e.target.value)}
                className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-white text-xs focus:outline-none focus:ring-1 focus:ring-cyan-500 focus:border-cyan-500 transition-all appearance-none cursor-pointer"
              >
                <option value="">All Airports</option>
                {arrivals.map(arr => (
                  <option key={arr} value={arr}>{arr === "MAA" ? "Chennai (MAA)" : arr === "DXB" ? "Dubai (DXB)" : arr === "SHJ" ? "Sharjah (SHJ)" : "Abu Dhabi (AUH)"}</option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-500 text-[10px]">▼</div>
            </div>
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-widest text-slate-500 mb-1.5 font-semibold">Airline Scanner</label>
            <div className="relative">
              <select
                value={airline}
                onChange={(e) => setAirline(e.target.value)}
                className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-white text-xs focus:outline-none focus:ring-1 focus:ring-cyan-500 focus:border-cyan-500 transition-all appearance-none cursor-pointer"
              >
                <option value="">All Airlines</option>
                {airlines.map(air => (
                  <option key={air} value={air}>{air}</option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-500 text-[10px]">▼</div>
            </div>
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-widest text-slate-500 mb-1.5 font-semibold">Travel Year</label>
            <div className="relative">
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-white text-xs focus:outline-none focus:ring-1 focus:ring-cyan-500 focus:border-cyan-500 transition-all appearance-none cursor-pointer"
              >
                <option value="">All Years</option>
                {years.map(y => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-500 text-[10px]">▼</div>
            </div>
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-widest text-slate-500 mb-1.5 font-semibold">Travel Month</label>
            <div className="relative">
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-white text-xs focus:outline-none focus:ring-1 focus:ring-cyan-500 focus:border-cyan-500 transition-all appearance-none cursor-pointer"
              >
                <option value="">All Months</option>
                {months.map(m => (
                  <option key={m} value={m}>{MONTH_NAMES[m] || `Month ${m}`}</option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-500 text-[10px]">▼</div>
            </div>
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-widest text-slate-500 mb-1.5 font-semibold">Day of Month</label>
            <div className="relative">
              <select
                value={selectedDay}
                onChange={(e) => setSelectedDay(e.target.value)}
                className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-white text-xs focus:outline-none focus:ring-1 focus:ring-cyan-500 focus:border-cyan-500 transition-all appearance-none cursor-pointer"
              >
                <option value="">All Days</option>
                {days.map(d => (
                  <option key={d} value={d}>{parseInt(d, 10)}</option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-500 text-[10px]">▼</div>
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold">Max Price</label>
              <span className="text-xs font-mono font-bold text-cyan-400">{maxPrice} AED</span>
            </div>
            <input
              type="range"
              min="500"
              max="2500"
              step="50"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-cyan-500 bg-black/60 cursor-pointer h-1.5 rounded-lg appearance-none"
            />
            <div className="flex justify-between text-[9px] text-slate-500 mt-1 font-mono">
              <span>500 AED</span>
              <span>1500 AED</span>
              <span>2500 AED</span>
            </div>
          </div>
        </div>

        {/* Dynamic recommendation alert */}
        {(() => {
          if (filteredFlights.length === 0) return null;

          // Group flights by Month (and Year) to find the month with the lowest average fare
          const monthGroups: { 
            [key: string]: { 
              totalFare: number; 
              count: number; 
              lowestFare: number; 
              lowestFlight: Flight;
            } 
          } = {};

          filteredFlights.forEach(f => {
            const [year, monthNum] = f.date.split("-");
            const monthName = MONTH_NAMES[monthNum] || monthNum;
            const key = `${monthName} ${year}`;

            if (!monthGroups[key]) {
              monthGroups[key] = { totalFare: 0, count: 0, lowestFare: Infinity, lowestFlight: f };
            }
            monthGroups[key].totalFare += f.fare;
            monthGroups[key].count += 1;
            if (f.fare < monthGroups[key].lowestFare) {
              monthGroups[key].lowestFare = f.fare;
              monthGroups[key].lowestFlight = f;
            }
          });

          let bestPeriod = "";
          let bestAvg = Infinity;
          let absoluteLowestFlight: Flight | null = null;

          Object.entries(monthGroups).forEach(([period, stats]) => {
            const avg = stats.totalFare / stats.count;
            if (avg < bestAvg) {
              bestAvg = avg;
              bestPeriod = period;
              absoluteLowestFlight = stats.lowestFlight;
            }
          });

          if (!bestPeriod || !absoluteLowestFlight) return null;

          return (
            <div className="mt-5 pt-5 border-t border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-cyan-500/5 -mx-6 -mb-6 p-6 rounded-b-2xl border-x-0 border-b-0">
              <div className="flex items-start gap-3">
                <div className="h-9 w-9 rounded-lg bg-cyan-500/10 flex items-center justify-center text-cyan-400 shrink-0 mt-0.5">
                  <Calendar className="h-4.5 w-4.5" />
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-cyan-400 font-bold">Best Travel Window Insight</p>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                    Based on your current filters, the optimal travel window is <span className="text-white font-semibold">{bestPeriod}</span> (Average fare: <span className="text-cyan-300 font-mono font-semibold">{Math.round(bestAvg)} AED</span>). 
                    The absolute cheapest flight departs on <span className="text-white font-semibold">{new Date(absoluteLowestFlight.date).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" })}</span> via <span className="text-cyan-300 font-semibold">{absoluteLowestFlight.airline}</span> for just <span className="text-cyan-300 font-mono font-bold">{absoluteLowestFlight.fare} AED</span>.
                  </p>
                </div>
              </div>
              <div className="shrink-0 flex items-center gap-2">
                <button
                  onClick={() => {
                    if (absoluteLowestFlight) {
                      const el = document.getElementById(absoluteLowestFlight.id);
                      if (el) {
                        el.scrollIntoView({ behavior: "smooth", block: "center" });
                        el.classList.add("ring-2", "ring-cyan-500", "ring-offset-2", "ring-offset-black");
                        setTimeout(() => {
                          el.classList.remove("ring-2", "ring-cyan-500", "ring-offset-2", "ring-offset-black");
                        }, 2500);
                      }
                    }
                  }}
                  className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-black text-[11px] uppercase tracking-wider font-bold rounded-lg transition-all cursor-pointer shadow-[0_0_15px_rgba(6,182,212,0.15)]"
                >
                  Go to cheapest flight
                </button>
              </div>
            </div>
          );
        })()}
      </div>

      {/* Main Grid: Left is Scanner Logs, Right is Scraped Flights Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Scanner Engine Active logs */}
        <div className="xl:col-span-1 space-y-4">
          <div className="bg-white/5 border border-white/10 backdrop-blur-xl rounded-2xl p-5 shadow-2xl h-[480px] flex flex-col">
            <div className="flex items-center justify-between mb-3 pb-3 border-b border-white/10">
              <h3 className="text-[11px] uppercase tracking-widest text-slate-400 flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-cyan-400" /> Scanner Engine Console
              </h3>
              <span className="text-[10px] font-mono bg-black/40 border border-white/10 text-cyan-400 px-2.5 py-0.5 rounded">
                Live Status: IDLE
              </span>
            </div>

            {/* Scrolling logs console */}
            <div className="flex-1 bg-black/50 rounded-xl p-4 font-mono text-xs text-slate-300 overflow-y-auto space-y-3 scrollbar-thin scrollbar-thumb-slate-800 border border-white/5 leading-relaxed">
              {isScanning ? (
                <div className="space-y-3">
                  <div className="text-cyan-400 animate-pulse flex items-center gap-2">
                    <span className="h-1.5 w-1.5 bg-cyan-400 rounded-full animate-ping"></span>
                    <span>AGENT INITIATING FULL CALENDAR SCAN...</span>
                  </div>
                  <div className="text-slate-600">Checking current session keys...</div>
                  <div className="text-slate-400">[1/5] Connection established to Emirates schedules GDS API.</div>
                  <div className="text-slate-400">[2/5] Querying Air Arabia web server via headless browser simulation...</div>
                  <div className="text-slate-400">[3/5] Querying Etihad Airways schedules database...</div>
                  <div className="text-cyan-500 font-medium font-semibold">Analyzing fare matrices for peak summer holidays vs seasonal off-peak months...</div>
                  <div className="text-slate-400 animate-pulse">Running threshold compare logic: (one_way_price &lt;= 900 AED)</div>
                </div>
              ) : scanHistory.length > 0 ? (
                <div className="space-y-3">
                  <div className="text-cyan-400 font-semibold flex items-center gap-1.5">
                    <CheckCircle className="h-3.5 w-3.5" /> AGENT TASK REPORT ({new Date(scanHistory[0].timestamp).toLocaleTimeString()})
                  </div>
                  {scanHistory[0].details.map((detail, index) => {
                    const isAlert = detail.includes("[ALERT MATCH]");
                    const isSuccess = detail.includes("Successfully sent");
                    return (
                      <div
                        key={index}
                        className={isAlert ? "text-orange-400 font-semibold border-l-2 border-orange-500 pl-2 my-1" : isSuccess ? "text-cyan-400 pl-2" : "text-slate-400"}
                      >
                        {detail}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-slate-500 text-center py-10">
                  <p className="text-[10px] uppercase tracking-widest">Daily scanner schedule: 08:00 AM UAE Time.</p>
                  <p className="mt-2 text-[11px] leading-normal text-slate-500 uppercase font-sans">Click "Trigger Live Scan Now" to simulate active website scraping and alert dispatch logic.</p>
                </div>
              )}
            </div>
            
            <div className="mt-3 flex items-center justify-between text-[10px] text-slate-500 font-mono uppercase tracking-wider">
              <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> Next Auto-Scan: Tomorrow 08:00 AM</span>
              <span>12 Airlines Active</span>
            </div>
          </div>
        </div>

        {/* Scraped Flight Listings Grid */}
        <div className="xl:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-[11px] uppercase tracking-widest text-slate-400">
              Scanned Fares ({filteredFlights.length} results found)
            </h3>
            <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">Sorted by Price (Low ➔ High)</span>
          </div>

          <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-slate-800">
            {filteredFlights.length > 0 ? (
              filteredFlights.map((flight) => {
                const isUnderThreshold = flight.fare <= 900;
                return (
                  <div
                    key={flight.id}
                    id={flight.id}
                    className={`rounded-xl border p-4 transition-all hover:bg-white/10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 ${
                      isUnderThreshold
                        ? "bg-cyan-500/5 border-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.05)]"
                        : "bg-white/5 border-white/5"
                    }`}
                  >
                    {/* Airline & Route */}
                    <div className="flex items-center gap-3.5">
                      <div className="h-10 w-10 rounded-lg bg-black/40 border border-white/10 flex flex-col items-center justify-center text-xs font-bold text-slate-300 font-mono">
                        {flight.airline.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-white">{flight.airline}</span>
                          {isUnderThreshold && (
                            <span className="bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-[10px] px-1.5 py-0.5 rounded font-medium flex items-center gap-0.5">
                              <Tag className="h-2.5 w-2.5" /> Best Price Alert
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1 text-xs text-slate-500 mt-0.5 font-mono">
                          <span>{flight.departureAirport}</span>
                          <ArrowRightLeft className="h-3 w-3 mx-0.5 text-slate-600" />
                          <span>{flight.arrivalAirport}</span>
                          <span className="mx-1.5 text-slate-700">•</span>
                          <Calendar className="h-3.5 w-3.5 text-slate-600 mr-0.5" />
                          <span>{new Date(flight.date).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" })}</span>
                        </div>
                      </div>
                    </div>

                    {/* Flight Times & Stops */}
                    <div className="flex flex-col sm:items-center">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-slate-300">{flight.departureTime}</span>
                        <span className="text-xs text-slate-600">➔</span>
                        <span className="text-sm font-semibold text-slate-300">{flight.arrivalTime}</span>
                      </div>
                      <span className="text-xs text-slate-500 mt-1">
                        {flight.stops === 0 ? "Non-stop" : flight.stopsInfo}
                      </span>
                    </div>

                    {/* Baggage allowance */}
                    <div className="hidden md:block text-xs text-slate-500 font-mono">
                      <div>Baggage</div>
                      <div className="text-slate-300 mt-0.5">{flight.baggageAllowance}</div>
                    </div>

                    {/* Price and Book Link */}
                    <div className="flex items-center justify-between sm:justify-end gap-4 w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-white/5">
                      <div className="sm:text-right">
                        <div className="text-[10px] uppercase text-slate-500 tracking-wider">One-way total</div>
                        <div className={`text-lg font-mono font-bold mt-0.5 ${isUnderThreshold ? "text-cyan-400" : "text-white"}`}>
                          {flight.fare} <span className="text-xs font-sans font-normal text-slate-500">AED</span>
                        </div>
                      </div>
                      <a
                        href={flight.bookingUrl}
                        target="_blank"
                        rel="referrer"
                        className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/25 text-white text-xs font-semibold transition-all cursor-pointer"
                      >
                        Book <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                      </a>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="bg-white/5 border border-white/10 rounded-xl p-8 text-center text-slate-400">
                <p>No flights match your filter parameters.</p>
                <p className="text-xs mt-1 text-slate-500">Try adjusting the Price Range slider or selecting 'All Airports'.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
