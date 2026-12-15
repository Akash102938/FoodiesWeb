import React, { createContext, useCallback, useContext, useEffect, useReducer, useRef } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'

const CartContext = createContext();
// REDUCER HANDLING CART ACTIONS LIKE ADD,REMOVE,UPDATE QUNATITY AND ITEMS.
const cartReducer = (state,action)=>{
  switch(action.type){
    case  'HYDRATE_CART':
    return action.payload
    case 'ADD_ITEM': {
      const {_id,item,quantity} = action.payload;
      const exists = state.find(ci => ci._id === _id);
      if(exists){
        return state.map(ci => ci._id  === _id ? {...ci, item, quantity} : ci)
      }
      return [...state, {_id,item,quantity}];
    }
    case 'REMOVE_ITEM':{
      return state.filter(ci=> ci._id !== action.payload);
    }
    case 'UPDATE_ITEM':{
      const {_id, quantity} = action.payload;
      return state.map(ci=> ci._id === _id ? {...ci, quantity}: ci)
    }
    case 'CLEAR_CART':
      return [];
    default: {
      return state;
    }
  }
}

//INITALISE CART FROM LOCALSTORAGE
const initializer=()=>{
  try {
    return JSON.parse(localStorage.getItem('cart')|| '[]');
  } catch (error) {
    return []
  }
}



export const CartProvider = ({children})=>{
  const [cartItems, dispatch] = useReducer(cartReducer, [], initializer)
  const cartRequestVersion = useRef(0)
  const pendingCartRequests = useRef(new Set())

  const trackCartRequest = useCallback((request)=>{
    pendingCartRequests.current.add(request)
    request.then(
      () => pendingCartRequests.current.delete(request),
      () => pendingCartRequests.current.delete(request)
    )
    return request
  },[])

  //PERIST CART STATE TO LOCALSTORAGE
  useEffect(()=>{
    localStorage.setItem('cart', JSON.stringify(cartItems));
  }, [cartItems]);

  //HYDRATE FROM SERVER API
  useEffect(() => {
   const token = localStorage.getItem('authToken')
   const requestVersion = cartRequestVersion.current
   axios.get('https://foodiesweb-1.onrender.com/api/cart',{
    withCredentials: true,
    headers: {Authorization: `Bearer ${token}`},
   })
  .then(res => {
    if (requestVersion === cartRequestVersion.current) {
      dispatch({type: 'HYDRATE_CART', payload: res.data})
    }
  })
  .catch(err => {if(err.response?.status !== 401) console.error(err)})
  }, [])
  

  //DISPATCHER WRAPPED WITH USECALLBACK FOR PERFORMANCE
  const addToCart = useCallback(async(item,qty)=>{
    const requestVersion = cartRequestVersion.current
    const token = localStorage.getItem('authToken')
    if (!token) {
      toast.error('Please log in to add items to your cart.')
      return false
    }

    try {
      const res = await trackCartRequest(axios.post(
        'https://foodiesweb-1.onrender.com/api/cart',
        {itemId: item._id, quantity: qty},
        {
          withCredentials: true,
          headers: {Authorization: `Bearer ${token}`}
        }
      ))
      if (requestVersion === cartRequestVersion.current) {
        dispatch({type: 'ADD_ITEM', payload:res.data})
      }
      return true
    } catch (error) {
      console.error('Failed to add item to cart:', error)
      toast.error(error.response?.data?.message || 'Could not add this item to your cart.')
      return false
    }
  },[trackCartRequest])

  const removeFromCart = useCallback(async _id=>{
    const requestVersion = cartRequestVersion.current
    const token = localStorage.getItem('authToken')
    try {
      await trackCartRequest(axios.delete(
        `https://foodiesweb-1.onrender.com/api/cart/${_id}`,
        {
          withCredentials: true,
          headers: {Authorization: `Bearer ${token}`}
        }
      ))
      if (requestVersion === cartRequestVersion.current) {
        dispatch({type: 'REMOVE_ITEM', payload:_id})
      }
      return true
    } catch (error) {
      console.error('Failed to remove cart item:', error)
      toast.error(error.response?.data?.message || 'Could not remove this item from your cart.')
      return false
    }
  },[trackCartRequest])

  const updateQuantity = useCallback(async (_id,qty)=>{
    const requestVersion = cartRequestVersion.current
    const token = localStorage.getItem('authToken')
    try {
      const res = await trackCartRequest(axios.put(
        `https://foodiesweb-1.onrender.com/api/cart/${_id}`,
        {quantity: qty},
        {
          withCredentials: true,
          headers: {Authorization: `Bearer ${token}`}
        }
      ))
      if (requestVersion === cartRequestVersion.current) {
        dispatch({type: 'UPDATE_ITEM', payload:res.data})
      }
      return true
    } catch (error) {
      console.error('Failed to update cart quantity:', error)
      toast.error(error.response?.data?.message || 'Could not update the cart quantity.')
      return false
    }
  },[trackCartRequest])

  const clearCart = useCallback(async ()=>{
    const token = localStorage.getItem('authToken')
    const requestVersion = cartRequestVersion.current
    if (!token) {
      cartRequestVersion.current += 1
      dispatch({type: 'CLEAR_CART'})
      return
    }

    await Promise.allSettled([...pendingCartRequests.current])
    await axios.post(
       'https://foodiesweb-1.onrender.com/api/cart/clear',
       {},
       {
        withCredentials: true,
        headers: {Authorization: `Bearer ${token}`}
       }
    )
    if (requestVersion === cartRequestVersion.current) {
      cartRequestVersion.current += 1
      dispatch({type: 'CLEAR_CART'})
    }
  },[])

 const resetCart = useCallback(()=>{
  cartRequestVersion.current += 1
  dispatch({type: 'CLEAR_CART'})
 },[])

 const totalItems = cartItems.reduce((sum,ci)=> sum + ci.quantity,0);
 const totalAmount= cartItems.reduce((sum,ci)=>{
  const price = ci?.item?.price ?? 0;
  const qty = ci?.quantity ?? 0;
  return sum + price * qty
 },0)

  return(
    <CartContext.Provider value={{
      cartItems,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      resetCart,
      totalItems,
      totalAmount,
    }}>
          {children}
    </CartContext.Provider>
  )
}
  export const useCart = () => useContext(CartContext);