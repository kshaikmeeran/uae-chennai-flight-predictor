import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import { Flight, MonthlyTrend, AlertRule, NotificationLog, ScanLog, ChatMessage, PredictionSummary } from "./src/types";

dotenv.config();

// Create Gemini Client safely
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
} else {
  console.warn("GEMINI_API_KEY is not defined. AI Chatbot queries will fall back to rule-based responses.");
}

const app = express();
app.use(express.json());

// Determine port and host
const PORT = 3000;

// --- STATE MANAGEMENT & IN-MEMORY STORAGE ---
// Seed some realistic flights for 2027
const AIRLINES = [
  { name: "Emirates", priority: "UAE", stops: 0, bag: "30 kg", logo: "EK", url: "https://www.emirates.com" },
  { name: "Etihad Airways", priority: "UAE", stops: 0, bag: "30 kg", logo: "EY", url: "https://www.etihad.com" },
  { name: "Air Arabia", priority: "UAE", stops: 0, bag: "20 kg (Pre-booked)", logo: "G9", url: "https://www.airarabia.com" },
  { name: "FlyDubai", priority: "UAE", stops: 0, bag: "20 kg", logo: "FZ", url: "https://www.flydubai.com" },
  { name: "SriLankan Airlines", priority: "Other", stops: 1, stopInfo: "via Colombo (CMB)", bag: "30 kg", logo: "UL", url: "https://www.srilankan.com" },
  { name: "IndiGo", priority: "Other", stops: 0, bag: "30 kg (Shared)", logo: "6E", url: "https://www.goindigo.in" },
  { name: "Air India Express", priority: "Other", stops: 0, bag: "20 kg", logo: "IX", url: "https://www.airindiaexpress.com" },
  { name: "Air India", priority: "Other", stops: 0, bag: "25 kg", logo: "AI", url: "https://www.airindia.com" },
  { name: "Gulf Air", priority: "Other", stops: 1, stopInfo: "via Bahrain (BAH)", bag: "30 kg", logo: "GF", url: "https://www.gulfair.com" },
  { name: "Oman Air", priority: "Other", stops: 1, stopInfo: "via Muscat (MCT)", bag: "30 kg", logo: "WY", url: "https://www.omanair.com" },
  { name: "Qatar Airways", priority: "Other", stops: 1, stopInfo: "via Doha (DOH)", bag: "25 kg", logo: "QR", url: "https://www.qatarairways.com" },
  { name: "Kuwait Airways", priority: "Other", stops: 1, stopInfo: "via Kuwait (KWI)", bag: "30 kg", logo: "KU", url: "https://www.kuwaitairways.com" },
];

const MONTHS = [
  { name: "January", avg: 780, rating: 5, cheap: true },
  { name: "February", avg: 720, rating: 5, cheap: true },
  { name: "March", avg: 850, rating: 4, cheap: true },
  { name: "April", avg: 1200, rating: 2, cheap: false },
  { name: "May", avg: 950, rating: 3, cheap: false },
  { name: "June", avg: 1400, rating: 1, cheap: false },
  { name: "July", avg: 1600, rating: 0, cheap: false },
  { name: "August", avg: 1500, rating: 0, cheap: false },
  { name: "September", avg: 850, rating: 4, cheap: true },
  { name: "October", avg: 780, rating: 5, cheap: true },
  { name: "November", avg: 900, rating: 3, cheap: true },
  { name: "December", avg: 1500, rating: 0, cheap: false },
];

const ROUTES = [
  { from: "DXB", to: "MAA", airlines: ["Emirates", "FlyDubai", "IndiGo", "Air India", "SriLankan Airlines", "Qatar Airways"] },
  { from: "SHJ", to: "MAA", airlines: ["Air Arabia", "IndiGo", "Air India Express", "Gulf Air", "Oman Air"] },
  { from: "AUH", to: "MAA", airlines: ["Etihad Airways", "IndiGo", "Air India Express", "SriLankan Airlines", "Kuwait Airways"] },
  { from: "MAA", to: "DXB", airlines: ["Emirates", "FlyDubai", "IndiGo", "Air India", "SriLankan Airlines", "Gulf Air"] },
  { from: "MAA", to: "SHJ", airlines: ["Air Arabia", "IndiGo", "Air India Express", "Oman Air", "Kuwait Airways"] },
  { from: "MAA", to: "AUH", airlines: ["Etihad Airways", "IndiGo", "Air India Express", "SriLankan Airlines", "Qatar Airways"] },
];

// Generate deterministic flights for 2027
function generateInitialFlights(): Flight[] {
  const flights: Flight[] = [];
  let idCounter = 1;

  MONTHS.forEach((m, mIndex) => {
    const monthNum = String(mIndex + 1).padStart(2, "0");
    
    // Generate flights on specific days of the month to keep dataset clean but rich
    const days = [5, 12, 18, 22, 28];
    
    days.forEach((day) => {
      const dateStr = `2027-${monthNum}-${String(day).padStart(2, "0")}`;
      
      ROUTES.forEach((r) => {
        // Generate a flight for each valid airline on this route
        r.airlines.forEach((airName) => {
          const airlineObj = AIRLINES.find(a => a.name === airName)!;
          
          // Calculate base fare based on month avg, airline class, and stop count
          let fare = m.avg;
          
          // Premium airline surcharge
          if (airlineObj.name === "Emirates" || airlineObj.name === "Etihad Airways") {
            fare += 350;
          } else if (airlineObj.name === "Air Arabia" || airlineObj.name === "FlyDubai" || airlineObj.name === "IndiGo" || airlineObj.name === "Air India Express") {
            fare -= 150; // Low cost savings
          } else {
            fare -= 50; // Mid-tier
          }

          // Connecting flights are cheaper
          if (airlineObj.stops > 0) {
            fare -= 120;
          }

          // Jitter prices slightly based on day of month
          const dayJitter = (day % 3 === 0) ? -40 : (day % 3 === 1) ? 30 : -10;
          fare += dayJitter;

          // Round to nearest 5
          fare = Math.round(fare / 5) * 5;

          // Enforce minimum price limits
          if (fare < 500) fare = 520;

          // Generate flight times
          const hourDep = 6 + (idCounter % 15);
          const minDep = (idCounter % 4) * 15;
          const depTimeStr = `${String(hourDep).padStart(2, "0")}:${String(minDep).padStart(2, "0")}`;
          
          // Duration: 4h 30m for direct, 7h 15m for connecting
          const durationHrs = airlineObj.stops > 0 ? 7 : 4;
          const durationMins = airlineObj.stops > 0 ? 15 : 30;
          const hourArr = (hourDep + durationHrs) % 24;
          const minArr = (minDep + durationMins) % 60;
          const arrTimeStr = `${String(hourArr).padStart(2, "0")}:${String(minArr).padStart(2, "0")}`;

          flights.push({
            id: `FL-${String(idCounter).padStart(4, "0")}`,
            date: dateStr,
            airline: airlineObj.name,
            departureAirport: r.from,
            arrivalAirport: r.to,
            route: `${r.from}-${r.to}`,
            departureTime: depTimeStr,
            arrivalTime: arrTimeStr,
            stops: airlineObj.stops,
            stopsInfo: airlineObj.stops > 0 ? airlineObj.stopInfo : "Direct",
            baggageAllowance: airlineObj.bag,
            fare,
            currency: "AED",
            fareClass: "Economy",
            bookingUrl: `${airlineObj.url}/booking?from=${r.from}&to=${r.to}&date=${dateStr}`
          });
          
          idCounter++;
        });
      });
    });
  });

  return flights;
}

let databaseFlights = generateInitialFlights();

// User-configured Alert Rules (Seeded)
let userAlerts: AlertRule[] = [
  {
    id: "alert-1",
    route: "SHJ-MAA",
    maxPrice: 900,
    email: "shaikmeeran.in@gmail.com",
    telegramId: "@ChennaiUAETravelBot",
    whatsapp: "+971501234567",
    isActive: true,
    createdAt: "2026-07-16T12:00:00-07:00"
  },
  {
    id: "alert-2",
    route: "DXB-MAA",
    maxPrice: 900,
    email: "shaikmeeran.in@gmail.com",
    telegramId: "@ChennaiUAETravelBot",
    whatsapp: "+971501234567",
    isActive: true,
    createdAt: "2026-07-16T14:30:00-07:00"
  }
];

// Past notifications sent (Seeded)
let notificationLogs: NotificationLog[] = [
  {
    id: "notif-1",
    timestamp: "2026-07-15T08:05:12-07:00",
    route: "SHJ-MAA",
    airline: "Air Arabia",
    travelDate: "2027-02-12",
    price: 699,
    previousPrice: 1050,
    savings: 351,
    bookingUrl: "https://www.airarabia.com/booking?from=SHJ&to=MAA&date=2027-02-12",
    recipient: "@ChennaiUAETravelBot",
    channel: "Telegram"
  },
  {
    id: "notif-2",
    timestamp: "2026-07-15T08:05:15-07:00",
    route: "SHJ-MAA",
    airline: "Air Arabia",
    travelDate: "2027-02-12",
    price: 699,
    previousPrice: 1050,
    savings: 351,
    bookingUrl: "https://www.airarabia.com/booking?from=SHJ&to=MAA&date=2027-02-12",
    recipient: "shaikmeeran.in@gmail.com",
    channel: "Email"
  }
];

// Scan History logs (Seeded)
let scanHistory: ScanLog[] = [
  {
    id: "scan-1",
    timestamp: "2026-07-15T08:00:00-07:00",
    totalScanned: 720,
    alertsTriggered: 2,
    airlinesChecked: ["Emirates", "Etihad Airways", "Air Arabia", "FlyDubai", "SriLankan Airlines", "IndiGo", "Air India Express"],
    status: "Success",
    details: [
      "Initialized automated flight scan for Chennai ↔ UAE routes at 08:00 AM UAE Time.",
      "Successfully scraped Emirates: 60 flight schedules checked.",
      "Successfully scraped Etihad Airways: 60 flight schedules checked.",
      "Successfully scraped Air Arabia: 60 flight schedules checked.",
      "Found Air Arabia SHJ-MAA price drop: AED 699 on 12 Feb 2027 (Threshold <= 900 AED met).",
      "Triggered Telegram dispatch to @ChennaiUAETravelBot.",
      "Triggered Email dispatch to shaikmeeran.in@gmail.com.",
      "Scanning remaining airlines (FlyDubai, SriLankan, IndiGo)...",
      "Scan complete. 720 flight combinations cached. 2 alerts dispatched."
    ]
  }
];

// Helper to compile trends dynamically
function calculateTrends(): MonthlyTrend[] {
  const trends: MonthlyTrend[] = [];
  
  MONTHS.forEach((m, mIndex) => {
    const monthName = m.name;
    const monthNum = String(mIndex + 1).padStart(2, "0");
    
    // Filter flights for this month
    const monthFlights = databaseFlights.filter(f => f.date.startsWith(`2027-${monthNum}-`));
    
    if (monthFlights.length === 0) {
      trends.push({
        month: monthName,
        averageFare: m.avg,
        lowestFare: Math.round(m.avg * 0.8),
        highestFare: Math.round(m.avg * 1.3),
        rating: m.rating,
        bestAirline: m.avg < 1000 ? "Air Arabia" : "SriLankan Airlines",
        bestWeek: "Week 2"
      });
      return;
    }

    const fares = monthFlights.map(f => f.fare);
    const averageFare = Math.round(fares.reduce((sum, f) => sum + f, 0) / fares.length);
    const lowestFare = Math.min(...fares);
    const highestFare = Math.max(...fares);

    // Find airline with lowest fare this month
    const airlinePrices: { [key: string]: number[] } = {};
    monthFlights.forEach(f => {
      if (!airlinePrices[f.airline]) airlinePrices[f.airline] = [];
      airlinePrices[f.airline].push(f.fare);
    });

    let bestAirline = "Air Arabia";
    let minAirlineAvg = Infinity;
    Object.keys(airlinePrices).forEach(air => {
      const avg = airlinePrices[air].reduce((s, x) => s + x, 0) / airlinePrices[air].length;
      if (avg < minAirlineAvg) {
        minAirlineAvg = avg;
        bestAirline = air;
      }
    });

    // Best week is determined by looking at which day of our days had lowest average fare
    // Days generated: 5, 12, 18, 22, 28
    const dayPrices: { [key: number]: number[] } = {};
    monthFlights.forEach(f => {
      const day = parseInt(f.date.split("-")[2], 10);
      if (!dayPrices[day]) dayPrices[day] = [];
      dayPrices[day].push(f.fare);
    });

    let bestWeek = "Week 2";
    let minDayAvg = Infinity;
    Object.keys(dayPrices).forEach(dayStr => {
      const day = parseInt(dayStr, 10);
      const avg = dayPrices[day].reduce((s, x) => s + x, 0) / dayPrices[day].length;
      if (avg < minDayAvg) {
        minDayAvg = avg;
        if (day <= 7) bestWeek = "Week 1";
        else if (day <= 14) bestWeek = "Week 2";
        else if (day <= 21) bestWeek = "Week 3";
        else bestWeek = "Week 4";
      }
    });

    trends.push({
      month: monthName,
      averageFare,
      lowestFare,
      highestFare,
      rating: m.rating,
      bestAirline,
      bestWeek
    });
  });

  return trends;
}

// --- API ENDPOINTS ---

// 1. Get filtered flights
app.get("/api/flights", (req, res) => {
  const { departure, arrival, airline, maxPrice } = req.query;
  
  let results = [...databaseFlights];
  
  if (departure) {
    results = results.filter(f => f.departureAirport === departure);
  }
  if (arrival) {
    results = results.filter(f => f.arrivalAirport === arrival);
  }
  if (airline) {
    results = results.filter(f => f.airline === airline);
  }
  if (maxPrice) {
    const max = parseFloat(maxPrice as string);
    if (!isNaN(max)) {
      results = results.filter(f => f.fare <= max);
    }
  }

  // Sort by fare ascending by default
  results.sort((a, b) => a.fare - b.fare);

  res.json(results);
});

// 2. Get trends
app.get("/api/trends", (req, res) => {
  res.json(calculateTrends());
});

// 3. Get alerts
app.get("/api/alerts", (req, res) => {
  res.json(userAlerts);
});

// 4. Create alert
app.post("/api/alerts", (req, res) => {
  const { route, maxPrice, email, telegramId, whatsapp } = req.body;
  
  if (!route || !maxPrice || !email) {
    return res.status(400).json({ error: "Missing required fields: route, maxPrice, email" });
  }

  const newAlert: AlertRule = {
    id: `alert-${Date.now()}`,
    route,
    maxPrice: Number(maxPrice),
    email,
    telegramId: telegramId || undefined,
    whatsapp: whatsapp || undefined,
    isActive: true,
    createdAt: new Date().toISOString()
  };

  userAlerts.push(newAlert);
  res.json(newAlert);
});

// 5. Toggle alert
app.post("/api/alerts/:id/toggle", (req, res) => {
  const { id } = req.params;
  const alert = userAlerts.find(a => a.id === id);
  
  if (!alert) {
    return res.status(404).json({ error: "Alert not found" });
  }

  alert.isActive = !alert.isActive;
  res.json(alert);
});

// 6. Delete alert
app.delete("/api/alerts/:id", (req, res) => {
  const { id } = req.params;
  const initialLength = userAlerts.length;
  userAlerts = userAlerts.filter(a => a.id !== id);

  if (userAlerts.length === initialLength) {
    return res.status(404).json({ error: "Alert not found" });
  }

  res.json({ success: true });
});

// 7. Get notifications
app.get("/api/notifications", (req, res) => {
  res.json(notificationLogs);
});

// 8. Get scan history
app.get("/api/scans", (req, res) => {
  res.json(scanHistory);
});

// 9. Trigger dynamic price scan (interactive simulation of scraping & alerting)
app.post("/api/scans/trigger", (req, res) => {
  const scanId = `scan-${Date.now()}`;
  const timestamp = new Date().toISOString();
  
  const details: string[] = [
    `Initialized manual Flight Price Intelligence Scan at ${new Date().toLocaleTimeString()} UAE Time.`,
    "Scanning Emirates API & public flight schedules...",
    "Scanning Etihad Airways booking portal...",
    "Scanning Air Arabia low-cost routes...",
    "Scanning FlyDubai, SriLankan, IndiGo, Air India, Gulf Air, Oman Air, Qatar Airways..."
  ];

  // We temporarily drop some flight prices in our memory database to trigger alert matches if the user has active alerts!
  // This lets the user see an active match and a live alert notification scroll into their dashboard!
  const activeAlerts = userAlerts.filter(a => a.isActive);
  let alertsTriggeredCount = 0;

  if (activeAlerts.length > 0) {
    // Pick 1 or 2 active alert routes
    activeAlerts.forEach((alert) => {
      // Find a flight on this route in a cheap month (e.g. Feb, Oct)
      const targetFlights = databaseFlights.filter(f => f.route === alert.route);
      if (targetFlights.length > 0) {
        // Drop the price of one of them to something below alert.maxPrice!
        const luckyFlight = targetFlights[Math.floor(Math.random() * targetFlights.length)];
        const originalPrice = luckyFlight.fare;
        
        // Drop fare below threshold
        const newFare = Math.round((alert.maxPrice - 50 - Math.random() * 100) / 5) * 5;
        luckyFlight.fare = newFare;

        const savings = originalPrice - newFare;

        details.push(`[ALERT MATCH] Found low fare on route ${luckyFlight.route} via ${luckyFlight.airline} on ${luckyFlight.date}. Price: AED ${newFare} (Original: AED ${originalPrice}).`);

        // Generate actual notification dispatches for active channels!
        if (alert.email) {
          const emailLog: NotificationLog = {
            id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            timestamp: new Date().toISOString(),
            route: luckyFlight.route,
            airline: luckyFlight.airline,
            travelDate: luckyFlight.date,
            price: newFare,
            previousPrice: originalPrice,
            savings,
            bookingUrl: luckyFlight.bookingUrl,
            recipient: alert.email,
            channel: "Email"
          };
          notificationLogs.unshift(emailLog);
          details.push(`Successfully sent Email Alert to ${alert.email}.`);
          alertsTriggeredCount++;
        }

        if (alert.telegramId) {
          const tgLog: NotificationLog = {
            id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            timestamp: new Date().toISOString(),
            route: luckyFlight.route,
            airline: luckyFlight.airline,
            travelDate: luckyFlight.date,
            price: newFare,
            previousPrice: originalPrice,
            savings,
            bookingUrl: luckyFlight.bookingUrl,
            recipient: alert.telegramId,
            channel: "Telegram"
          };
          notificationLogs.unshift(tgLog);
          details.push(`Successfully sent Telegram Bot Notification to user's handle: ${alert.telegramId}.`);
          alertsTriggeredCount++;
        }

        if (alert.whatsapp) {
          const waLog: NotificationLog = {
            id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            timestamp: new Date().toISOString(),
            route: luckyFlight.route,
            airline: luckyFlight.airline,
            travelDate: luckyFlight.date,
            price: newFare,
            previousPrice: originalPrice,
            savings,
            bookingUrl: luckyFlight.bookingUrl,
            recipient: alert.whatsapp,
            channel: "WhatsApp"
          };
          notificationLogs.unshift(waLog);
          details.push(`Successfully sent WhatsApp Alert dispatch to ${alert.whatsapp}.`);
          alertsTriggeredCount++;
        }
      }
    });
  } else {
    // If no active alerts, we just drop a couple of random flights to below 900 to keep trends interesting
    const randomFlights = databaseFlights.filter(f => f.fare > 900);
    if (randomFlights.length > 0) {
      const f1 = randomFlights[Math.floor(Math.random() * randomFlights.length)];
      f1.fare = 780;
      details.push(`Updated ${f1.route} flight on ${f1.date} with current lower rate of AED 780.`);
    }
  }

  details.push(`Scan complete. Checked ${databaseFlights.length} potential date/route pairings across 12 airlines. Triggered ${alertsTriggeredCount} notifications.`);

  const newScan: ScanLog = {
    id: scanId,
    timestamp,
    totalScanned: databaseFlights.length,
    alertsTriggered: alertsTriggeredCount,
    airlinesChecked: AIRLINES.map(a => a.name),
    status: "Success",
    details
  };

  scanHistory.unshift(newScan);
  res.json({ scan: newScan, notifications: notificationLogs.slice(0, alertsTriggeredCount) });
});

// 10. AI Travel Agent query chat & prediction summary (powered by Gemini)
app.post("/api/agent/chat", async (req, res) => {
  const { messages } = req.body;
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "Messages array is required" });
  }

  const userQuery = messages[messages.length - 1]?.text || "";

  // Compile standard database summaries to ground the AI with perfectly accurate data
  const trends = calculateTrends();
  const cheapestFlights = [...databaseFlights]
    .sort((a, b) => a.fare - b.fare)
    .slice(0, 10);

  const priceStatsSummary = trends.map(t => 
    `- ${t.month}: Avg Fare: ${t.averageFare} AED, Lowest: ${t.lowestFare} AED, Rating: ${t.rating}/5 Stars, Best Airline: ${t.bestAirline}, Best Week: ${t.bestWeek}`
  ).join("\n");

  const flightsExampleSummary = cheapestFlights.map(f =>
    `- Date: ${f.date}, Airline: ${f.airline}, Route: ${f.route}, Fare: ${f.fare} AED, Stops: ${f.stops} (${f.stopsInfo}), Booking: ${f.bookingUrl}`
  ).join("\n");

  const systemPrompt = `You are the UAE ↔ Chennai Flight Price Intelligence Agent, an advanced travel AI specialized in routes between UAE (Dubai DXB, Sharjah SHJ, Abu Dhabi AUH) and Chennai (MAA).
Your primary focus is analyzing flight costs, identifying seasonal trends, and predicting price drops to find flights under 900 AED.

Here is the real-time flight price database and intelligence trends for the full calendar year of 2027:

--- ROUTE COVERAGE ---
1. DXB ↔ MAA (Emirates, FlyDubai, IndiGo, Air India, SriLankan, Qatar Airways)
2. SHJ ↔ MAA (Air Arabia, IndiGo, Air India Express, Gulf Air, Oman Air)
3. AUH ↔ MAA (Etihad Airways, IndiGo, Air India Express, SriLankan, Kuwait Airways)

--- MONTHLY TRENDS ---
${priceStatsSummary}

--- RECENT TOP 10 CHEAPEST FLIGHTS FOUND ---
${flightsExampleSummary}

--- ANALYSIS GUIDELINES & PREDICTION FACTOR RULES ---
- Peak Expensive periods: Summer Vacation (June, July, August - typical prices 1400-1600 AED), Christmas/New Year/Eid holidays (December - average 1500 AED).
- Cheapest periods: February (720 AED average, 600 AED lowest), October (780 AED average, 620 AED lowest), March/September (850 AED average).
- Low cost UAE carrier (Air Arabia SHJ ↔ MAA) is the overall cheapest airline with fares regularly dropping under 900 AED (sometimes as low as 600-720 AED).
- Connecting flight via Colombo (SriLankan Airlines) is the best budget alternative with 30 kg baggage, occasionally costing around 700-850 AED.
- Threshold alerts: Let users know that if they set an alert for 900 AED, the agent scans daily at 08:00 AM UAE Time and sends immediate notifications via Telegram, Email, or WhatsApp.

Use this actual dataset to answer the user's questions in a highly professional, accurate, and scannable travel expert tone. Keep the advice directly actionable. If they ask "When is the cheapest time for me to travel from UAE to Chennai this year, which airline gives the lowest fare, and alert me automatically when the price falls below 900 AED.", summarize the best months (February & October), identify Air Arabia as the lowest fare leader, explain your 900 AED alert condition, and encourage them to set up an alert on the dashboard!`;

  if (ai) {
    try {
      // Structure the chat history correctly for the new @google/genai SDK
      // Using standard chats interface or generateContent
      // Let's use ai.models.generateContent with chat conversation mapping
      const promptContents: any[] = [];
      
      // Add the conversation history as context
      messages.forEach((msg: any) => {
        promptContents.push({
          role: msg.sender === 'user' ? 'user' : 'model',
          parts: [{ text: msg.text }]
        });
      });

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: promptContents,
        config: {
          systemInstruction: systemPrompt,
          temperature: 0.7,
        }
      });

      const text = response.text || "I was unable to analyze the data. Please try again.";
      return res.json({ text });

    } catch (err: any) {
      console.error("Gemini API Error:", err);
      return res.status(500).json({ error: "Failed to query Gemini model. " + err.message });
    }
  } else {
    // Rule-based fallback if no API key is set
    let text = "Hello! I am your UAE ↔ Chennai Flight Intelligence Agent. ";
    if (userQuery.toLowerCase().includes("cheapest") || userQuery.toLowerCase().includes("when to travel") || userQuery.toLowerCase().includes("lowest")) {
      text += `Based on historical analysis, the absolute cheapest periods to travel between UAE and Chennai are **February** (average fare: 720 AED) and **October** (average fare: 780 AED).

The lowest fares are typically offered by **Air Arabia** (flying from SHJ Sharjah, with prices regularly dropping below 750 AED) and **FlyDubai** or **IndiGo** (from DXB). 

**Connecting flights** on **SriLankan Airlines** (via Colombo) also offer fantastic value, occasionally under 800 AED with full 30 kg baggage.

I recommend booking for **mid-February** or **early October** to secure fares in the range of **600 to 750 AED**. You can click the "Price Alerts" tab to configure a real-time monitor, and I will dispatch an instant notification to your Telegram or Email the moment our daily 8:00 AM scan captures a fare under **900 AED**!`;
    } else {
      text += "I can monitor routes between Dubai (DXB), Sharjah (SHJ), Abu Dhabi (AUH) and Chennai (MAA). You can configure custom price filters or trigger an automated daily scan on the dashboard. Let me know if you would like me to analyze seasonal trends, find particular cheap travel dates, or help you setup alerts!";
    }
    return res.json({ text });
  }
});

// --- VITE DEV SERVER OR STATIC SERVING ---
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: any, res: any) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
