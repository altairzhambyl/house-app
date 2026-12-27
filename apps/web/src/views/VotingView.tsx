import { IconCheck } from '../components/icons'
import { useMemo, useState, type CSSProperties } from 'react'
import { Badge, Card, SectionHeader } from '../components/ui'
import { useLocale, useLocalize, useT } from '../i18n'
import type { Tone } from '../lib/format'
import { MOCK_VOTES, type VoteChoice, type VoteStatus } from '../mock/data'
import { m } from './VotingView.i18n'

const STATUS_TONE: Record<VoteStatus, Tone> = { open: 'green', closed: 'gray' }
const CHOICES: readonly VoteChoice[] = ['yes', 'no', 'abstain']
const BAR_COLOR: Record<VoteChoice, string> = { yes: 'bg-success-solid', no: 'bg-danger-solid', abstain: 'bg-neutral-solid' }
const BUTTON_CLS: Record<VoteChoice, string> = {
  yes: 'border-success-line text-success-ink hover:bg-success-soft',
  no: 'border-danger-line text-danger-ink hover:bg-danger-soft',
  abstain: 'border-neutral-line text-neutral-ink hover:bg-neutral-soft',
}
const VOTE_BTN = 'px-3 py-1.5 rounded-md text-xs font-semibold border shadow-thumb transition-[background-color,border-color,scale] duration-150 active:scale-[0.97]'

// voting
export function VotingView() {
  const t = useT(m)
  const L = useLocalize()
  const { formatDate, formatNumber, locale } = useLocale()
  const percent = useMemo(() => new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 0 }), [locale])
  const [votes, setVotes] = useState(MOCK_VOTES)

  function vote(id: number, choice: VoteChoice) {
    setVotes(vs => vs.map(v => v.id === id ? { ...v, voted: true, myVote: choice, [choice]: v[choice] + 1 } : v))
  }

  return (
    <div>
      <SectionHeader demo title={t('title')} sub={t('sub')} />
      <div className="stagger grid grid-cols-1 gap-4 xl:grid-cols-2">
        {votes.map(v => {
          const share = (n: number) => (v.total > 0 ? n / v.total : 0)
          return (
            <Card key={v.id} className="p-5">
              <div className="flex items-start justify-between gap-3 mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Badge label={t(`status_${v.status}`)} tone={STATUS_TONE[v.status]} />
                    <span className="text-[11px] font-mono text-muted-foreground tabular-nums">{t('deadline', { date: formatDate(v.deadline) })}</span>
                  </div>
                  <h3 className="font-semibold text-primary break-words">{L(v.title)}</h3>
                </div>
              </div>

              {/* Vote bars */}
              <div className="space-y-2 mb-4">
                {CHOICES.map(key => {
                  const n = v[key]
                  return (
                    <div key={key} className="flex items-center gap-3">
                      <span className="text-xs text-muted-foreground w-28 shrink-0">{t(`tally_${key}`)}</span>
                      <div className="flex-1 bg-background rounded-full h-2 overflow-hidden" aria-hidden="true">
                        <div className={`bar h-2 rounded-full ${BAR_COLOR[key]}`} style={{ '--share': share(n) } as CSSProperties} />
                      </div>
                      <span className="text-xs font-mono text-muted-foreground w-20 shrink-0 text-right tabular-nums whitespace-nowrap">
                        {t('barCount', { count: formatNumber(n), pct: percent.format(share(n)) })}
                      </span>
                    </div>
                  )
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-mono text-muted-foreground tabular-nums">
                  {t('turnout', { voted: formatNumber(v.yes + v.no + v.abstain), total: formatNumber(v.total) })}
                </span>
                {v.status === 'open' && !v.voted && (
                  <div className="flex flex-wrap gap-2">
                    {CHOICES.map(c => (
                      <button key={c} onClick={() => vote(v.id, c)}
                        className={`${VOTE_BTN} ${BUTTON_CLS[c]}`}
                      >{t(`choice_${c}`)}</button>
                    ))}
                  </div>
                )}
                {v.voted && v.myVote && (
                  <span className="inline-flex items-center gap-1 text-xs text-success-ink font-medium"><IconCheck width={14} height={14} className="shrink-0" />{t(`youVoted_${v.myVote}`)}</span>
                )}
              </div>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
