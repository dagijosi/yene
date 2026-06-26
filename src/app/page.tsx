'use client';

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from "framer-motion";
import { FiHeart, FiShoppingBag, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import productsData from '@/data/products.json';
import articlesData from '@/data/articles.json';
import bannersData from '@/data/banners.json';
import { useAuthStore } from '@/store/useAuthStore';
import { useAppStore } from '@/store/useAppStore';
import { AuthPrompt } from '@/components/auth/AuthPrompt';

/**
 * Product Card Component - Compact premium healthcare e-commerce cards
 */
const ProductCard = ({ product, delay, onAction }: { 
  product: any, 
  delay: number,
  onAction: (action: () => void) => void
}) => {
  const price = product.product_variants?.[0]?.retail_price || 0;
  const priceDisplay = price > 0 ? `${price.toLocaleString()} ETB` : 'Contact for price';
  const imageUrl = product.product_variants?.[0]?.images?.[0]?.image_key;
  
  const { wishlist, toggleWishlist, addToCart } = useAppStore();
  const isInWishlist = wishlist.includes(product.id);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.3 }}
      className="group h-full"
    >
      <Link href={`/product/${product.id}`} className="block h-full">
        <div className="bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden border border-zinc-100 h-full flex flex-col">
          <div className="aspect-square bg-zinc-50 relative overflow-hidden flex items-center justify-center">
            {imageUrl ? (
              <img 
                src={`https://supertal-bucket.s3.amazonaws.com/${imageUrl}`} 
                alt={product.name}
                className="w-full h-full object-contain p-3"
              />
            ) : (
              <div className="absolute inset-0 bg-zinc-100 flex items-center justify-center">
                <span className="text-zinc-400 text-xs">Image</span>
              </div>
            )}
            <button 
              onClick={(e) => { e.preventDefault(); onAction(() => toggleWishlist(product.id)); }}
              className="absolute top-2 right-2 p-1.5 bg-white/90 backdrop-blur rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
            >
              <FiHeart size={14} className={isInWishlist ? "text-[#DE7D71]" : "text-zinc-600"} />
            </button>
          </div>
          <div className="p-3 flex flex-col justify-between flex-grow">
            <h3 className="text-xs font-medium text-zinc-900 mb-2 line-clamp-2 min-h-[2.4em] leading-tight">{product.name}</h3>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#428A83]">{priceDisplay}</span>
              <button 
                onClick={(e) => { e.preventDefault(); onAction(() => addToCart(product, 1)); }}
                className="px-3 py-1.5 bg-[#DE7D71] text-white text-[10px] font-bold tracking-wide rounded-full hover:bg-[#c96a5f] transition-colors"
              >
                Add
              </button>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default function Home() {
  const [currentBanner, setCurrentBanner] = useState(0);
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);
  const pendingActionRef = useRef<(() => void) | null>(null);
  const { isAuthenticated } = useAuthStore();
  
  const featuredProducts = productsData.slice(0, 6);
  const featuredArticles = articlesData.response.slice(0, 3);
  const banners = bannersData.response.sort((a, b) => a.order - b.order);

  const performAction = (action: () => void) => {
    if (isAuthenticated) {
      action();
    } else {
      pendingActionRef.current = action;
      setShowAuthPrompt(true);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFBF9] text-zinc-900">
      <Navbar activePage="home" />
      
      {showAuthPrompt && (
        <AuthPrompt 
          onClose={() => setShowAuthPrompt(false)} 
          onSuccess={() => {
            setShowAuthPrompt(false);
            if (pendingActionRef.current) pendingActionRef.current();
          }}
        />
      )}
      
      <main className="pt-20">
        <section className="max-w-7xl mx-auto px-6 py-12">
          <div className="grid lg:grid-cols-2 gap-12 items-start">
            {/* Carousel */}
            <div className="relative bg-white rounded-3xl shadow-sm border border-zinc-100 p-2">
              <div className="relative aspect-[4/3] rounded-2xl overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={currentBanner}
                    src={banners[currentBanner].banner.urls[0].fileUrl}
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className="w-full h-full object-contain"
                  />
                </AnimatePresence>
                {/* Controls - Minimalist */}
                <button onClick={() => setCurrentBanner(p => (p - 1 + banners.length) % banners.length)} className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-white/80 backdrop-blur rounded-full hover:bg-white"><FiChevronLeft/></button>
                <button onClick={() => setCurrentBanner(p => (p + 1) % banners.length)} className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-white/80 backdrop-blur rounded-full hover:bg-white"><FiChevronRight/></button>
              </div>
            </div>

            {/* Featured Products */}
            <div className="h-full">
              <h2 className="text-2xl font-serif text-zinc-900 mb-6">Featured Products</h2>
              <div className="max-w-3xl">
                <div className="grid grid-cols-3 gap-3">
                  {featuredProducts.map((p, i) => (
                    <ProductCard key={p.id} product={p} delay={i * 0.05} onAction={performAction} />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Featured in Learning */}
        <section className="max-w-7xl mx-auto px-6 py-12 border-t border-zinc-100">
          <h2 className="text-2xl font-serif text-zinc-900 mb-6">Featured In Learning</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {featuredArticles.map((article: any) => (
              <Link href={`/article/${article.id}`} key={article.id} className="group block bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden border border-zinc-100">
                <div className="aspect-video overflow-hidden">
                   <img src={`https://supertal-bucket.s3.amazonaws.com/${article.thumbnail.fileName}`} alt={article.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-sm text-zinc-900 line-clamp-2 mb-2 leading-tight">{article.title}</h3>
                  <p className="text-xs text-zinc-500 line-clamp-2">{article.summary}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* App Download Banner - Coral Background */}
        <section className="bg-[#DE7D71] py-24 text-white">
          <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl font-serif mb-6">Download our all new Yenehealth app</h2>
              <p className="text-white/80 mb-8">Your Health Companion for all your needs, anytime, anywhere.</p>
              <div className="flex gap-4">
                <button className="bg-black px-6 py-3 rounded-lg text-sm font-bold">App Store</button>
                <button className="bg-black px-6 py-3 rounded-lg text-sm font-bold">Google Play</button>
              </div>
            </div>
            <div className="flex justify-center">
              <div className="w-64 h-128 bg-zinc-900 rounded-[3rem] p-3 border-4 border-zinc-700 shadow-2xl relative">
                <div className="w-full h-full bg-gradient-to-br from-[#428A83] to-[#DE7D71] rounded-[2.5rem] flex items-center justify-center text-center p-6">
                  <p className="text-white font-serif text-2xl">YeneHealth Your Health Companion</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Minimalist Footer */}
        <footer className="bg-[#FDFBF9] py-20 border-t border-zinc-200">
          <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-4 gap-12">
            <div><h3 className="font-serif text-xl text-[#428A83] mb-4">YeneHealth</h3><p className="text-sm text-zinc-600">Empowering health.</p></div>
            <div><h4 className="font-bold text-xs uppercase tracking-widest mb-4">Links</h4><div className="space-y-2 text-sm text-zinc-600"><p>Shop</p><p>Learn</p></div></div>
            <div><h4 className="font-bold text-xs uppercase tracking-widest mb-4">Support</h4><div className="space-y-2 text-sm text-zinc-600"><p>FAQs</p><p>Contact</p></div></div>
            <div><h4 className="font-bold text-xs uppercase tracking-widest mb-4">Newsletter</h4><div className="flex gap-2"><input className="bg-white px-3 py-2 border rounded-lg w-full" placeholder="Email"/><button className="bg-[#428A83] text-white px-4 py-2 rounded-lg text-sm font-bold">Subscribe</button></div></div>
          </div>
        </footer>
      </main>
    </div>
  );
}
