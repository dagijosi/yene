'use client';

import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { FiSearch, FiShoppingBag, FiUser, FiMenu, FiHeart, FiX } from 'react-icons/fi';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import productsData from '@/data/products.json';
import { useShallow } from 'zustand/react/shallow';
import { useAppStore } from '@/store/useAppStore';

interface NavbarProps {
  activePage?: 'home' | 'shop' | 'learn' | 'doctors';
}

const Navbar = ({ activePage = 'home' }: NavbarProps) => {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [showWishlist, setShowWishlist] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  
  const { cart, wishlist, toggleWishlist, removeFromCart, updateCartQuantity } = useAppStore(
    useShallow((state) => ({
      cart: state.cart,
      wishlist: state.wishlist,
      toggleWishlist: state.toggleWishlist,
      removeFromCart: state.removeFromCart,
      updateCartQuantity: state.updateCartQuantity,
    }))
  );
  const removeFromWishlist = (id: number) => { /* placeholder */ };

  const searchRef = useRef<HTMLDivElement>(null);
  const wishlistRef = useRef<HTMLDivElement>(null);
  const cartRef = useRef<HTMLDivElement>(null);

  // Filter products based on search query
  const searchResults = productsData.filter(product => 
    product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.sku?.toLowerCase().includes(searchQuery.toLowerCase())
  ).slice(0, 5);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSearchResults(false);
      }
      if (wishlistRef.current && !wishlistRef.current.contains(event.target as Node)) {
        setShowWishlist(false);
      }
      if (cartRef.current && !cartRef.current.contains(event.target as Node)) {
        setShowCart(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/shop?q=${encodeURIComponent(searchQuery)}`);
      setShowSearchResults(false);
    }
  };

  const cartTotal = cart.reduce((total, item) => {
    const product = productsData.find(p => p.id === item.id);
    const price = product?.product_variants?.[0]?.retail_price || 0;
    return total + (price * item.quantity);
  }, 0);

  const wishlistProducts = productsData.filter(product => wishlist.includes(product.id));
  const cartProducts = cart.map(item => ({
    ...item,
    product: productsData.find(p => p.id === item.id)
  })).filter(item => item.product);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm border-b border-zinc-100">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center">
          <Link href="/">
            <Image 
              src="/yhnavbarlogo.svg" 
              alt="YeneHealth" 
              width={120} 
              height={40}
              className="h-10 w-auto"
            />
          </Link>
        </div>

        {/* Navigation Links */}
        <div className="hidden lg:flex items-center gap-10">
          <Link 
            href="/" 
            className={`text-sm font-medium tracking-wide transition-colors ${
              activePage === 'home' ? 'font-bold text-[#DE7D71]' : 'text-zinc-600 hover:text-[#DE7D71]'
            }`}
          >
            Home
          </Link>
          <Link 
            href="/shop" 
            className={`text-sm font-medium tracking-wide transition-colors ${
              activePage === 'shop' ? 'font-bold text-[#DE7D71]' : 'text-zinc-600 hover:text-[#DE7D71]'
            }`}
          >
            Shop
          </Link>
          <Link 
            href="/learn" 
            className={`text-sm font-medium tracking-wide transition-colors ${
              activePage === 'learn' ? 'font-bold text-[#DE7D71]' : 'text-zinc-600 hover:text-[#DE7D71]'
            }`}
          >
            Learn
          </Link>
          <a 
            href="#" 
            className={`text-sm font-medium tracking-wide transition-colors ${
              activePage === 'doctors' ? 'font-bold text-[#DE7D71]' : 'text-zinc-600 hover:text-[#DE7D71]'
            }`}
          >
            Doctors
          </a>
        </div>

        {/* Right Side Actions - Increased Spacing */}
        <div className="flex items-center gap-8">
          {/* Search Bar */}
          <div className="hidden md:block relative" ref={searchRef}>
            <form onSubmit={handleSearch} className="flex items-center bg-zinc-50 rounded-full px-4 py-2 border border-zinc-200 focus-within:border-[#428A83] transition-colors">
              <FiSearch className="text-zinc-400 mr-2" size={16} />
              <input 
                type="text" 
                placeholder="Search products..." 
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSearchResults(e.target.value.length > 0);
                }}
                className="bg-transparent text-sm tracking-wide outline-none w-48 placeholder:text-zinc-400"
              />
            </form>
          </div>

          {/* Icons - Separated by ample space */}
          <div className="flex items-center gap-6">
            <div className="relative" ref={wishlistRef}>
              <button 
                onClick={() => setShowWishlist(!showWishlist)}
                className="p-2 hover:bg-zinc-50 rounded-full transition-colors relative"
              >
                <FiHeart size={20} className="text-zinc-600" />
                {wishlist.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#DE7D71] text-white text-xs rounded-full flex items-center justify-center">
                    {wishlist.length}
                  </span>
                )}
              </button>
              
              {/* Wishlist Dropdown */}
              {showWishlist && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-zinc-100 p-4 z-50">
                  <h3 className="font-bold mb-4">Your Wishlist</h3>
                  {wishlistProducts.length === 0 ? (
                    <p className="text-zinc-500 text-sm">Wishlist is empty</p>
                  ) : (
                    <div className="space-y-4">
                      {wishlistProducts.map(product => (
                        <div key={product.id} className="flex items-center gap-3">
                          <span className="flex-1 text-sm">{product.name}</span>
                          <button onClick={() => toggleWishlist(product.id)} className="text-zinc-400 hover:text-red-500">
                            <FiX size={16} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="relative" ref={cartRef}>
              <button 
                onClick={() => setShowCart(!showCart)}
                className="p-2 hover:bg-zinc-50 rounded-full transition-colors relative"
              >
                <FiShoppingBag size={20} className="text-zinc-600" />
                {cart.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#DE7D71] text-white text-xs rounded-full flex items-center justify-center">
                    {cart.reduce((sum, item) => sum + item.quantity, 0)}
                  </span>
                )}
              </button>

              {/* Cart Dropdown */}
              {showCart && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-zinc-100 p-4 z-50">
                  <h3 className="font-bold mb-4">Your Cart</h3>
                  {cartProducts.length === 0 ? (
                    <p className="text-zinc-500 text-sm">Cart is empty</p>
                  ) : (
                    <div className="space-y-4">
                      {cartProducts.map(item => (
                        <div key={item.id} className="flex items-center gap-3">
                          <div className="flex-1">
                            <p className="text-sm font-medium">{item.product.name}</p>
                            <p className="text-xs text-zinc-500">Qty: {item.quantity}</p>
                          </div>
                          <button onClick={() => removeFromCart(item.id)} className="text-zinc-400 hover:text-red-500">
                            <FiX size={16} />
                          </button>
                        </div>
                      ))}
                      <div className="border-t pt-4 mt-4">
                        <p className="font-bold">Total: {cartTotal.toLocaleString()} ETB</p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <button 
              onClick={() => setShowAuthModal(true)}
              className="p-2 hover:bg-zinc-50 rounded-full transition-colors"
            >
              <FiUser size={20} className="text-zinc-600" />
            </button>
          </div>
        </div>
      </div>

      {/* Auth Modal - Rendered via Portal */}
      {showAuthModal && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden relative max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-zinc-900">Sign In</h2>
                <button
                  onClick={() => setShowAuthModal(false)}
                  className="p-2 hover:bg-zinc-100 rounded-full transition-colors"
                >
                  <FiX size={20} className="text-zinc-600" />
                </button>
              </div>

              <form className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1">Email or Phone</label>
                  <input
                    type="text"
                    placeholder="Enter email or phone number"
                    className="w-full px-4 py-3 border border-zinc-200 rounded-lg outline-none focus:border-[#428A83] transition-colors"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3 bg-[#DE7D71] text-white rounded-lg font-medium hover:bg-[#c96a5f] transition-colors"
                >
                  Continue
                </button>
              </form>

              <div className="mt-6">
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-zinc-200"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-white text-zinc-500">Or continue with</span>
                  </div>
                </div>
                <div className="mt-4 space-y-3">
                  <button className="w-full py-3 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors flex items-center justify-center gap-3">
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                    </svg>
                    Continue with Google
                  </button>
                  <button className="w-full py-3 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors text-zinc-600 font-medium">
                    Continue as Guest
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </nav>
  );
};

export default Navbar;
