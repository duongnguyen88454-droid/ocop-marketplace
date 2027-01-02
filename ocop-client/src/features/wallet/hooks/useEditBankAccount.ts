import { useRef, useState, type FormEvent } from 'react'
import toast from 'react-hot-toast'
import { updateHtxBankAccount } from '../api/walletApi'
import { getApiErrorMessage } from '@/utils/apiError'
import type { HtxBankAccount } from '../types/wallet.types'

export function useEditBankAccount(onSaved: (bank: HtxBankAccount) => void) {
  const submitting = useRef(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current) return
    submitting.current = true
    setSaving(true)
    setError('')
    try {
      const data = new FormData(event.currentTarget)
      const read = (key: keyof HtxBankAccount) =>
        String(data.get(key) ?? '').trim()
      const result = await updateHtxBankAccount({
        bankName: read('bankName'),
        bankAccountNumber: read('bankAccountNumber'),
        bankAccountHolder: read('bankAccountHolder'),
        bankBranch: read('bankBranch') || undefined,
      })
      onSaved(result)
      toast.success('Đã cập nhật tài khoản nhận tiền')
    } catch (reason) {
      setError(
        getApiErrorMessage(
          reason,
          'Không lưu được tài khoản. Vui lòng thử lại.',
        ),
      )
    } finally {
      submitting.current = false
      setSaving(false)
    }
  }

  return { saving, error, submit }
}
