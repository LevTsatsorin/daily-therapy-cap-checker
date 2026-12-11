import type { CapRule } from '../daily-cap'

const dateFormat = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
const dollarsNoZeroCents = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', trailingZeroDisplay: 'stripIfInteger' })
const list = new Intl.ListFormat('en', { type: 'conjunction' })

export const formatDuration = (minutes: number): string => {
  const hours = Math.floor(minutes / 60)
  const min = minutes % 60
  if (hours === 0) return `${min} min`
  return min === 0 ? `${hours} h` : `${hours} h ${min} min`
}

export const formatAmount = (cents: number): string => dollars.format(cents / 100)

export const formatDate = (isoDate: string): string => dateFormat.format(new Date(`${isoDate}T00:00:00Z`)).replace(',', '')

export const ruleStatement = (rules: Readonly<Record<string, CapRule>>, rateCentsPerHour: number): string[] => {
  const groups = new Map<string, { plans: string[]; rule: CapRule }>()
  for (const [plan, rule] of Object.entries(rules)) {
    const key = `${rule.capMinutes} ${rule.countedServices.join('|')}`
    const group = groups.get(key) ?? { plans: [], rule }
    group.plans.push(plan)
    groups.set(key, group)
  }
  const capped = [...groups.values()].filter((group) => group.rule.capMinutes !== null)
  const uncapped = [...groups.values()].filter((group) => group.rule.capMinutes === null).flatMap((group) => group.plans)
  const sentences: string[] = []
  for (const { plans, rule } of capped) {
    const one = plans.length === 1
    sentences.push(
      `${list.format(plans)} ${one ? 'has' : 'have'} a daily cap of ${formatDuration(rule.capMinutes ?? 0)}: the most therapy time the plan pays for one client on one date.`,
      `On ${one ? 'this plan' : 'these plans'} only ${list.format(rule.countedServices)} ${rule.countedServices.length === 1 ? 'counts' : 'count'} toward the daily cap.`,
    )
  }
  if (capped.some((group) => group.rule.countedServices.includes('Supervision'))) {
    sentences.push('Each session counts in full, so a supervisor’s time inside a therapist’s session counts as well.')
  }
  sentences.push('Cancelled sessions do not count.')
  if (uncapped.length > 0) {
    sentences.push(
      `${list.format(uncapped)} ${uncapped.length === 1 ? 'has' : 'have'} no daily cap, so client-days on ${uncapped.length === 1 ? 'it' : 'them'} are never listed, however long.`,
    )
  }
  const rate = dollarsNoZeroCents.format(rateCentsPerHour / 100)
  sentences.push(`Time over the cap is valued at the hourly rate, ${rate} an hour.`)
  return sentences
}

export const supervisionNote = (rules: Readonly<Record<string, CapRule>>): string | null => {
  const capped = Object.entries(rules).filter(([, rule]) => rule.capMinutes !== null)
  const plans = capped.filter(([, rule]) => rule.countedServices.includes('Supervision')).map(([plan]) => plan)
  if (plans.length === 0) return null
  const where = plans.length === capped.length ? 'On plans with a daily cap' : `On ${list.format(plans)}`
  return `${where}, a supervisor’s time inside a therapist’s session counts on top of the therapist’s time, so a client-day can count more hours than passed on the clock.`
}
