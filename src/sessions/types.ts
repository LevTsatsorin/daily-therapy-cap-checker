export type Service = 'Direct therapy' | 'Supervision' | 'Group session' | 'Parent training'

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
