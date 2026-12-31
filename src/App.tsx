/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MoreVertical, Trash2, ExternalLink, BookKey, KeySquare, Plus, Pencil } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { addLink, getLinks, deleteLink, updateLink } from '@/src/lib/db';
import { version as appVersion } from '@/package.json';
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
  const [editingLink, setEditingLink] = useState<LinkItem | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editUrl, setEditUrl] = useState('');
  const [editError, setEditError] = useState('');
  const [deletingLink, setDeletingLink] = useState<LinkItem | null>(null);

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

  const openEditDialog = (link: LinkItem) => {
    setEditingLink(link);
    setEditTitle(link.title);
    setEditUrl(link.url);
    setEditError('');
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLink?.id) return;

    let url = editUrl.trim();
    if (!url) {
      setEditError('Please enter a valid URL.');
      return;
    }
    if (!/^https?:\/\//i.test(url)) {
      url = 'https://' + url;
    }

    try {
      const parsed = new URL(url);
      const title = editTitle.trim() || parsed.hostname.replace('www.', '');
      await updateLink(editingLink.id, url, title);
      setEditingLink(null);
      setEditError('');
      fetchLinks();
    } catch {
      setEditError('Please enter a valid URL.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingLink?.id) return;
    try {
      await deleteLink(deletingLink.id);
      setDeletingLink(null);
      fetchLinks();
    } catch (error) {
      console.error('Failed to delete link:', error);
    }
  };

  return (
    <div className="min-h-screen bg-muted/40 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.985 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className="w-full max-w-[760px] h-[640px] bg-card text-card-foreground rounded-2xl shadow-sm ring-1 ring-foreground/10 flex flex-col overflow-hidden"
      >
        {/* Header */}
        <header className="px-7 py-5 border-b border-border flex justify-between items-center shrink-0">
          <div className="flex items-center gap-2.5 text-foreground font-semibold tracking-tight text-lg">
            <BookKey className="w-5 h-5 stroke-[2.2]" />
            <span>AtAuth</span>
          </div>
        </header>

        {/* Input Section */}
        <section className="px-7 pt-6 pb-5 bg-card shrink-0">
          <form onSubmit={handleAddLink} className="flex items-center gap-2">
            <Input
              type="text"
              placeholder="Paste your link here (e.g., https://github.com)..."
              value={inputUrl}
              onChange={(e) => setInputUrl(e.target.value)}
              className="flex-1 h-11 px-3.5 rounded-xl text-sm"
            />
            <Button 
              type="submit" 
              size="icon"
              aria-label="Add link"
              title="Add link"
              className="h-11 w-11 shrink-0 rounded-xl disabled:opacity-100 disabled:bg-muted disabled:text-muted-foreground/60"
              disabled={!inputUrl.trim()}
            >
              <Plus className="w-4 h-4 stroke-[2.25]" />
            </Button>
          </form>
        </section>

        {/* List Section */}
        <section className="flex-1 px-7 pb-6 overflow-y-auto custom-scrollbar">
          {linkSource && (
            <motion.div 
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-5 p-3.5 bg-muted/50 border border-border rounded-xl flex items-center gap-3"
            >
              <div className="w-8 h-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center shrink-0">
                <KeySquare className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground block mb-0.5">Authorization</span>
                <span className="text-sm font-medium text-foreground">{linkSource}</span>
              </div>
            </motion.div>
          )}
          <div className="space-y-1">
            <AnimatePresence mode="popLayout">
              {isLoading ? (
                <div className="flex justify-center py-12">
                  <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                </div>
              ) : links.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-14 text-muted-foreground"
                >
                  <p className="text-sm">No links saved yet.</p>
                </motion.div>
              ) : (
                links.map((link) => (
                  <motion.div
                    key={link.id}
                    layout
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 8 }}
                    className="menu-item-hover transition-transform duration-200"
                  >
                    <div className="group flex items-center p-2.5 rounded-xl hover:bg-muted/60 border border-transparent hover:border-border transition-all cursor-pointer">
                      <div className="w-8 h-8 rounded-lg bg-muted text-muted-foreground border border-border/60 flex items-center justify-center shrink-0 mr-3.5 font-semibold text-xs">
                        {link.title.charAt(0).toUpperCase()}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <span className="block font-medium text-sm text-foreground truncate">{link.title}</span>
                        <span className="block text-xs text-muted-foreground truncate">{link.url}</span>
                      </div>

                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity">
                        <a
                          href={link.url + fullAuthHash}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={cn(
                            buttonVariants({ variant: "ghost", size: "icon" }),
                            "h-8 w-8 rounded-lg text-muted-foreground hover:text-foreground"
                          )}
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>

                        <DropdownMenu>
                          <DropdownMenuTrigger
                            className={cn(
                              buttonVariants({ variant: "ghost", size: "icon" }),
                              "h-8 w-8 rounded-lg text-muted-foreground hover:text-foreground"
                            )}
                          >
                            <MoreVertical className="w-4 h-4" />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-36">
                            <DropdownMenuItem
                              onClick={() => openEditDialog(link)}
                            >
                              <Pencil className="w-4 h-4 mr-2" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              variant="destructive"
                              onClick={() => setDeletingLink(link)}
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
        <footer className="px-7 py-3.5 border-t border-border bg-card flex justify-between items-center text-[11px] font-medium text-muted-foreground shrink-0">
          <div className="flex gap-4">
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
              Saved
            </div>
          </div>
          <div className="tabular-nums text-muted-foreground/70">v{appVersion}</div>
        </footer>
      </motion.div>

      {/* Edit Link Dialog */}
      <Dialog
        open={Boolean(editingLink)}
        onOpenChange={(open) => {
          if (!open) {
            setEditingLink(null);
            setEditError('');
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit link</DialogTitle>
            <DialogDescription>
              Update the title or destination URL for this saved link.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="edit-link-title" className="text-xs font-medium text-foreground">
                Title
              </label>
              <Input
                id="edit-link-title"
                type="text"
                placeholder="e.g., github.com"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="h-10 px-3 rounded-xl text-sm"
                autoFocus
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="edit-link-url" className="text-xs font-medium text-foreground">
                URL
              </label>
              <Input
                id="edit-link-url"
                type="text"
                placeholder="https://github.com"
                value={editUrl}
                onChange={(e) => {
                  setEditUrl(e.target.value);
                  if (editError) setEditError('');
                }}
                aria-invalid={Boolean(editError)}
                className="h-10 px-3 rounded-xl text-sm"
              />
              {editError && (
                <p className="text-xs text-destructive">{editError}</p>
              )}
            </div>
            <DialogFooter className="pt-1">
              <DialogClose className={buttonVariants({ variant: "outline" })}>
                Cancel
              </DialogClose>
              <Button type="submit" disabled={!editUrl.trim()}>
                Save changes
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={Boolean(deletingLink)}
        onOpenChange={(open) => {
          if (!open) setDeletingLink(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete link?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove{' '}
              <span className="font-medium text-foreground">{deletingLink?.title}</span>{' '}
              from your saved links.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDelete}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
