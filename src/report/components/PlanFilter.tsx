import type { FC } from 'react'

import { LABEL } from '@/report/format'

import { planFilter, select } from '@/report/styles/PlanFilter.css'

export const ALL_PLANS = ''
const SELECT_ID = 'plan'

type PlanFilterProps = { plans: readonly string[]; selected: string; onChange: (plan: string) => void }

export const PlanFilter: FC<PlanFilterProps> = ({ plans, selected, onChange }) => (
  <div className={planFilter}>
    <label htmlFor={SELECT_ID}>{LABEL.plan}</label>
    <select id={SELECT_ID} className={select} value={selected} onChange={(event) => onChange(event.target.value)}>
      <option value={ALL_PLANS}>All plans</option>
      {plans.map((plan) => (
        <option key={plan} value={plan}>
          {plan}
        </option>
      ))}
    </select>
  </div>
)
