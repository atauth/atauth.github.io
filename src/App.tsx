/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MoreVertical, Trash2, ExternalLink, BookKey, KeySquare } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Card } from '@/components/ui/card';
import { addLink, getLinks, deleteLink } from '@/src/lib/db';
import { cn } from '@/lib/utils';

interface LinkItem {
  id?: number;
  url: string;
  title: string;
  createdAt: number;
}

export default function App() {
  const [links, setLinks] = useState<LinkItem[]>([]);
  const [inputUrl, setInputUrl] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [linkSource, setLinkSource] = useState('');
  const [fullAuthHash, setFullAuthHash] = useState('');

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#atauth:')) {
        setFullAuthHash(hash);
        const content = hash.substring(8); // Remove '#atauth:'
        const items = content.split(':');
        setLinkSource(items[0] || '');
      } else {
        setFullAuthHash('');
        setLinkSource('');
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const fetchLinks = useCallback(async () => {
    try {
      const storedLinks = await getLinks();
      setLinks(storedLinks);
    } catch (error) {
      console.error('Failed to fetch links:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLinks();
  }, [fetchLinks]);

  const handleAddLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputUrl.trim()) return;

    let url = inputUrl.trim();
    if (!/^https?:\/\//i.test(url)) {
      url = 'https://' + url;
    }

    try {
      // Simple title extraction from domain
      const title = new URL(url).hostname.replace('www.', '');
      await addLink(url, title);
      setInputUrl('');
      fetchLinks();
    } catch (error) {
      console.error('Failed to add link:', error);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteLink(id);
      fetchLinks();
    } catch (error) {
      console.error('Failed to delete link:', error);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-[800px] h-[640px] bg-white rounded-xl shadow-lg border border-[#e2e8f0] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <header className="px-8 py-6 border-bottom border-[#e2e8f0] flex justify-between items-center shrink-0">
          <div className="flex items-center gap-2 text-[#2563eb] font-bold text-xl">
            <BookKey className="w-6 h-6 stroke-[2.5]" />
            <span>AtAuth</span>
          </div>
          <span className="text-[11px] uppercase tracking-wider px-2.5 py-1 bg-[#dcfce7] text-[#166534] rounded-full font-semibold">
            Offline Ready
          </span>
        </header>

        {/* Input Section */}
        <section className="p-8 bg-white shrink-0">
          <form onSubmit={handleAddLink} className="flex gap-3">
            <Input
              type="text"
              placeholder="Paste your link here (e.g., https://github.com)..."
              value={inputUrl}
              onChange={(e) => setInputUrl(e.target.value)}
              className="flex-1 h-12 px-4.5 border-2 border-[#e2e8f0] focus-visible:border-[#2563eb] focus-visible:ring-0 rounded-lg text-[15px] transition-colors"
            />
            <Button 
              type="submit" 
              className="h-12 px-6 bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-semibold rounded-lg text-[15px]"
              disabled={!inputUrl.trim()}
            >
              Add
            </Button>
          </form>
        </section>

        {/* List Section */}
        <section className="flex-1 px-8 pb-8 overflow-y-auto custom-scrollbar">
          {linkSource && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-4 bg-[#eff6ff] border border-[#dbeafe] rounded-lg flex items-center gap-3"
            >
              <div className="w-8 h-8 rounded-full bg-[#2563eb] text-white flex items-center justify-center shrink-0">
                <KeySquare className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-wider font-bold text-[#2563eb] block mb-0.5">Authorization</span>
                <span className="text-sm font-medium text-[#1e293b]">{linkSource}</span>
              </div>
            </motion.div>
          )}
          <div className="space-y-1">
            <AnimatePresence mode="popLayout">
              {isLoading ? (
                <div className="flex justify-center py-12">
                  <div className="w-6 h-6 border-2 border-[#2563eb] border-t-transparent rounded-full animate-spin" />
                </div>
              ) : links.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-12 text-[#64748b]"
                >
                  <p className="text-sm">No links saved yet.</p>
                </motion.div>
              ) : (
                links.map((link) => (
                  <motion.div
                    key={link.id}
                    layout
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    className="menu-item-hover transition-transform duration-200"
                  >
                    <div className="group flex items-center p-3 rounded-lg hover:bg-[#f1f5f9] border border-transparent hover:border-[#e2e8f0] transition-all cursor-pointer">
                      <div className="w-8 h-8 rounded-md bg-[#eff6ff] text-[#2563eb] flex items-center justify-center shrink-0 mr-4 font-bold text-sm">
                        {link.title.charAt(0).toUpperCase()}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <span className="block font-medium text-sm text-[#1e293b] truncate">{link.title}</span>
                        <span className="block text-xs text-[#64748b] truncate">{link.url}</span>
                      </div>

                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <a
                          href={link.url + fullAuthHash}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={cn(
                            buttonVariants({ variant: "ghost", size: "icon" }),
                            "h-8 w-8 text-[#64748b] hover:text-[#1e293b] hover:bg-[#e2e8f0]"
                          )}
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>

                        <DropdownMenu>
                          <DropdownMenuTrigger
                            className={cn(
                              buttonVariants({ variant: "ghost", size: "icon" }),
                              "h-8 w-8 text-[#64748b] hover:text-[#1e293b] hover:bg-[#e2e8f0]"
                            )}
                          >
                            <MoreVertical className="w-4 h-4" />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-32">
                            <DropdownMenuItem 
                              className="text-destructive focus:text-destructive focus:bg-destructive/10"
                              onClick={() => link.id && handleDelete(link.id)}
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* Footer */}
        <footer className="px-8 py-4 border-t border-[#e2e8f0] bg-[#fafafa] flex justify-between items-center text-[11px] text-[#64748b] shrink-0">
          <div className="flex gap-4">
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-[#22c55e] rounded-full"></span>
              SW Active
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-[#22c55e] rounded-full"></span>
              IndexedDB Synced
            </div>
          </div>
          <div>v1.0.4 • Local Storage Priority</div>
        </footer>
      </motion.div>
    </div>
  );
}
