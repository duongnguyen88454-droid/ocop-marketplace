import '@mdxeditor/editor/style.css'

import { useEffect, useMemo, useRef } from 'react'
import {
  BlockTypeSelect,
  BoldItalicUnderlineToggles,
  CreateLink,
  DiffSourceToggleWrapper,
  diffSourcePlugin,
  headingsPlugin,
  InsertThematicBreak,
  linkDialogPlugin,
  linkPlugin,
  listsPlugin,
  ListsToggle,
  markdownShortcutPlugin,
  MDXEditor,
  type MDXEditorMethods,
  quotePlugin,
  Separator,
  thematicBreakPlugin,
  toolbarPlugin,
  UndoRedo,
} from '@mdxeditor/editor'

interface EmailCampaignMarkdownEditorProps {
  value: string
  disabled?: boolean
  onChange: (markdown: string) => void
}

function createEmailEditorPlugins() {
  return [
    headingsPlugin({ allowedHeadingLevels: [2, 3] }),
    listsPlugin(),
    quotePlugin(),
    thematicBreakPlugin(),
    linkPlugin(),
    linkDialogPlugin(),
    markdownShortcutPlugin(),
    diffSourcePlugin({ viewMode: 'rich-text' }),
    toolbarPlugin({
      toolbarContents: () => (
        <DiffSourceToggleWrapper options={['rich-text', 'source']}>
          <UndoRedo />
          <Separator />
          <BlockTypeSelect />
          <Separator />
          <BoldItalicUnderlineToggles />
          <Separator />
          <ListsToggle />
          <Separator />
          <CreateLink />
          <InsertThematicBreak />
        </DiffSourceToggleWrapper>
      ),
    }),
  ]
}

// Trình soạn thảo Markdown gọn nhẹ chuyên cho Email chiến dịch (dùng chung @mdxeditor/editor)
export function EmailCampaignMarkdownEditor({
  value,
  disabled = false,
  onChange,
}: EmailCampaignMarkdownEditorProps) {
  const editorRef = useRef<MDXEditorMethods>(null)
  const lastEmittedRef = useRef(value)
  const plugins = useMemo(() => createEmailEditorPlugins(), [])

  // Đồng bộ khi nội dung thay đổi từ bên ngoài (chọn Bộ sưu tập auto-fill hoặc chèn {{fullName}})
  useEffect(() => {
    if (value !== lastEmittedRef.current) {
      lastEmittedRef.current = value
      editorRef.current?.setMarkdown(value)
    }
  }, [value])

  return (
    <div className="overflow-hidden rounded-xl border border-border/70 bg-card [&_.cm-editor]:min-h-[210px] [&_.cm-editor]:text-sm [&_.cm-scroller]:p-2 [&_.mdxeditor-root-contenteditable]:min-h-[210px] [&_.mdxeditor-root-contenteditable]:px-3.5 [&_.mdxeditor-root-contenteditable]:py-2.5">
      <MDXEditor
        ref={editorRef}
        markdown={value}
        readOnly={disabled}
        plugins={plugins}
        placeholder="Soạn lời giới thiệu đặc sản theo mùa (hỗ trợ in đậm, in nghiêng, danh sách, trích dẫn, liên kết)..."
        contentEditableClassName="prose prose-sm max-w-none focus:outline-none prose-headings:text-foreground prose-a:text-primary"
        onChange={(nextMarkdown) => {
          lastEmittedRef.current = nextMarkdown
          onChange(nextMarkdown)
        }}
      />
    </div>
  )
}

