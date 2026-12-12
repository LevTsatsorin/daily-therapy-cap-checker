import type { FC } from 'react'

import type { DayResult } from '@/daily-cap'
import { daysCsv, daysCsvFileName } from '@/report/csv'

import { downloadButton } from '@/report/styles/DownloadButton.css'

// The byte-order mark makes Excel read the file as UTF-8.
const BYTE_ORDER_MARK = '﻿'

const download = (days: readonly DayResult[]) => {
  const url = URL.createObjectURL(new Blob([BYTE_ORDER_MARK, daysCsv(days)], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = daysCsvFileName(days)
  link.click()
  setTimeout(() => URL.revokeObjectURL(url))
}

type DownloadButtonProps = { days: readonly DayResult[] }

export const DownloadButton: FC<DownloadButtonProps> = ({ days }) => (
  <button type="button" className={downloadButton} onClick={() => download(days)}>
    Download CSV
  </button>
)
