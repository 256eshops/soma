'use client'
import {Analytics} from '@vercel/analytics/next'
import {sanitizeAnalyticsEvent} from '../lib/analytics.mjs'

export default function SomaAnalytics(){
 return <Analytics beforeSend={sanitizeAnalyticsEvent}/>
}
