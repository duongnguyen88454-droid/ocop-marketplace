import { useState } from 'react'
import { Eye, EyeOff, Landmark, Pencil } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import type { HtxBankAccount } from '../../../types/wallet.types'
import { maskAccount } from '../../../utils/walletFormat'
import { EditBankAccountDialog } from './EditBankAccountDialog'

export function BankAccountCard({
  account: bank,
  onSaved,
}: {
  account: HtxBankAccount
  onSaved: (value: HtxBankAccount) => void
}) {
  const [editing, setEditing] = useState(false)
  const [visible, setVisible] = useState(false)

  function save(next: HtxBankAccount) {
    onSaved(next)
    setVisible(false)
    setEditing(false)
  }

  return (
    <Card className="justify-between gap-2 p-5 shadow-xs ring-border @min-[34rem]:col-span-2 @min-[56rem]:col-span-1">
      <div className="flex flex-wrap items-center justify-between gap-1">
        <h2 className="flex items-center gap-2.5 font-medium">
          <span className="rounded-lg bg-secondary p-2 text-primary">
            <Landmark className="size-5" />
          </span>
          Tài khoản nhận tiền
        </h2>
        <Button
          size="sm"
          variant="ghost"
          className="text-primary"
          onClick={() => setEditing(true)}
        >
          <Pencil /> {bank.bankAccountNumber ? 'Sửa' : 'Thêm'}
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-x-2 text-base font-semibold">
        <span className="wrap-anywhere">{bank.bankName}</span>
        {bank.bankAccountNumber && (
          <span className="flex min-w-0 items-center gap-1 font-medium tabular-nums">
            <span className="wrap-anywhere">
              {visible
                ? bank.bankAccountNumber
                : maskAccount(bank.bankAccountNumber)}
            </span>
            <Button
              size="icon-sm"
              variant="ghost"
              className="text-muted-foreground"
              aria-label={visible ? 'Ẩn số tài khoản' : 'Hiện số tài khoản'}
              onClick={() => setVisible(!visible)}
            >
              {visible ? <EyeOff /> : <Eye />}
            </Button>
          </span>
        )}
      </div>
      <p className="text-sm wrap-anywhere text-muted-foreground">
        {bank.bankAccountHolder || 'Chưa thiết lập tài khoản'}
      </p>
      {editing && (
        <EditBankAccountDialog
          account={bank}
          onSaved={save}
          onClose={() => setEditing(false)}
        />
      )}
    </Card>
  )
}
