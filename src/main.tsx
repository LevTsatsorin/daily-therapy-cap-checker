/// <reference types="vite/client" />
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import sampleData from '../data/sessions.csv?raw'
import { Report } from './report'

const root = document.getElementById('root')
if (!root) throw new Error('#root not found')

createRoot(root).render(
  <StrictMode>
    <Report sampleData={sampleData} />
  </StrictMode>,
)
