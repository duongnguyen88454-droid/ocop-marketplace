import { useState, type FormEvent } from 'react'
import { MailIcon, SendIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'

import { validateTestRecipientEmail } from '../../../utils/emailCampaignForm.util'

interface EmailCampaignQuickTestCardProps {
  isSending: boolean
  onSendTest: (toEmail: string) => Promise<boolean>
}

// Hộp nhập địa chỉ email muốn gửi và nút "Gửi email" nhanh ngay trên trang tạo/sửa
export function EmailCampaignQuickTestCard({
  isSending,
  onSendTest,
}: EmailCampaignQuickTestCardProps) {
  const [toEmail, setToEmail] = useState('')
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const validationError = validateTestRecipientEmail(toEmail)
    if (validationError) {
      setError(validationError)
      return
    }
    setError(null)
    const ok = await onSendTest(toEmail.trim())
    if (ok) setToEmail('')
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="space-y-3 rounded-xl bg-card p-4 shadow-xs ring-1 ring-border/50"
    >
      <div className="flex items-center gap-2">
        <span className="flex size-8 items-center justify-center rounded-lg bg-primary/12 text-primary">
          <MailIcon className="size-4" />
        </span>
        <div>
          <h3 className="text-sm font-semibold text-foreground">
            Gửi email nhanh
          </h3>
          <p className="text-xs text-muted-foreground">
            Nhập địa chỉ email muốn gửi và nhấn Gửi email để kiểm tra ngay.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          type="email"
          required
          disabled={isSending}
          aria-invalid={Boolean(error)}
          value={toEmail}
          onChange={(e) => {
            setToEmail(e.target.value)
            setError(null)
          }}
          placeholder="nhap-email-nhan@gmail.com"
          className="h-9 flex-1 rounded-xl text-sm"
        />
        <Button
          type="submit"
          size="sm"
          disabled={isSending || !toEmail.trim()}
          className="h-9 shrink-0 rounded-xl px-4"
        >
          {isSending ? (
            <Spinner data-icon="inline-start" />
          ) : (
            <SendIcon className="size-3.5" />
          )}
          <span>{isSending ? 'Đang gửi...' : 'Gửi email'}</span>
        </Button>
      </div>
      {error && <p className="text-xs text-destructive">{error}</p>}
    </form>
  )
}

