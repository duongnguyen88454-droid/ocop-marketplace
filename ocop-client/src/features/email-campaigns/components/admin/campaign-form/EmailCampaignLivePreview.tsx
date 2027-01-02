import { useState } from 'react'
import { MonitorIcon, SmartphoneIcon } from 'lucide-react'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

import { cn } from '@/lib/utils'

import type { EmailCampaignFormValues } from '../../../types/emailCampaign.types'
import { previewPersonalizeText } from '../../../utils/emailCampaignMeta'

interface EmailCampaignLivePreviewProps {
  values: EmailCampaignFormValues
  seasonTag?: string | null
}

// Khung xem trước trực tiếp bố cục email Markdown gửi tới Buyer (Desktop / Mobile)
export function EmailCampaignLivePreview({
  values,
  seasonTag,
}: EmailCampaignLivePreviewProps) {
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop')

  const subjectPreview =
    previewPersonalizeText(values.subject) || 'Tiêu đề email chiến dịch'
  const headlinePreview =
    previewPersonalizeText(values.headline) || 'Tiêu đề lớn trong email'
  const bodyMarkdown = previewPersonalizeText(values.bodyText)

  return (
    <div className="space-y-3 rounded-xl bg-muted/45 p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          Xem trước email
        </span>
        <div className="inline-flex rounded-lg bg-card p-0.5 shadow-xs">
          <button
            type="button"
            onClick={() => setViewport('desktop')}
            aria-label="Xem bản máy tính"
            className={cn(
              'cursor-pointer rounded-md p-1.5 transition-colors',
              viewport === 'desktop'
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <MonitorIcon className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setViewport('mobile')}
            aria-label="Xem bản di động"
            className={cn(
              'cursor-pointer rounded-md p-1.5 transition-colors',
              viewport === 'mobile'
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <SmartphoneIcon className="size-3.5" />
          </button>
        </div>
      </div>

      <div className="rounded-lg bg-card px-3 py-2 text-xs shadow-xs">
        <p className="truncate font-semibold text-foreground">
          {subjectPreview}
        </p>
        <p className="text-muted-foreground">
          Từ: Sàn OCOP Việt Nam · Tới: Nguyễn Văn A
        </p>
      </div>

      <div className="flex justify-center">
        <div
          className={cn(
            'w-full overflow-hidden rounded-xl bg-white shadow-xs ring-1 ring-border/50 transition-all',
            viewport === 'mobile' ? 'max-w-[340px]' : 'max-w-full',
          )}
        >
          <div className="bg-[#14532d] px-5 py-3.5 text-white">
            <p className="text-sm font-bold">Sàn Đặc Sản OCOP Việt Nam</p>
            <p className="text-[11px] text-emerald-100">
              Kết nối đặc sản vùng miền chuẩn OCOP trực tiếp từ Hợp tác xã
            </p>
          </div>

          {values.bannerUrl && (
            <img
              src={values.bannerUrl}
              alt={headlinePreview}
              className="max-h-48 w-full object-cover"
            />
          )}

          <div className="space-y-3 p-5">
            {seasonTag && (
              <span className="inline-block rounded-full bg-emerald-50 px-3 py-0.5 text-xs font-semibold text-emerald-800">
                {seasonTag}
              </span>
            )}
            <h4 className="text-lg leading-snug font-bold text-slate-900">
              {headlinePreview}
            </h4>

            <div className="prose prose-sm max-w-none text-[#2f3a32] prose-headings:text-slate-900 prose-a:font-semibold prose-a:text-[#15803d] prose-blockquote:border-l-[#15803d] prose-blockquote:text-slate-600">
              {bodyMarkdown.trim() ? (
                <Markdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    a: ({ href, children }) => (
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-[#15803d] underline"
                      >
                        {children}
                      </a>
                    ),
                  }}
                >
                  {bodyMarkdown}
                </Markdown>
              ) : (
                <p className="italic text-slate-400">
                  Nội dung lời nhắn sẽ hiển thị tại đây...
                </p>
              )}
            </div>

            <div className="flex justify-center pt-3">
              <span className="inline-block rounded-lg bg-[#15803d] px-6 py-2.5 text-sm font-semibold text-white">
                {values.ctaLabel.trim() || 'Khám phá Bộ sưu tập ngay'}
              </span>
            </div>
          </div>

          <div className="border-t border-slate-200 bg-[#faf8f4] px-5 py-3 text-[11px] text-slate-500">
            Email giới thiệu đặc sản theo mùa từ Sàn Đặc Sản OCOP Việt Nam.
          </div>
        </div>
      </div>
    </div>
  )
}
