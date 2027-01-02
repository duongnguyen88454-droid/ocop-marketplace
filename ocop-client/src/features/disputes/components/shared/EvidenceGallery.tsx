import { useEffect, useState } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { getEvidence } from '../../api/disputesApi'

function EvidenceImage({ path, title }: { path: string; title: string }) {
  const [url, setUrl] = useState<string>()
  const [failed, setFailed] = useState(false)
  const [open, setOpen] = useState(false)
  const [retry, setRetry] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    let objectUrl: string | undefined
    getEvidence(path, controller.signal)
      .then((blob) => {
        if (controller.signal.aborted) return
        objectUrl = URL.createObjectURL(blob)
        setUrl(objectUrl)
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true)
      })
    return () => {
      controller.abort()
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [path, retry])
  if (failed)
    return (
      <button
        type="button"
        className="aspect-square rounded-lg bg-muted text-xs text-destructive"
        onClick={() => {
          setUrl(undefined)
          setFailed(false)
          setRetry((n) => n + 1)
        }}
      >
        Tải lại ảnh
      </button>
    )
  if (!url) return <Skeleton className="aspect-square" />
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="aspect-square overflow-hidden rounded-lg bg-muted hover:ring-2 hover:ring-primary"
      >
        <img
          className="size-full object-cover"
          src={url}
          alt={title}
          onError={() => setFailed(true)}
        />
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-4xl">
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
          </DialogHeader>
          <img className="max-h-[75dvh] w-full object-contain" src={url} alt={title} />
        </DialogContent>
      </Dialog>
    </>
  )
}
export function EvidenceGallery({ title, paths }: { title: string; paths: string[] }) {
  const images = paths.map((path, i) => (
    <EvidenceImage key={path} path={path} title={title + ' ' + (i + 1)} />
  ))
  return (
    <section>
      <h3 className="mb-2 font-semibold">
        {title} ({paths.length})
      </h3>
      {images.length ? (
        <div className="grid grid-cols-5 gap-2">{images}</div>
      ) : (
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
          Hồ sơ chưa có ảnh cho nhóm này.
        </p>
      )}
    </section>
  )
}
