export interface Flight {
  id: string;
  date: string; // ISO string or simple YYYY-MM-DD
  airline: string;
  departureAirport: string; // DXB, SHJ, AUH, MAA
  arrivalAirport: string; // DXB, SHJ, AUH, MAA
  route: string; // e.g. "DXB-MAA"
  departureTime: string; // e.g. "08:15"
  arrivalTime: string; // e.g. "13:45"
  stops: number; // 0 for direct, 1, 2
  stopsInfo?: string; // e.g., "Direct", "1 Stop via CMB"
  baggageAllowance: string; // e.g. "30 kg" or "7 kg Cabin only"
  fare: number; // in AED
  currency: string; // Always "AED" or converted
  fareClass: string; // Economy, Business
  bookingUrl: string;
}

export interface MonthlyTrend {
  month: string; // January, February, etc.
  averageFare: number;
  lowestFare: number;
  highestFare: number;
  rating: number; // 1 to 5 stars
  bestAirline: string;
  bestWeek: string; // e.g., "Week 2"
}

export interface AlertRule {
  id: string;
  route: string; // "DXB-MAA", "SHJ-MAA", "AUH-MAA", "MAA-DXB", "MAA-SHJ", "MAA-AUH", "ALL"
  maxPrice: number; // threshold in AED (default 900)
  email: string;
  whatsapp?: string;
  telegramId?: string;
  isActive: boolean;
  createdAt: string;
}

export interface NotificationLog {
  id: string;
  timestamp: string;
  route: string;
  airline: string;
  travelDate: string;
  price: number;
  previousPrice: number;
  savings: number;
  bookingUrl: string;
  recipient: string;
  channel: 'Email' | 'WhatsApp' | 'Telegram';
}

export interface ScanLog {
  id: string;
  timestamp: string;
  totalScanned: number;
  alertsTriggered: number;
  airlinesChecked: string[];
  status: 'Success' | 'Running' | 'Failed';
  details: string[]; // step-by-step logs of websites hit
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'agent';
  text: string;
  timestamp: string;
}

export interface PredictionSummary {
  bestMonth: string;
  bestDates: string;
  expectedFareRange: string;
  confidence: number; // e.g. 87
  analysisText: string;
}
