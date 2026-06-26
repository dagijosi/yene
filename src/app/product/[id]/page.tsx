'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion } from "framer-motion";
import { FiStar, FiHeart, FiShoppingBag, FiMinus, FiPlus, FiStar as FiStarEmpty } from 'react-icons/fi';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import productsData from '@/data/products.json';
import { use } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { useAppStore } from '@/store/useAppStore';
import { AuthPrompt } from '@/components/auth/AuthPrompt';

export default function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [product, setProduct] = useState<any>(null);
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);
  const pendingActionRef = useRef<(() => void) | null>(null);

  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const { cart, wishlist, addToCart, toggleWishlist } = useAppStore();

  const isInWishlist = product ? wishlist.includes(product.id) : false;

  // Find product by ID
  useEffect(() => {
    const foundProduct = productsData.find(p => p.id === parseInt(resolvedParams.id));
    setProduct(foundProduct);
  }, [resolvedParams.id]);

  // Save wishlist to localStorage when it changes
  useEffect(() => {
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  if (!product) {
    return (
      <div className="min-h-screen bg-[#faf9f7] text-zinc-900 font-sans">
        <Navbar activePage="shop" />
        <div className="pt-20 flex items-center justify-center">
          <p>Product not found</p>
        </div>
      </div>
    );
  }

  const category = product.categories?.[0]?.name || 'General';
  const price = product.product_variants?.[0]?.retail_price || 0;
  const priceDisplay = price > 0 ? `${price.toLocaleString()} ETB` : 'Contact for price';
  const images = product.product_variants?.[0]?.images || [];
  const description = product.description || product.description_html || '';

  const performAction = (action: () => void) => {
    console.log('Performing action, isAuthenticated:', isAuthenticated);
    if (isAuthenticated) {
      action();
    } else {
      console.log('Not authenticated, showing prompt, setting pendingAction');
      pendingActionRef.current = action;
      setShowAuthPrompt(true);
    }
  };


  const handleToggleWishlist = () => {
    if (product) toggleWishlist(product.id);
  };

  const handleAddToCart = () => {
    if (product) {
        addToCart(product, quantity);
    }
  };

  // Get related products from same category
  const relatedProducts = productsData
    .filter(p => p.id !== product.id && p.categories?.[0]?.name === category)
    .slice(0, 4);

  // Get random products for "You Might Also Like"
  const youMightLike = productsData
    .filter(p => p.id !== product.id)
    .slice(0, 4);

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
        {/* Product Details - Split Screen */}
        <section className="max-w-7xl mx-auto px-6 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left Column - Product Gallery */}
            <div className="lg:col-span-5">
              <div className="sticky top-24">
                {/* Main Image */}
                <div className="aspect-square bg-white rounded-2xl shadow-sm border border-zinc-100 overflow-hidden mb-4">
                  {images[selectedImage] ? (
                    <img
                      src={`https://supertal-bucket.s3.amazonaws.com/${images[selectedImage].image_key}`}
                      alt={product.name}
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-zinc-50 to-white">
                      <span className="text-zinc-300 text-sm tracking-wide">No Image</span>
                    </div>
                  )}
                </div>
                
                {/* Thumbnail Previews */}
                {images.length > 1 && (
                  <div className="grid grid-cols-4 gap-2">
                    {images.map((img: any, index: number) => (
                      <button
                        key={index}
                        onClick={() => setSelectedImage(index)}
                        className={`aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                          selectedImage === index 
                            ? 'border-[#DE7D71]' 
                            : 'border-zinc-200 hover:border-zinc-300'
                        }`}
                      >
                        <img
                          src={`https://supertal-bucket.s3.amazonaws.com/${img.image_key}`}
                          alt={`${product.name} ${index + 1}`}
                          className="w-full h-full object-contain"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Center Column - Product Info */}
            <div className="lg:col-span-4">
              {/* Category Path */}
              <div className="text-xs font-medium tracking-wide text-zinc-400 uppercase mb-2">
                Shop / {category}
              </div>
              
              {/* Title */}
              <h1 className="text-3xl font-bold tracking-tight text-zinc-900 mb-3">
                {product.name}
              </h1>
              
              {/* SKU */}
              <div className="text-sm text-zinc-500 mb-4">
                SKU: {product.sku}
              </div>
              
              {/* Price */}
              <div className="text-3xl font-bold tracking-tight text-zinc-900 mb-6">
                {priceDisplay}
              </div>

              {/* Description */}
              <div className="text-sm text-zinc-600 tracking-wide leading-relaxed mb-8">
                {description}
              </div>

              {/* Action Buttons */}
              <div className="space-y-3">
                {/* Quantity + Add to Cart */}
                <div className="flex gap-3">
                  {/* Quantity Counter */}
                  <div className="flex items-center border border-zinc-200 rounded-lg">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="p-3 hover:bg-zinc-50 transition-colors"
                    >
                      <FiMinus size={16} className="text-zinc-600" />
                    </button>
                    <span className="px-4 text-sm font-medium tracking-wide text-zinc-900">{quantity}</span>
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      className="p-3 hover:bg-zinc-50 transition-colors"
                    >
                      <FiPlus size={16} className="text-zinc-600" />
                    </button>
                  </div>
                  
                  {/* Add to Cart */}
                  <button 
                    onClick={() => performAction(handleAddToCart)}
                    className="flex-1 bg-[#DE7D71] text-white text-sm font-bold tracking-wide rounded-lg hover:bg-[#c96a5f] transition-colors flex items-center justify-center gap-2"
                  >
                    <FiShoppingBag size={18} />
                    ADD TO CART
                  </button>
                </div>

                {/* Buy Now */}
                <button className="w-full bg-[#428A83] text-white text-sm font-bold tracking-wide rounded-lg hover:bg-[#367a73] transition-colors py-4">
                  BUY NOW
                </button>

                {/* Wishlist */}
                <button 
                  onClick={() => performAction(handleToggleWishlist)}
                  className={`w-full border text-sm font-medium tracking-wide rounded-lg py-3 flex items-center justify-center gap-2 transition-colors ${
                    isInWishlist 
                      ? 'border-[#DE7D71] text-[#DE7D71]' 
                      : 'border-zinc-200 text-zinc-600 hover:border-[#DE7D71] hover:text-[#DE7D71]'
                  }`}
                >
                  <FiHeart size={18} className={isInWishlist ? "fill-[#DE7D71]" : ""} />
                  {isInWishlist ? 'In Wishlist' : 'Add to Wishlist'}
                </button>
              </div>
            </div>

            {/* Right Column - Sticky Sidebar */}
            <div className="lg:col-span-3">
              <div className="sticky top-24">
                <div className="bg-white rounded-2xl shadow-sm border border-zinc-100 p-5">
                  <h3 className="text-sm font-bold tracking-widest text-zinc-900 mb-4 uppercase">
                    More From This Category
                  </h3>
                  <div className="space-y-4">
                    {relatedProducts.map((relatedProduct) => (
                      <Link 
                        key={relatedProduct.id}
                        href={`/product/${relatedProduct.id}`}
                        className="flex items-center gap-3 p-2 rounded-lg hover:bg-zinc-50 transition-colors cursor-pointer"
                      >
                        {relatedProduct.product_variants?.[0]?.images?.[0]?.image_key && (
                          <img
                            src={`https://supertal-bucket.s3.amazonaws.com/${relatedProduct.product_variants[0].images[0].image_key}`}
                            alt={relatedProduct.name}
                            className="w-16 h-16 object-contain rounded-lg flex-shrink-0"
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium tracking-tight text-zinc-900 truncate">{relatedProduct.name}</p>
                          <p className="text-sm font-bold tracking-tight text-[#428A83]">
                            {relatedProduct.product_variants?.[0]?.retail_price 
                              ? `${relatedProduct.product_variants[0].retail_price.toLocaleString()} ETB`
                              : 'Contact for price'}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* You Might Also Like */}
        <section className="max-w-7xl mx-auto px-6 py-12">
          <h2 className="text-2xl font-bold tracking-tight text-zinc-900 mb-6">You Might Also Like</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {youMightLike.map((relatedProduct, index) => (
              <motion.div 
                key={relatedProduct.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, duration: 0.5 }}
                className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-zinc-100"
              >
                <Link href={`/product/${relatedProduct.id}`}>
                  {relatedProduct.product_variants?.[0]?.images?.[0]?.image_key && (
                    <div className="aspect-square bg-zinc-50 flex items-center justify-center">
                      <img
                        src={`https://supertal-bucket.s3.amazonaws.com/${relatedProduct.product_variants[0].images[0].image_key}`}
                        alt={relatedProduct.name}
                        className="w-full h-full object-contain"
                      />
                    </div>
                  )}
                  <div className="p-4">
                    <h3 className="text-sm font-semibold tracking-tight text-zinc-900 mb-2">{relatedProduct.name}</h3>
                    <p className="text-base font-bold tracking-tight text-[#428A83]">
                      {relatedProduct.product_variants?.[0]?.retail_price 
                        ? `${relatedProduct.product_variants[0].retail_price.toLocaleString()} ETB`
                        : 'Contact for price'}
                    </p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Customer Reviews */}
        <section className="max-w-7xl mx-auto px-6 py-12 pb-20">
          <h2 className="text-2xl font-bold tracking-tight text-zinc-900 mb-6">Customer Reviews</h2>
          <div className="bg-white rounded-2xl shadow-sm border border-zinc-100 p-6">
            {/* Overall Rating */}
            <div className="flex items-center gap-6 mb-8 pb-8 border-b border-zinc-100">
              <div className="text-center">
                <div className="text-5xl font-bold tracking-tight text-zinc-900 mb-2">0</div>
                <div className="flex items-center gap-1 justify-center mb-1">
                  {[...Array(5)].map((_, i) => (
                    <FiStarEmpty key={i} size={16} className="text-zinc-300" />
                  ))}
                </div>
                <div className="text-sm text-zinc-500">0 Reviews</div>
              </div>
              
              {/* Rating Chart */}
              <div className="flex-1 space-y-2">
                {[5, 4, 3, 2, 1].map((rating) => (
                  <div key={rating} className="flex items-center gap-3">
                    <span className="text-sm font-medium tracking-wide text-zinc-600 w-8">{rating}★</span>
                    <div className="flex-1 h-2 bg-zinc-100 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-[#428A83] rounded-full transition-all"
                        style={{ width: '0%' }}
                      />
                    </div>
                    <span className="text-sm text-zinc-500 w-8">0</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Reviews */}
            <div>
              <h3 className="text-lg font-bold tracking-tight text-zinc-900 mb-4">Recent Reviews</h3>
              <div className="text-center py-8 text-zinc-500">
                <p>No reviews yet. Be the first to review this product!</p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
