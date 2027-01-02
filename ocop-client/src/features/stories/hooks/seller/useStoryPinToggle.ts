import {
  type Dispatch,
  type SetStateAction,
  useCallback,
  useEffect,
  useRef,
} from 'react'
import toast from 'react-hot-toast'

import { getApiErrorMessage } from '@/utils/apiError'

import { updateStory } from '../../api/storiesApi'
import type { ManageStoryItem } from '../../types/story.types'
import { applyOptimisticPinToggle } from '../../utils/storyPinOptimistic'

const PIN_DEBOUNCE_MS = 450

// Hook Ghim / Bỏ ghim dạng Batch Debounced Optimistic UI:
// - Bấm liên tục nhiều bài khác nhau (A, B, C...) đều phản hồi 0ms
// - Dùng 1 timer chung 450ms: khi user dừng bấm mới đối chiếu diff so với bản gốc
// - Gửi tuần tự (Bỏ ghim trước -> Ghim #1/#2/#3 sau) để tuyệt đối không xung đột thứ tự trên server
// - Bộ đếm seqRef chống stale response nếu user bấm lại trong lúc request đang chạy
export function useStoryPinToggle(
  updateStories: Dispatch<SetStateAction<ManageStoryItem[]>>,
) {
  const timerRef = useRef<number | null>(null)
  const baselineRef = useRef<ManageStoryItem[] | null>(null)
  const latestStoriesRef = useRef<ManageStoryItem[]>([])
  const seqRef = useRef(0)

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
      }
    }
  }, [])

  return useCallback(
    (story: ManageStoryItem) => {
      if (story.status !== 'PUBLISHED') return

      seqRef.current += 1
      const currentSeq = seqRef.current

      updateStories((prev) => {
        if (!baselineRef.current) {
          baselineRef.current = prev
        }

        const applied = applyOptimisticPinToggle(prev, story.id)
        if (!applied) return prev

        latestStoriesRef.current = applied.nextStories
        return applied.nextStories
      })

      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
      }

      timerRef.current = window.setTimeout(() => {
        timerRef.current = null
        const baseline = baselineRef.current
        const targetStories = latestStoriesRef.current
        baselineRef.current = null

        if (!baseline) return

        const baselineMap = new Map(baseline.map((item) => [item.id, item]))
        const changed = targetStories.filter((item) => {
          const orig = baselineMap.get(item.id)
          if (!orig) return false
          return (
            orig.isPinned !== item.isPinned || orig.pinOrder !== item.pinOrder
          )
        })

        // Bấm qua lại nhiều bài nhưng cuối cùng không bài nào đổi trạng thái -> không gọi API
        if (changed.length === 0) return

        // Gửi tuần tự: các bài Bỏ ghim (pinOrder === null) chạy trước để giải phóng slot, rồi mới Ghim #1 -> #2 -> #3
        const orderedChanges = [
          ...changed.filter((item) => item.pinOrder === null),
          ...changed
            .filter((item) => item.pinOrder !== null)
            .sort((a, b) => (a.pinOrder ?? 99) - (b.pinOrder ?? 99)),
        ]

        const syncAll = async () => {
          const updatedMap = new Map<string, ManageStoryItem>()
          for (const item of orderedChanges) {
            if (seqRef.current !== currentSeq) return
            const updated = await updateStory(item.id, {
              isPinned: item.isPinned,
              pinOrder: item.pinOrder,
            })
            updatedMap.set(updated.id, updated)
          }

          if (seqRef.current !== currentSeq) return
          updateStories((prev) =>
            prev.map((item) => updatedMap.get(item.id) ?? item),
          )
        }

        void syncAll().catch((error: unknown) => {
          if (seqRef.current !== currentSeq) return
          updateStories(baseline)
          toast.error(
            getApiErrorMessage(error, 'Không thể cập nhật thứ tự ghim bài'),
          )
        })
      }, PIN_DEBOUNCE_MS)
    },
    [updateStories],
  )
}
