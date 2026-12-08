import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import axios from 'axios'
import { conToken, conMensaje } from './helpers'
import { logout } from './userSlice'

const URL = '/cart'

// El carrito se pide UNA vez (al iniciar sesion). Despues, cada accion
// (agregar, cambiar, quitar) devuelve el carrito ya actualizado y con eso
// se reemplaza el del store: no hace falta volver a pedirlo
export const fetchCart = createAsyncThunk('cart/fetchCart', async (_, { getState }) => {
    const { data } = await axios.get(URL, conToken(getState))
    return data
})

export const addToCart = createAsyncThunk('cart/addToCart', async ({ productId, quantity }, { getState }) => {
    const { data } = await axios.post(`${URL}/items`, { productId, quantity }, conToken(getState))
    return data
})

export const updateCartItem = createAsyncThunk('cart/updateCartItem', async ({ productId, quantity }, { getState }) => {
    const { data } = await axios.put(`${URL}/items/${productId}`, { quantity }, conToken(getState))
    return data
})

export const removeCartItem = createAsyncThunk('cart/removeCartItem', async (productId, { getState }) => {
    const { data } = await axios.delete(`${URL}/items/${productId}`, conToken(getState))
    return data
})

// Este endpoint no devuelve el carrito, solo un mensaje: el vaciado se hace a mano
export const clearCart = createAsyncThunk('cart/clearCart', async (_, { getState }) => {
    await axios.delete(URL, conToken(getState))
})

// Crea el pedido con lo que hay en el carrito. Devuelve el pedido nuevo.
// deliveryMethod es 'PICKUP' (retiro) o 'DELIVERY' (envio, con su address)
export const checkout = createAsyncThunk('cart/checkout', async ({ deliveryMethod, address }, { getState }) => {
    try {
        const { data } = await axios.post(`${URL}/checkout`, { deliveryMethod, address }, conToken(getState))
        return data
    } catch (error) {
        // El 409 del backend habla de "la cantidad solicitada", que aplica al
        // agregar un producto. Al confirmar la compra el problema es otro:
        // algun producto del carrito se quedo sin stock mientras tanto
        throw conMensaje(error, {
            409: 'Algun producto ya no tiene stock suficiente. Revisa las cantidades del carrito',
        })
    }
})

const estadoInicial = {
    items: [],
    total: 0,
    loading: false,
    error: null,
    cargado: false,
}

// Guarda el carrito que devolvio el back
function guardarCarrito(state, action) {
    state.cargado = true
    state.items = action.payload.items
    state.total = action.payload.total
}

const cartSlice = createSlice({
    name: 'cart',
    initialState: estadoInicial,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchCart.pending, (state) => {
                state.loading = true
                state.error = null
            })
            .addCase(fetchCart.fulfilled, (state, action) => {
                state.loading = false
                guardarCarrito(state, action)
            })
            .addCase(fetchCart.rejected, (state, action) => {
                state.loading = false
                state.error = action.error.message
            })

            // Las tres acciones que devuelven el carrito se manejan igual
            .addCase(addToCart.fulfilled, guardarCarrito)
            .addCase(updateCartItem.fulfilled, guardarCarrito)
            .addCase(removeCartItem.fulfilled, guardarCarrito)

            .addCase(clearCart.fulfilled, (state) => {
                state.items = []
                state.total = 0
            })
            // Despues de comprar el back vacia el carrito: aca se hace lo mismo
            .addCase(checkout.fulfilled, (state) => {
                state.items = []
                state.total = 0
            })

            // Al cerrar sesion se borra el carrito, asi no queda el del usuario anterior
            .addCase(logout, () => estadoInicial)
    },
})

export default cartSlice.reducer
