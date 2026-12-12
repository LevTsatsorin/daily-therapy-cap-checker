import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import { Report } from '@/report'
import sampleData from '@data/sessions.csv?raw'

const root = document.getElementById('root')
if (!root) throw new Error('#root not found')

createRoot(root).render(
  <StrictMode>
    <Report sampleData={sampleData} />
  </StrictMode>,
)
