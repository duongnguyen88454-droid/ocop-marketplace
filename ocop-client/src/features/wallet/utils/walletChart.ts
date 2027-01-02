import type { ChartConfig } from '@/components/ui/chart'
import { bucketLabels } from './walletFormat'

export const balanceConfig = {
  AVAILABLE: { label: bucketLabels.AVAILABLE, color: '#238052' },
  ESCROW: { label: bucketLabels.ESCROW, color: '#DC9228' },
} satisfies ChartConfig

export const balanceKeys = ['AVAILABLE', 'ESCROW'] as const
