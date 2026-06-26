'use client';

import React, { useState, useEffect } from 'react';
import { FiHeart, FiMessageCircle, FiBookmark, FiShare2, FiSend } from 'react-icons/fi';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import articlesData from '@/data/articles.json';
import { use } from 'react';

export default function ArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const [article, setArticle] = useState<any>(null);
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [likes, setLikes] = useState(0);
  const [commentText, setCommentText] = useState('');
  const [comments, setComments] = useState<any[]>([]);

  // Find article by ID
  useEffect(() => {
    const foundArticle = articlesData.response.find(a => a.id === resolvedParams.id);
    setArticle(foundArticle);
    if (foundArticle) {
      setLikes(foundArticle.totalLikes || 0);
    }
  }, [resolvedParams.id]);

  if (!article) {
    return (
      <div className="min-h-screen bg-[#faf9f7] text-zinc-900 font-sans">
        <Navbar activePage="learn" />
        <div className="pt-20 flex items-center justify-center">
          <p>Article not found</p>
        </div>
      </div>
    );
  }

  const category = article.categories[0]?.title || 'GENERAL';
  const categoryColor = article.categories[0]?.bgColor || '#428A83';
  const date = new Date(article.publishedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  const thumbnailUrl = article.thumbnail?.fileName;

  const handleLike = () => {
    setLiked(!liked);
    setLikes(liked ? likes - 1 : likes + 1);
  };

  const handleSave = () => {
    setSaved(!saved);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: article.title,
        url: window.location.href,
      });
    }
  };

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (commentText.trim()) {
      const newComment = {
        id: Date.now(),
        text: commentText,
        author: 'Guest',
        date: new Date().toISOString(),
        likes: 0,
      };
      setComments([...comments, newComment]);
      setCommentText('');
    }
  };

  return (
    <div className="min-h-screen bg-[#faf9f7] text-zinc-900 font-sans">
      <Navbar activePage="learn" />
      
      <main className="pt-20">
        <article className="max-w-7xl mx-auto px-6 py-12">
          <div className="grid lg:grid-cols-3 gap-12">
            
            {/* Main Content - 2 Columns */}
            <div className="lg:col-span-2">
              {/* Category */}
              <div className="mb-4">
                <span 
                  className="px-3 py-1 text-xs font-bold tracking-widest uppercase rounded-full"
                  style={{ backgroundColor: categoryColor, color: 'white' }}
                >
                  {category}
                </span>
              </div>

              {/* Title */}
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight text-zinc-900 mb-4">
                {article.title}
              </h1>

              {/* Meta */}
              <div className="flex items-center gap-4 text-sm text-zinc-500 mb-8">
                <span>{date}</span>
                <span>•</span>
                <span>{article.author?.fullName || 'YeneHealth'}</span>
              </div>

              {/* Featured Image */}
              {thumbnailUrl && (
                <div className="mb-8 rounded-2xl overflow-hidden shadow-lg">
                  <img
                    src={`https://supertal-bucket.s3.amazonaws.com/${thumbnailUrl}`}
                    alt={article.title}
                    className="w-full h-auto object-contain"
                  />
                </div>
              )}

              {/* Content */}
              <div 
                className="prose prose-lg max-w-none text-zinc-700 leading-relaxed mb-12"
                dangerouslySetInnerHTML={{ __html: article.content }}
              />

              {/* Engagement Bar */}
              <div className="border-t border-b border-zinc-200 py-6 mb-12">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-6">
                    <button
                      onClick={handleLike}
                      className={`flex items-center gap-2 text-sm font-medium transition-colors ${
                        liked ? 'text-[#DE7D71]' : 'text-zinc-600 hover:text-[#DE7D71]'
                      }`}
                    >
                      <FiHeart size={20} className={liked ? "fill-[#DE7D71]" : ""} />
                      <span>{likes}</span>
                    </button>
                    <button className="flex items-center gap-2 text-sm font-medium text-zinc-600 hover:text-[#428A83] transition-colors">
                      <FiMessageCircle size={20} />
                      <span>{comments.length}</span>
                    </button>
                    <button
                      onClick={handleSave}
                      className={`flex items-center gap-2 text-sm font-medium transition-colors ${
                        saved ? 'text-[#428A83]' : 'text-zinc-600 hover:text-[#428A83]'
                      }`}
                    >
                      <FiBookmark size={20} className={saved ? "fill-[#428A83]" : ""} />
                      <span>{saved ? 'Saved' : 'Save for later'}</span>
                    </button>
                    <button
                      onClick={handleShare}
                      className="flex items-center gap-2 text-sm font-medium text-zinc-600 hover:text-[#428A83] transition-colors"
                    >
                      <FiShare2 size={20} />
                      <span>Share</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Discussion Section */}
              <section className="bg-white rounded-2xl shadow-sm border border-zinc-100 p-6 mb-12">
                <h3 className="text-xl font-bold tracking-tight text-zinc-900 mb-6">Discussion</h3>
                
                {/* Comment Form */}
                <form onSubmit={handleSubmitComment} className="mb-8">
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-zinc-700 mb-2">Leave a Reply</label>
                    <textarea
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="Share your thoughts..."
                      rows={4}
                      className="w-full px-4 py-3 border border-zinc-200 rounded-lg outline-none focus:border-[#428A83] transition-colors resize-none"
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-zinc-500">
                      <FiHeart size={16} className="inline mr-1" />
                      {liked ? likes : likes}
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-zinc-500">G</span>
                      <span className="text-sm text-zinc-500">Guest (Please Login)</span>
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="mt-4 px-6 py-2 bg-[#DE7D71] text-white font-medium rounded-lg hover:bg-[#c96a5f] transition-colors"
                  >
                    Post Comment
                  </button>
                </form>

                {/* Comments List */}
                <div className="space-y-6">
                  {comments.length === 0 ? (
                    <div className="text-center py-8 text-zinc-500">
                      <p>No comments yet. Be the first to share your thoughts!</p>
                    </div>
                  ) : (
                    comments.map((comment) => (
                      <div key={comment.id} className="border-b border-zinc-100 pb-6 last:border-0">
                        <div className="flex items-start gap-4">
                          <div className="w-10 h-10 bg-zinc-200 rounded-full flex items-center justify-center flex-shrink-0">
                            <span className="text-zinc-500 text-sm font-medium">
                              {comment.author.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <span className="font-medium text-zinc-900">{comment.author}</span>
                              <span className="text-xs text-zinc-400">
                                {new Date(comment.date).toLocaleDateString()}
                              </span>
                            </div>
                            <p className="text-zinc-700 mb-2">{comment.text}</p>
                            <div className="flex items-center gap-4 text-sm text-zinc-500">
                              <button className="flex items-center gap-1 hover:text-[#DE7D71] transition-colors">
                                <FiHeart size={14} />
                                {comment.likes}
                              </button>
                              <button className="flex items-center gap-1 hover:text-[#428A83] transition-colors">
                                <FiShare2 size={14} />
                                Share
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </section>

              {/* Related Articles */}
              <section>
                <h3 className="text-xl font-bold tracking-tight text-zinc-900 mb-6">Related Articles</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {articlesData.response
                    .filter(a => a.id !== article.id && a.categories[0]?.title === category)
                    .slice(0, 2)
                    .map((relatedArticle) => (
                      <Link
                        key={relatedArticle.id}
                        href={`/article/${relatedArticle.id}`}
                        className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-zinc-100"
                      >
                        {relatedArticle.thumbnail?.fileName && (
                          <div className="aspect-video bg-zinc-50">
                            <img
                              src={`https://supertal-bucket.s3.amazonaws.com/${relatedArticle.thumbnail.fileName}`}
                              alt={relatedArticle.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                        <div className="p-4">
                          <h4 className="font-semibold text-zinc-900 mb-2 line-clamp-2">{relatedArticle.title}</h4>
                          <p className="text-sm text-zinc-500">
                            {new Date(relatedArticle.publishedAt).toLocaleDateString()}
                          </p>
                        </div>
                      </Link>
                    ))}
                </div>
              </section>
            </div>

            {/* Sidebar - 1 Column */}
            <div className="lg:col-span-1 space-y-8">
              {/* Author Card */}
              <div className="bg-white rounded-2xl shadow-sm border border-zinc-100 p-6">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-[#428A83] to-[#DE7D71] rounded-full flex items-center justify-center text-white text-xl font-bold">
                    {article.author?.fullName?.charAt(0) || 'Y'}
                  </div>
                  <div>
                    <h4 className="font-bold text-zinc-900">{article.author?.fullName || 'YeneHealth'}</h4>
                    <p className="text-sm text-zinc-500">Health Expert</p>
                  </div>
                </div>
                <p className="text-sm text-zinc-600 leading-relaxed">
                  Sharing valuable health insights to help you make informed decisions about your wellbeing.
                </p>
              </div>

              {/* Newsletter Section */}
              <section className="bg-gradient-to-r from-[#428A83] to-[#367a73] rounded-2xl p-6">
                <h3 className="text-xl font-bold text-white mb-2">Stay Updated</h3>
                <p className="text-white/80 text-sm mb-4">Get the latest health tips and insights delivered to your inbox.</p>
                <form className="flex gap-2">
                  <input
                    type="email"
                    placeholder="Your email"
                    className="flex-1 px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/60 outline-none focus:border-white transition-colors text-sm"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-white text-[#428A83] font-bold rounded-lg hover:bg-zinc-100 transition-colors text-sm"
                  >
                    Subscribe
                  </button>
                </form>
              </section>

              {/* Table of Contents */}
              <div className="bg-white rounded-2xl shadow-sm border border-zinc-100 p-6">
                <h3 className="text-lg font-bold tracking-tight text-zinc-900 mb-4">Table of Contents</h3>
                <nav className="space-y-2">
                  <a href="#" className="block text-sm text-zinc-600 hover:text-[#DE7D71] transition-colors">Introduction</a>
                  <a href="#" className="block text-sm text-zinc-600 hover:text-[#DE7D71] transition-colors">Key Benefits</a>
                  <a href="#" className="block text-sm text-zinc-600 hover:text-[#DE7D71] transition-colors">How It Works</a>
                  <a href="#" className="block text-sm text-zinc-600 hover:text-[#DE7D71] transition-colors">Conclusion</a>
                </nav>
              </div>

              {/* Popular Articles */}
              <div className="bg-white rounded-2xl shadow-sm border border-zinc-100 p-6">
                <h3 className="text-lg font-bold tracking-tight text-zinc-900 mb-4">Popular Articles</h3>
                <div className="space-y-4">
                  {articlesData.response.slice(0, 3).map((popularArticle) => (
                    <Link
                      key={popularArticle.id}
                      href={`/article/${popularArticle.id}`}
                      className="group block"
                    >
                      <div className="flex gap-3">
                        {popularArticle.thumbnail?.fileName && (
                          <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
                            <img
                              src={`https://supertal-bucket.s3.amazonaws.com/${popularArticle.thumbnail.fileName}`}
                              alt={popularArticle.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          </div>
                        )}
                        <div className="flex-1">
                          <h4 className="text-sm font-medium text-zinc-900 line-clamp-2 group-hover:text-[#DE7D71] transition-colors">
                            {popularArticle.title}
                          </h4>
                          <p className="text-xs text-zinc-500 mt-1">
                            {new Date(popularArticle.publishedAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </article>
      </main>
    </div>
  );
}
