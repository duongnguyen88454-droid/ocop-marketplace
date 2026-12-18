import { useDispatch, useSelector } from 'react-redux'

import type { AppDispatch, RootState } from './index'

// Hook dispatch Redux đã gắn sẵn kiểu AppDispatch
export const useAppDispatch = useDispatch.withTypes<AppDispatch>()
// Hook selector Redux đã gắn sẵn kiểu RootState
export const useAppSelector = useSelector.withTypes<RootState>()

