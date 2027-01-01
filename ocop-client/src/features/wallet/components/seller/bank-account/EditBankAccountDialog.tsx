import { useEditBankAccount } from '../../../hooks/useEditBankAccount'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { HtxBankAccount } from '../../../types/wallet.types'

export function EditBankAccountDialog({
  account,
  onClose,
  onSaved,
}: {
  account: HtxBankAccount
  onSaved: (value: HtxBankAccount) => void
  onClose: () => void
}) {
  const { saving, error, submit } = useEditBankAccount(onSaved)

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !saving) onClose()
      }}
    >
      <DialogContent
        showCloseButton={!saving}
        className="max-h-[90dvh] overflow-y-auto sm:max-w-md"
      >
        <DialogHeader>
          <DialogTitle>Tài khoản nhận tiền</DialogTitle>
          <DialogDescription>
            Tài khoản này dùng để nhận tiền đối soát hằng tuần của HTX.
          </DialogDescription>
        </DialogHeader>
        <form className="grid gap-4" autoComplete="off" onSubmit={submit}>
          <fieldset disabled={saving} className="grid min-w-0 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="bankName">Ngân hàng</Label>
              <Input
                id="bankName"
                name="bankName"
                defaultValue={account.bankName ?? ''}
                maxLength={150}
                pattern=".*\S.*"
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="bankAccountNumber">Số tài khoản</Label>
              <Input
                id="bankAccountNumber"
                name="bankAccountNumber"
                defaultValue={account.bankAccountNumber ?? ''}
                pattern="[0-9A-Za-z\-]{6,30}"
                title="Nhập 6–30 ký tự gồm chữ, số hoặc dấu gạch ngang"
                maxLength={30}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="bankAccountHolder">Tên chủ tài khoản HTX</Label>
              <Input
                id="bankAccountHolder"
                name="bankAccountHolder"
                defaultValue={account.bankAccountHolder ?? ''}
                maxLength={255}
                pattern=".*\S.*"
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="bankBranch">Chi nhánh (không bắt buộc)</Label>
              <Input
                id="bankBranch"
                name="bankBranch"
                defaultValue={account.bankBranch ?? ''}
                maxLength={255}
              />
            </div>
          </fieldset>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <DialogFooter>
            <Button
              type="button"
              disabled={saving}
              variant="outline"
              onClick={onClose}
            >
              Hủy
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Đang lưu…' : 'Lưu thay đổi'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
