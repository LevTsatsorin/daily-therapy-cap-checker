export const SERVICE = {
  directTherapy: 'Direct therapy',
  supervision: 'Supervision',
  groupSession: 'Group session',
  parentTraining: 'Parent training',
} as const

export type Service = (typeof SERVICE)[keyof typeof SERVICE]

export const SERVICES: readonly Service[] = Object.values(SERVICE)

export const MINUTES_PER_HOUR = 60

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
