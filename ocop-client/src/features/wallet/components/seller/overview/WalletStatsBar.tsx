import { Clock3, Wallet } from 'lucide-react'
import { Card } from '@/components/ui/card'
import type { SellerWallet } from '../../../types/wallet.types'
import { formatMoney } from '../../../utils/walletFormat'

export function WalletStatsBar({ wallet }: { wallet: SellerWallet }) {
  return (
    <>
      <Card className="relative isolate justify-between gap-3 bg-linear-to-br from-[#216739] to-[#10432d] p-5 text-white shadow-xs ring-0">
        <svg
          aria-hidden="true"
          className="absolute right-0 bottom-0 -z-10 h-32 w-full"
          viewBox="0 0 360 140"
          preserveAspectRatio="xMaxYMax slice"
        >
          <circle cx="314" cy="67" r="27" fill="#ffe3a0" opacity=".32" />
          <path
            fill="#a7d57b"
            opacity=".21"
            d="M65 140Q130 85 184 99T289 69Q321 43 360 54V140Z"
          />
          <path
            fill="#91c87e"
            opacity=".34"
            d="M0 135Q92 81 191 120Q264 132 320 88L360 72V140H0Z"
          />
          <path fill="#196342" d="M110 140Q172 92 257 97T360 80V140Z" />
          <g fill="none" stroke="#bcdc89" strokeWidth="1.3" opacity=".43">
            <path d="M142 141Q190 98 268 104T366 83" />
            <path d="M163 141Q216 105 278 111T366 93" />
            <path d="M188 141Q237 113 292 118T366 104" />
            <path d="M217 141Q269 121 308 126T366 115" />
            <path d="M253 141Q277 135 310 135T366 128" />
          </g>
        </svg>
        <h2 className="flex items-center gap-2.5 font-medium">
          <span className="rounded-lg bg-white/15 p-2">
            <Wallet className="size-5" />
          </span>
          Số dư khả dụng
        </h2>
        <p className="text-3xl font-semibold tracking-tight tabular-nums">
          {formatMoney(wallet.availableBalance)}
        </p>
        <p className="text-sm text-green-50">Chi trả theo tuần</p>
      </Card>
      <Card className="justify-between gap-3 p-5 shadow-xs ring-border">
        <h2 className="flex items-center gap-2.5 font-medium">
          <span className="rounded-lg bg-amber-50 p-2 text-amber-700">
            <Clock3 className="size-5" />
          </span>
          Số dư tạm giữ
        </h2>
        <p className="text-3xl font-semibold tracking-tight tabular-nums">
          {formatMoney(wallet.escrowBalance)}
        </p>
        <p className="text-sm text-muted-foreground">Đơn hàng chờ giải ngân</p>
      </Card>
    </>
  )
}
