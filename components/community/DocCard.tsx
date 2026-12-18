import type { ReactNode } from 'react'
import { AppLink } from './AppLink'
import { LogoLine } from './LogoLine'
import { StatusMark } from './StatusMark'

type Props = {
  title: string
  desc: string
  icon: ReactNode
  // Waiting status at the bottom right, led by the status mark of the app
  // ("Coming soon" on Labs)
  status?: string
  // Bullet list at the bottom, each led by a logo line in the card colour
  tags?: string[]
  // Small line under the title row, e.g. "Caso 01"
  kicker?: string
  // Without href the card is plain text and shows no arrow
  href?: string
  external?: boolean
  // Extra classes, e.g. the docs section colour or the "soon" state
  className?: string
}

// Same design as the Home cards of the dashAI app and the documentation home:
// icon tile, title and three logo lines on top, the description, then bullets
// and the arrow. Used by the home docs section and the Labs catalog; styles
// live under .hm-doc in globals.css.
export function DocCard({ title, desc, icon, status, tags, kicker, href, external, className }: Props) {
  const classes = `hm-doc${className ? ` ${className}` : ''}`
  const body = (
    <>
      <span className="hm-doc-top">
        <span className="hm-doc-icon">{icon}</span>
        <span className="hm-doc-title">{title}</span>
        <span className="hm-doc-lines">
          <LogoLine />
          <LogoLine />
          <LogoLine />
        </span>
      </span>
      {kicker && <span className="hm-doc-meta lab-code">{kicker}</span>}
      <span className="hm-doc-desc">{desc}</span>
      {((tags && tags.length > 0) || href || status) && (
        <span className="hm-doc-foot">
          <span className="hm-doc-tags">
            {tags?.map((tg) => (
              <span key={tg} className="hm-doc-bullet">
                <LogoLine />
                {tg}
              </span>
            ))}
          </span>
          {status && (
            <span className="hm-doc-status">
              <StatusMark state="waiting" />
              {status}
            </span>
          )}
          {href && (
            <svg className="hm-doc-arrow" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          )}
        </span>
      )}
    </>
  )

  if (!href) return <div className={classes}>{body}</div>
  return (
    <AppLink className={classes} href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      {body}
    </AppLink>
  )
}
