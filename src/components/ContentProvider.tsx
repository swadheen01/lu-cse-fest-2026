'use client';

import { createContext, useContext } from 'react';
import { DEFAULT_CONTENT, type SiteContent } from '@/lib/data';

const ContentContext = createContext<SiteContent>(DEFAULT_CONTENT);

/** Receives the live site content from the root (server) layout. */
export function ContentProvider({ value, children }: { value: SiteContent; children: React.ReactNode }) {
  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

/** Live, admin-editable site content for Client Components. */
export function useContent(): SiteContent {
  return useContext(ContentContext);
}
