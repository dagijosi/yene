'use client';

import React, { useState, useMemo } from 'react';
import { motion } from "framer-motion";
import { FiClock, FiCalendar } from 'react-icons/fi';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import articlesData from '@/data/articles.json';

/**
 * Article Card Component
 */
const ArticleCard = ({ 
  article, 
  size = 'normal',
  delay 
}: { 
  article: any,
  size?: 'large' | 'normal' | 'small',
  delay?: number 
}) => {
  const category = article.categories[0]?.title || 'GENERAL';
  const categoryColor = article.categories[0]?.bgColor || '#428A83';
  const date = new Date(article.publishedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const readTime = `${Math.ceil(Math.random() * 10) + 3} min read`;
  const thumbnailUrl = article.thumbnail?.fileName;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: delay || 0, duration: 0.5 }}
      className={`group ${size === 'large' ? 'col-span-2 row-span-2' : size === 'small' ? '' : ''}`}
    >
      <Link href={`/article/${article.id}`}>
        <div className="relative bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-zinc-100 h-full flex flex-col cursor-pointer">
          {/* Image */}
          <div className={`relative ${size === 'large' ? 'aspect-[16/9]' : size === 'normal' ? 'aspect-[4/3]' : 'aspect-square'} bg-gradient-to-br from-zinc-100 to-zinc-50`}>
            {thumbnailUrl ? (
              <img 
                src={`https://supertal-bucket.s3.amazonaws.com/${thumbnailUrl}`}
                alt={article.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-zinc-300 text-sm tracking-wide">Article Image</span>
              </div>
            )}
            
            {/* Category Tag */}
            <div className="absolute top-4 left-4">
              <span 
                className="px-3 py-1 text-[10px] font-bold tracking-widest uppercase rounded-full"
                style={{ backgroundColor: categoryColor, color: 'white' }}
              >
                {category}
              </span>
            </div>
          </div>

          {/* Content */}
          <div className="p-5 flex-1 flex flex-col">
            <h3 className={`font-bold tracking-tight text-zinc-900 mb-3 ${size === 'large' ? 'text-2xl md:text-3xl' : size === 'normal' ? 'text-lg' : 'text-sm'} leading-tight`}>
              {article.title}
            </h3>
            
            {/* Metadata */}
            <div className="mt-auto flex items-center gap-4 text-xs text-zinc-400 tracking-wide">
              <div className="flex items-center gap-1">
                <FiCalendar size={12} />
                <span>{date}</span>
              </div>
              <div className="flex items-center gap-1">
                <FiClock size={12} />
                <span>{readTime}</span>
              </div>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default function LearnPage() {
  const [activeFilter, setActiveFilter] = useState('All');

  const filters = ['All', 'Family Planning', 'Maternal and Nursing', 'Sexual and Reproductive Health', 'Products', 'Wellness'];

  // Extract unique categories from articles for filters
  const allCategories = useMemo(() => {
    const categories = new Set(['All']);
    articlesData.response.forEach((article: any) => {
      article.categories?.forEach((cat: any) => {
        categories.add(cat.title);
      });
    });
    return Array.from(categories);
  }, []);

  // Filter articles based on selected category
  const filteredArticles = useMemo(() => {
    if (activeFilter === 'All') return articlesData.response;
    return articlesData.response.filter((article: any) => {
      return article.categories?.some((cat: any) => cat.title === activeFilter
        || (activeFilter === 'Maternal and Nursing' && cat.title === 'Maternal & Nursing')
        || (activeFilter === 'Sexual and Reproductive Health' && cat.title === 'Sexual and Reproductive Health'));
    });
  }, [activeFilter]);

  return (
    <div className="min-h-screen bg-[#faf9f7] text-zinc-900 font-sans">
      <Navbar activePage="learn" />
      
      <main className="pt-20">
        {/* Header Section */}
        <section className="max-w-7xl mx-auto px-6 py-16 lg:py-24 text-center">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-zinc-900 mb-4"
          >
            YeneHealth Learning Portal
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-lg md:text-xl text-zinc-600 tracking-wide max-w-2xl mx-auto"
          >
            Explore the latest health insights, tips, and news from our medical experts.
          </motion.p>
        </section>

        {/* Category Filter Pills */}
        <section className="max-w-7xl mx-auto px-6 mb-12">
          <div className="flex flex-wrap gap-3 justify-center">
            {allCategories.map((filter: string) => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`px-5 py-2 rounded-full text-sm font-medium tracking-wide transition-all ${
                  activeFilter === filter 
                    ? 'bg-[#DE7D71] text-white' 
                    : 'bg-white border border-zinc-200 text-zinc-600 hover:border-[#DE7D71] hover:text-[#DE7D71]'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </section>

        {/* Featured Articles Layout - Asymmetrical Masonry Grid */}
        <section className="max-w-7xl mx-auto px-6 pb-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-[minmax(300px,auto)]">
            {filteredArticles.map((article: any, index: number) => (
              <ArticleCard 
                key={article.id}
                article={article}
                size={index === 0 ? 'large' : 'normal'}
                delay={index * 0.1}
              />
            ))}
          </div>
        </section>

        {/* Pagination */}
        <section className="max-w-7xl mx-auto px-6 pb-20">
          <div className="flex justify-center gap-2">
            {[1, 2, 3, 4, 5].map((page) => (
              <button
                key={page}
                className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium tracking-wide transition-all ${
                  page === 1 
                    ? 'bg-[#DE7D71] text-white' 
                    : 'bg-white border border-zinc-200 text-zinc-600 hover:border-[#DE7D71] hover:text-[#DE7D71]'
                }`}
              >
                {page}
              </button>
            ))}
          </div>
        </section>

        {/* Footer - 4-Column Minimal */}
        <footer className="bg-[#faf9f7] border-t border-zinc-200 py-16">
          <div className="max-w-7xl mx-auto px-6">
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
              {/* Column 1 - Brand */}
              <div>
                <h3 className="text-xl font-bold tracking-tight text-[#428A83] mb-4">YeneHealth</h3>
                <p className="text-zinc-600 text-sm tracking-wide leading-relaxed">
                  East Africa's premier femtech and digital health platform, empowering women with accessible healthcare solutions.
                </p>
              </div>

              {/* Column 2 - Quick Links */}
              <div>
                <h4 className="text-sm font-bold tracking-widest text-zinc-900 mb-4 uppercase">Quick Links</h4>
                <ul className="space-y-3">
                  <li><a href="#" className="text-sm text-zinc-600 hover:text-[#DE7D71] transition-colors tracking-wide">About Us</a></li>
                  <li><a href="#" className="text-sm text-zinc-600 hover:text-[#DE7D71] transition-colors tracking-wide">Shop Products</a></li>
                  <li><a href="#" className="text-sm text-zinc-600 hover:text-[#DE7D71] transition-colors tracking-wide">Find Doctors</a></li>
                  <li><a href="#" className="text-sm text-zinc-600 hover:text-[#DE7D71] transition-colors tracking-wide">Health Resources</a></li>
                </ul>
              </div>

              {/* Column 3 - Support */}
              <div>
                <h4 className="text-sm font-bold tracking-widest text-zinc-900 mb-4 uppercase">Support</h4>
                <ul className="space-y-3">
                  <li><a href="#" className="text-sm text-zinc-600 hover:text-[#DE7D71] transition-colors tracking-wide">Contact Us</a></li>
                  <li><a href="#" className="text-sm text-zinc-600 hover:text-[#DE7D71] transition-colors tracking-wide">FAQs</a></li>
                  <li><a href="#" className="text-sm text-zinc-600 hover:text-[#DE7D71] transition-colors tracking-wide">Shipping Info</a></li>
                  <li><a href="#" className="text-sm text-zinc-600 hover:text-[#DE7D71] transition-colors tracking-wide">Returns</a></li>
                </ul>
              </div>

              {/* Column 4 - Newsletter */}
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

            {/* Bottom Bar */}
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
