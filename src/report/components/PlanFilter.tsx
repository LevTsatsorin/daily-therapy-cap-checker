import styles from '../styles/PlanFilter.module.css'

export const ALL_PLANS = ''

type PlanFilterProps = { plans: readonly string[]; selected: string; onChange: (plan: string) => void }

export const PlanFilter = ({ plans, selected, onChange }: PlanFilterProps) => (
  <div className={styles.planFilter}>
    <label htmlFor="plan">Plan</label>
    <select id="plan" className={styles.select} value={selected} onChange={(event) => onChange(event.target.value)}>
      <option value={ALL_PLANS}>All plans</option>
      {plans.map((plan) => (
        <option key={plan} value={plan}>
          {plan}
        </option>
      ))}
    </select>
  </div>
)
