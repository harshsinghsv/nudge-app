// NUDGE: Central API client — all network calls go through here, never directly in components.
import axios from 'axios'

const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8000'

// ── Shared Types ─────────────────────────────────────────────────────────────

export interface OfferPayload {
  offer_id: string
  merchant_name: string
  distance_m: number
  headline: string
  body: string
  discount_pct: number
  expires_minutes: number
  tone: 'warm' | 'energetic' | 'calm'
}

export interface MerchantRule {
  merchant_id: string
  merchant_name: string
  max_discount_pct: number
  trigger_density_pct: number
  active_hours_start: string
  active_hours_end: string
  goal: 'fill_quiet' | 'move_item' | 'footfall'
}

export interface ContextState {
  weather: {
    temp_c: number
    condition: string
  }
  payone_density_pct: number
  merchant_id: string
  merchant_name: string
  distance_m: number
  timestamp: string
}

export interface RedemptionToken {
  token: string
  qr_value: string
  offer_id: string
  expires_at: string
  status: 'pending' | 'redeemed' | 'expired'
}

// ── API Client ────────────────────────────────────────────────────────────────

export const api = {
  getContext: () =>
    axios.get<ContextState>(`${BASE_URL}/api/context`),

  generateOffer: (data: ContextState) =>
    axios.post<OfferPayload>(`${BASE_URL}/api/generate-offer`, data),

  redeem: (offer_id: string) =>
    axios.post<RedemptionToken>(`${BASE_URL}/api/redeem`, { offer_id }),

  getTokenStatus: (token: string) =>
    axios.get<RedemptionToken>(`${BASE_URL}/api/token-status/${token}`),
}
