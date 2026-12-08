import { defineStore } from "pinia";
import products from './products.json'
export const useCartStore = defineStore('cartStore', {
state: () => ({
    products: products,
    })
})