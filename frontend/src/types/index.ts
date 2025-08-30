export interface Well {
  id: string;
  name: string;
  depth: number;
  location: string;
  status: string;
}

export interface DrillingDataPoint {
  depth: number;
  sh: number;    // Shale percentage
  ss: number;    // Sandstone percentage
  ls: number;    // Limestone percentage
  dol: number;   // Dolomite percentage
  anh: number;   // Anhydrite percentage
  coal: number;  // Coal percentage
  salt: number;  // Salt percentage
  dt: number;    // Delta Time
  gr: number;    // Gamma Ray
}

export interface ChatMessage {
  id: string;
  content: string;
  isUser: boolean;
  timestamp: Date;
}

export interface UploadResponse {
  message: string;
  filename: string;
  dataPoints: number;
  data: DrillingDataPoint[];
}
