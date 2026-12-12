import { describe, expect, it } from 'vitest'

import { parseCsv } from '@/sessions/csv'

const HEADER = 'session_id,date,client_id,plan,service,provider_id,provider_role,start_time,end_time,status'
const ROW = 'S-00001,2026-11-02,C-002,Pecan Valley Care,Direct therapy,T-19,Therapist,08:00,15:30,Completed'
const FIELDS = {
  session_id: 'S-00001',
  date: '2026-11-02',
  client_id: 'C-002',
  plan: 'Pecan Valley Care',
  service: 'Direct therapy',
  provider_id: 'T-19',
  provider_role: 'Therapist',
  start_time: '08:00',
  end_time: '15:30',
  status: 'Completed',
}

describe('parseCsv', () => {
  it('reads a schedule export into the header and one record per row', () => {
    expect(parseCsv(`${HEADER}\n${ROW}\n`)).toEqual({ header: HEADER.split(','), rows: [FIELDS] })
  })

  it('reads quoted fields, including commas and escaped quotes inside them', () => {
    const row = '"S-00001",2026-11-02,C-002,"Pecan Valley Care, ""Gold""",Direct therapy,T-19,Therapist,08:00,15:30,""'
    expect(parseCsv(`${HEADER}\n${row}`).rows).toEqual([{ ...FIELDS, plan: 'Pecan Valley Care, "Gold"', status: '' }])
  })

  it('reads CRLF line endings', () => {
    expect(parseCsv(`${HEADER}\r\n${ROW}\r\n${ROW}\r\n`)).toEqual({ header: HEADER.split(','), rows: [FIELDS, FIELDS] })
  })

  it('ignores a byte-order mark before the header', () => {
    expect(parseCsv(`\uFEFF${HEADER}\n${ROW}`).rows).toEqual([FIELDS])
  })

  it('finds columns by header name when they are reordered', () => {
    const header = 'status,end_time,start_time,provider_role,provider_id,service,plan,client_id,date,session_id'
    const row = 'Completed,15:30,08:00,Therapist,T-19,Direct therapy,Pecan Valley Care,C-002,2026-11-02,S-00001'
    expect(parseCsv(`${header}\n${row}`).rows).toEqual([FIELDS])
  })

  it('gives null for a line with no values, at its position, so later records keep their line', () => {
    expect(parseCsv(`${HEADER}\n${ROW}\n\n , ,\n${ROW}\n`).rows).toEqual([FIELDS, null, null, FIELDS])
  })

  it('reads the named columns when extra columns are present', () => {
    const header = HEADER.replace(',plan,', ',location,plan,') + ',notes'
    const row = ROW.replace(',Pecan Valley Care,', ',Clinic A,Pecan Valley Care,') + ',"late start, parent called"'
    expect(parseCsv(`${header}\n${row}`).rows).toEqual([
      { ...FIELDS, location: 'Clinic A', notes: 'late start, parent called' },
    ])
  })
})
