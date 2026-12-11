export const SERVICES = ['Direct therapy', 'Supervision', 'Group session', 'Parent training'] as const

export type Service = (typeof SERVICES)[number]

export type Session = {
  sessionId: string
  date: string
  clientId: string
  plan: string
  service: Service
  providerId: string
  providerRole: string
  start: number
  end: number
  status: string
}
