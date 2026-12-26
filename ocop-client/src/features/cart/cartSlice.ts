import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

interface CartState {
  itemCount: number
}

const initialState: CartState = {
  itemCount: 0,
}

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    setCartItemCount(state, action: PayloadAction<number>) {
      state.itemCount = Math.max(0, action.payload)
    },
    clearCartItemCount(state) {
      state.itemCount = 0
    },
  },
})

export const { setCartItemCount, clearCartItemCount } = cartSlice.actions
export const selectCartItemCount = (state: { cart: CartState }) =>
  state.cart.itemCount
export default cartSlice.reducer

