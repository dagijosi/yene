'use client';

import React, { useState, useMemo, useRef } from 'react';
import { motion } from "framer-motion";
import { FiHeart } from 'react-icons/fi';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import productsData from '@/data/products.json';
import { useAuthStore } from '@/store/useAuthStore';
import { useAppStore } from '@/store/useAppStore';
import { AuthPrompt } from '@/components/auth/AuthPrompt';

/**
 * Product Card Component - Ultra-premium e-commerce card
 */
const ProductCard = ({ product, delay, onAction }: { 
  product: any, 
  delay: number,
  onAction: (action: () => void) => void
}) => {
  const category = product.categories?.[0]?.name || 'General';
  const price = product.product_variants?.[0]?.retail_price || 0;
  const priceDisplay = price > 0 ? `${price.toLocaleString()} ETB` : 'Contact for price';
  const imageUrl = product.product_variants?.[0]?.images?.[0]?.image_key;
  
  const { wishlist, toggleWishlist, addToCart } = useAppStore();
  const isInWishlist = wishlist.includes(product.id);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.5 }}
      className="group"
    >
      <Link href={`/product/${product.id}`}>
        <div className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-zinc-100 h-full flex flex-col cursor-pointer">
          {/* Product Image */}
          <div className="aspect-square bg-white relative overflow-hidden flex items-center justify-center">
            {imageUrl ? (
              <img 
                src={`https://supertal-bucket.s3.amazonaws.com/${imageUrl}`} 
                alt={product.name}
                className="w-full h-full object-contain"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-zinc-50 to-white">
                <span className="text-zinc-300 text-sm tracking-wide">Product Image</span>
              </div>
            )}
            
            {/* Wishlist Heart Icon */}
            <button 
              onClick={(e) => {
                e.preventDefault();
                onAction(() => toggleWishlist(product.id));
              }}
              className="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur-sm rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-sm hover:bg-white"
            >
              <FiHeart size={16} className={isInWishlist ? "text-[#DE7D71]" : "text-zinc-400 hover:text-[#DE7D71] transition-colors"} />
            </button>
          </div>

          {/* Product Info */}
          <div className="p-5 flex-1 flex flex-col">
            <p className="text-xs font-medium tracking-wide text-zinc-400 uppercase mb-1">{category}</p>
            <h3 className="text-sm font-semibold tracking-tight text-zinc-900 mb-3 leading-snug line-clamp-2">{product.name}</h3>
            
            <div className="mt-auto flex items-center justify-between">
              <span className="text-lg font-bold tracking-tight text-zinc-900">{priceDisplay}</span>
              <button 
                onClick={(e) => {
                  e.preventDefault();
                  onAction(() => addToCart(product, 1));
                }}
                className="px-4 py-2 bg-[#DE7D71] text-white text-xs font-bold tracking-wide rounded-lg hover:bg-[#c96a5f] transition-colors"
              >
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default function ShopPage() {
  const [activeFilter, setActiveFilter] = useState('All');
  const [activeSubCategory, setActiveSubCategory] = useState('All');
  const [sortBy, setSortBy] = useState('featured');
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);
  const pendingActionRef = useRef<(() => void) | null>(null);
  const { isAuthenticated } = useAuthStore();

  const mainFilters = ['All', 'Medicine', 'Services', 'Discounts', 'Lab Tests'];
  const sortOptions = [
    { value: 'featured', label: 'Featured' },
    { value: 'price-low', label: 'Price: Low to High' },
    { value: 'price-high', label: 'Price: High to Low' },
    { value: 'newest', label: 'Newest' },
    { value: 'name-asc', label: 'Name: A to Z' },
    { value: 'name-desc', label: 'Name: Z to A' },
  ];
  
  const performAction = (action: () => void) => {
    if (isAuthenticated) {
      action();
    } else {
      pendingActionRef.current = action;
      setShowAuthPrompt(true);
    }
  };
  
  // Extract unique categories from products for sub-categories
  const allCategories = useMemo(() => {
    const categories = new Set(['All']);
    productsData.forEach(product => {
      product.categories?.forEach(cat => {
        categories.add(cat.name);
      });
    });
    return Array.from(categories);
  }, []);

  // Filter products based on selected filter and sub-category
  const filteredProducts = useMemo(() => {
    let filtered = productsData.filter(product => {
      const category = product.categories?.[0]?.name || '';
      
      // Filter by main filter
      if (activeFilter !== 'All') {
        if (activeFilter === 'Medicine') {
          const medicineCategories = ['Prescription Medicine', 'Over The Counter', 'Cough Cold and Flu'];
          if (!medicineCategories.some(cat => category.includes(cat))) return false;
        } else if (activeFilter === 'Services') {
          if (category !== 'Services') return false;
        } else if (activeFilter === 'Discounts') {
          if (!product.is_featured) return false;
        } else if (activeFilter === 'Lab Tests') {
          if (product.product_type !== 'Digital') return false;
        }
      }
      
      // Filter by sub-category
      if (activeSubCategory !== 'All') {
        if (!category.includes(activeSubCategory)) return false;
      }
      
      return true;
    });

    // Sort products
    switch (sortBy) {
      case 'price-low':
        filtered.sort((a, b) => {
          const priceA = a.product_variants?.[0]?.retail_price || 0;
          const priceB = b.product_variants?.[0]?.retail_price || 0;
          return priceA - priceB;
        });
        break;
      case 'price-high':
        filtered.sort((a, b) => {
          const priceA = a.product_variants?.[0]?.retail_price || 0;
          const priceB = b.product_variants?.[0]?.retail_price || 0;
          return priceB - priceA;
        });
        break;
      case 'newest':
        filtered.sort((a, b) => {
          const dateA = new Date(a.created_at || 0).getTime();
          const dateB = new Date(b.created_at || 0).getTime();
          return dateB - dateA;
        });
        break;
      case 'name-asc':
        filtered.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'name-desc':
        filtered.sort((a, b) => b.name.localeCompare(a.name));
        break;
      case 'featured':
      default:
        filtered.sort((a, b) => (b.is_featured ? 1 : 0) - (a.is_featured ? 1 : 0));
        break;
    }

    return filtered;
  }, [activeFilter, activeSubCategory, sortBy]);

  return (
    <div className="min-h-screen bg-[#faf9f7] text-zinc-900 font-sans">
      <Navbar activePage="shop" />
      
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
        <section className="bg-[#DE7D71] py-6">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex items-center justify-center gap-4">
              <span className="text-white text-sm font-bold tracking-widest uppercase">Flash Sale!</span>
              <span className="text-white text-lg font-medium tracking-wide">Buy it before it runs out</span>
            </div>
          </div>
        </section>
        <section className="bg-white border-b border-zinc-100 sticky top-20 z-40">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex items-center justify-between py-4">
              <div className="flex items-center gap-1 overflow-x-auto scrollbar-hide">
                {mainFilters.map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setActiveFilter(filter)}
                    className={`px-6 py-2 rounded-lg text-sm font-medium tracking-wide transition-all whitespace-nowrap ${
                      activeFilter === filter 
                        ? 'bg-[#DE7D71] text-white' 
                        : 'bg-zinc-50 text-zinc-600 hover:bg-zinc-100'
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-zinc-500">Sort by:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-4 py-2 border border-zinc-200 rounded-lg text-sm font-medium tracking-wide outline-none focus:border-[#428A83] bg-white cursor-pointer"
                >
                  {sortOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </section>
        <section className="bg-white border-b border-zinc-100">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex items-center gap-2 overflow-x-auto py-4 scrollbar-hide">
              {allCategories.map((category: string) => (
                <button
                  key={category}
                  onClick={() => setActiveSubCategory(category)}
                  className={`px-4 py-2 rounded-full text-xs font-medium tracking-wide transition-all whitespace-nowrap border ${
                    activeSubCategory === category 
                      ? 'border-[#DE7D71] bg-[#DE7D71] text-white' 
                      : 'border-zinc-200 text-zinc-600 hover:border-[#DE7D71] hover:text-[#DE7D71]'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
        </section>
        <section className="max-w-7xl mx-auto px-6 py-12">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredProducts.map((product: any, index: number) => (
              <ProductCard 
                key={product.id}
                product={product}
                delay={index * 0.05}
                onAction={performAction}
              />
            ))}
          </div>
        </section>
        <section className="max-w-7xl mx-auto px-6 pb-20">
          <div className="flex justify-center">
            <button className="px-8 py-3 bg-white border border-zinc-200 text-zinc-600 text-sm font-medium tracking-wide rounded-lg hover:border-[#DE7D71] hover:text-[#DE7D71] transition-colors">
              Load More Products
            </button>
          </div>
        </section>
        <footer className="bg-[#faf9f7] border-t border-zinc-200 py-16">
          <div className="max-w-7xl mx-auto px-6">
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
              <div>
                <h3 className="text-xl font-bold tracking-tight text-[#428A83] mb-4">YeneHealth</h3>
                <p className="text-zinc-600 text-sm tracking-wide leading-relaxed">
                  East Africa's premier femtech and digital health platform, empowering women with accessible healthcare solutions.
                </p>
              </div>
              <div>
                <h4 className="text-sm font-bold tracking-widest text-zinc-900 mb-4 uppercase">Quick Links</h4>
                <ul className="space-y-3">
                  <li><a href="#" className="text-sm text-zinc-600 hover:text-[#DE7D71] transition-colors tracking-wide">About Us</a></li>
                  <li><a href="#" className="text-sm text-zinc-600 hover:text-[#DE7D71] transition-colors tracking-wide">Shop Products</a></li>
                  <li><a href="#" className="text-sm text-zinc-600 hover:text-[#DE7D71] transition-colors tracking-wide">Find Doctors</a></li>
                  <li><a href="#" className="text-sm text-zinc-600 hover:text-[#DE7D71] transition-colors tracking-wide">Health Resources</a></li>
                </ul>
              </div>
              <div>
                <h4 className="text-sm font-bold tracking-widest text-zinc-900 mb-4 uppercase">Support</h4>
                <ul className="space-y-3">
                  <li><a href="#" className="text-sm text-zinc-600 hover:text-[#DE7D71] transition-colors tracking-wide">Contact Us</a></li>
                  <li><a href="#" className="text-sm text-zinc-600 hover:text-[#DE7D71] transition-colors tracking-wide">FAQs</a></li>
                  <li><a href="#" className="text-sm text-zinc-600 hover:text-[#DE7D71] transition-colors tracking-wide">Shipping Info</a></li>
                  <li><a href="#" className="text-sm text-zinc-600 hover:text-[#DE7D71] transition-colors tracking-wide">Returns</a></li>
                </ul>
              </div>
              <div>
                <h4 className="text-sm font-bold tracking-widest text-zinc-900 mb-4 uppercase">Stay Connected</h4>
                <p className="text-zinc-600 text-sm tracking-wide mb-4">Subscribe for health tips and exclusive offers.</p>
                <div className="flex gap-2">
                  <input 
                    type="email" 
                    placeholder="Your email" 
                    className="flex-1 px-4 py-2 bg-white border border-zinc-200 rounded-lg text-sm tracking-wide outline-none focus:border-[#428A83] transition-colors"
                  />
                  <button className="px-4 py-2 bg-[#428A83] text-white text-sm font-bold tracking-wide rounded-lg hover:bg-[#367a73] transition-colors">
                    Subscribe
                  </button>
                </div>
              </div>
            </div>
            <div className="pt-8 border-t border-zinc-200 flex flex-col md:flex-row items-center justify-between gap-4">
              <p className="text-zinc-500 text-sm tracking-wide">© 2026 YeneHealth. All rights reserved.</p>
              <div className="flex gap-6">
                <a href="#" className="text-zinc-500 hover:text-[#DE7D71] transition-colors text-sm tracking-wide">Privacy Policy</a>
                <a href="#" className="text-zinc-500 hover:text-[#DE7D71] transition-colors text-sm tracking-wide">Terms of Service</a>
              </div>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}