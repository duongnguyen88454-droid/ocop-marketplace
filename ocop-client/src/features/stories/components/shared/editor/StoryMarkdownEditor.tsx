import '@mdxeditor/editor/style.css'

import { useMemo, useRef } from 'react'
import {
  BlockTypeSelect,
  BoldItalicUnderlineToggles,
  CreateLink,
  DiffSourceToggleWrapper,
  diffSourcePlugin,
  headingsPlugin,
  imagePlugin,
  InsertImage,
  InsertTable,
  InsertThematicBreak,
  linkDialogPlugin,
  linkPlugin,
  listsPlugin,
  ListsToggle,
  markdownShortcutPlugin,
  MDXEditor,
  quotePlugin,
  Separator,
  tablePlugin,
  thematicBreakPlugin,
  toolbarPlugin,
  UndoRedo,
} from '@mdxeditor/editor'
import toast from 'react-hot-toast'

import { uploadImageToCloud } from '@/lib/uploadApi'
import { getApiErrorMessage } from '@/utils/apiError'
import { validateImageFile } from '@/utils/validation'

import { countMarkdownImages } from '../../../hooks/seller/useStoryEditor'
import { MAX_STORY_IMAGES } from '../../../types/story.types'

interface StoryMarkdownEditorProps {
  initialMarkdown?: string
  onChange: (markdown: string) => void
}

function createEditorPlugins(getImageCount: () => number, onUploaded: () => void) {
  return [
    headingsPlugin({ allowedHeadingLevels: [1, 2, 3] }),
    listsPlugin(),
    quotePlugin(),
    thematicBreakPlugin(),
    linkPlugin(),
    linkDialogPlugin(),
    tablePlugin(),
    markdownShortcutPlugin(),
    diffSourcePlugin({ viewMode: 'rich-text' }),
    imagePlugin({
      imageUploadHandler: async (file: File) => {
        const fileError = validateImageFile(file, 5)
        if (fileError) {
          toast.error(fileError)
          throw new Error(fileError)
        }
        if (getImageCount() >= MAX_STORY_IMAGES) {
          const message = `Mỗi bài viết chỉ được chèn tối đa ${MAX_STORY_IMAGES} ảnh`
          toast.error(message)
          throw new Error(message)
        }

        try {
          const uploaded = await uploadImageToCloud(file, 'stories')
          onUploaded()
          return uploaded.url
        } catch (error) {
          toast.error(
            getApiErrorMessage(error, 'Không thể tải ảnh lên Cloudinary'),
          )
          throw error
        }
      },
    }),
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
          <InsertImage />
          <InsertTable />
          <InsertThematicBreak />
        </DiffSourceToggleWrapper>
      ),
    }),
  ]
}

// Trình soạn thảo Markdown trực quan có thanh công cụ kiểu Word (tách riêng để lazy-load)
export function StoryMarkdownEditor({
  initialMarkdown = '',
  onChange,
}: StoryMarkdownEditorProps) {
  const imageCountRef = useRef(countMarkdownImages(initialMarkdown))

  const plugins = useMemo(
    () =>
      createEditorPlugins(
        () => imageCountRef.current,
        () => {
          imageCountRef.current += 1
        },
      ),
    [],
  )

  return (
    <div className="overflow-hidden rounded-xl border border-border/70 bg-card [&_.cm-editor]:min-h-[340px] [&_.cm-editor]:text-sm [&_.cm-scroller]:p-2 [&_.mdxeditor-root-contenteditable]:min-h-[340px] [&_.mdxeditor-root-contenteditable]:px-4 [&_.mdxeditor-root-contenteditable]:py-3">
      <MDXEditor
        markdown={initialMarkdown}
        plugins={plugins}
        placeholder="Bắt đầu kể câu chuyện về vùng nguyên liệu, quy trình sản xuất... Bạn có thể chọn kiểu chữ, chèn ảnh ở bất kỳ vị trí nào trên thanh công cụ."
        contentEditableClassName="prose prose-sm sm:prose-base max-w-none focus:outline-none prose-headings:text-foreground prose-a:text-primary prose-img:rounded-xl"
        onChange={(nextMarkdown) => {
          imageCountRef.current = countMarkdownImages(nextMarkdown)
          onChange(nextMarkdown)
        }}
      />
    </div>
  )
}
