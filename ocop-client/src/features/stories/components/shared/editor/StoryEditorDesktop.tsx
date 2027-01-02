import type { ReactNode } from 'react'

import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@/components/ui/resizable'

interface StoryEditorDesktopProps {
  showPreview: boolean
  editorPane: ReactNode
  previewPane: ReactNode
}

// Giao diện Desktop soạn thảo Câu chuyện: chia đôi màn hình kéo giãn được, tự cuộn độc lập trong 100vh
export function StoryEditorDesktop({
  showPreview,
  editorPane,
  previewPane,
}: StoryEditorDesktopProps) {
  return (
    <div className="min-h-0 flex-1 overflow-hidden bg-card">
      {showPreview ? (
        <ResizablePanelGroup orientation="horizontal">
          <ResizablePanel defaultSize="54%" minSize="35%">
            {editorPane}
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize="46%" minSize="30%">
            {previewPane}
          </ResizablePanel>
        </ResizablePanelGroup>
      ) : (
        <div className="mx-auto h-full max-w-4xl">{editorPane}</div>
      )}
    </div>
  )
}

