'use client';

import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { FiSearch, FiShoppingBag, FiUser, FiMenu, FiHeart, FiX } from 'react-icons/fi';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, usePathname } from 'next/navigation';
import productsData from '@/data/products.json';
import { useShallow } from 'zustand/react/shallow';
import { useAppStore } from '@/store/useAppStore';

interface NavbarProps {
  activePage?: 'home' | 'shop' | 'learn' | 'doctors';
}

const Navbar = ({ activePage = 'home' }: NavbarProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [showWishlist, setShowWishlist] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  
  const { cart, wishlist, toggleWishlist, removeFromCart, updateCartQuantity } = useAppStore(
    useShallow((state) => ({
      cart: state.cart,
      wishlist: state.wishlist,
      toggleWishlist: state.toggleWishlist,
      removeFromCart: state.removeFromCart,
      updateCartQuantity: state.updateCartQuantity,
    }))
  );

  const searchRef = useRef<HTMLDivElement>(null);
  const wishlistRef = useRef<HTMLDivElement>(null);
  const cartRef = useRef<HTMLDivElement>(null);

  // Auto-detect active page from pathname
  const getActivePage = () => {
    if (pathname === '/') return 'home';
    if (pathname === '/shop') return 'shop';
    if (pathname === '/learn') return 'learn';
    if (pathname?.includes('/doctors')) return 'doctors';
    return 'home';
  };

  const currentActivePage = getActivePage();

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

  const navLinks = [
    { name: 'Home', href: '/' },
    { name: 'Shop', href: '/shop' },
    { name: 'Learn', href: '/learn' },
    { name: 'Doctors', href: '#' },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm border-b border-zinc-100">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        {/* Mobile Menu Toggle */}
        <button className="lg:hidden p-2" onClick={() => setShowMobileMenu(!showMobileMenu)}>
          {showMobileMenu ? <FiX size={24} /> : <FiMenu size={24} />}
        </button>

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

        {/* Navigation Links (Desktop) */}
        <div className="hidden lg:flex items-center gap-10">
          {navLinks.map(link => (
            <Link 
              key={link.name}
              href={link.href}
              className={`text-sm font-medium tracking-wide transition-colors ${
                currentActivePage === link.name.toLowerCase() ? 'font-bold text-[#DE7D71]' : 'text-zinc-600 hover:text-[#DE7D71]'
              }`}
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* Right Side Actions */}
        <div className="flex items-center gap-6">
          {/* ... existing search, wishlist, cart, auth icons ... */}
          {/* Search Bar */}
          <div className="hidden md:block relative" ref={searchRef}>
            {/* ... search form ... */}
          </div>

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

      {/* Mobile Menu Drawer */}
      {showMobileMenu && (
        <div className="lg:hidden fixed top-20 left-0 right-0 bg-white border-t border-zinc-100 z-40">
          <div className="max-w-7xl mx-auto px-6 py-6 space-y-4 flex flex-col items-center">
            {navLinks.map(link => (
              <Link 
                key={link.name} 
                href={link.href} 
                className={`block text-sm font-medium py-2 transition-colors text-center ${
                  currentActivePage === link.name.toLowerCase() ? 'text-[#DE7D71] font-bold' : 'text-zinc-700'
                }`}
                onClick={() => setShowMobileMenu(false)}
              >
                {link.name}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Auth Modal - Rendered via Portal */}
      {/* ... existing portal ... */}
    </nav>
  );
};

export default Navbar;
