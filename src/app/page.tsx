"use client";

import { useState } from "react";
import Link from "next/link";

export default function Home() {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // 40 tools ordered by popularity/usage
  const tools = [
    // Most Popular
    { title: "Merge PDF", href: "/merge-pdf", category: "Conversion", desc: "Combine multiple PDFs into a single file" },
    { title: "Compress", href: "/compress", category: "Optimize", desc: "Reduce file size with quality options" },
    { title: "Split PDF", href: "/split-pdf", category: "Conversion", desc: "Separate PDF into individual page files" },
    { title: "PDF to Image", href: "/pdf-to-image", category: "Conversion", desc: "Export PDF pages as individual image files" },
    { title: "Image to PDF", href: "/image-to-pdf", category: "Conversion", desc: "Convert JPG, PNG images into PDF documents" },
    { title: "Sign PDF", href: "/sign-pdf", category: "Edit", desc: "Draw or upload your signature" },
    { title: "Rotate PDF", href: "/rotate-pdf", category: "Pages", desc: "Rotate all pages by 90°, 180°, or 270°" },
    { title: "Delete Pages", href: "/delete-pages", category: "Pages", desc: "Remove specific pages from your PDF" },
    // High Usage
    { title: "Extract Pages", href: "/extract-pages", category: "Pages", desc: "Extract specific page ranges" },
    { title: "PDF to Word", href: "/pdf-to-word", category: "Conversion", desc: "Extract text content into DOCX format" },
    { title: "Watermark", href: "/watermark-pdf", category: "Edit", desc: "Overlay custom text across all pages" },
    { title: "Protect PDF", href: "/protect-pdf", category: "Utilities", desc: "Add password protection metadata" },
    { title: "Unlock PDF", href: "/unlock-pdf", category: "Utilities", desc: "Remove password protection" },
    { title: "Reorder Pages", href: "/reorder-pages", category: "Pages", desc: "Drag and drop to rearrange page order" },
    { title: "Page Numbers", href: "/page-numbers", category: "Pages", desc: "Add page numbering with position options" },
    { title: "Crop PDF", href: "/crop-pdf", category: "Optimize", desc: "Trim margins from all pages" },
    // Medium Usage
    { title: "Redact", href: "/redact-pdf", category: "Edit", desc: "Black out sensitive content permanently" },
    { title: "Extract Text", href: "/extract-text", category: "Utilities", desc: "Copy or download all text content" },
    { title: "PDF to TXT", href: "/pdf-to-txt", category: "Conversion", desc: "Export as plain text file" },
    { title: "PDF to HTML", href: "/pdf-to-html", category: "Conversion", desc: "Convert PDF to HTML web format" },
    { title: "Resize PDF", href: "/resize-pdf", category: "Optimize", desc: "Change page dimensions to A4, Letter, or custom" },
    { title: "Annotate", href: "/annotate-pdf", category: "Edit", desc: "Add text notes to specific pages" },
    { title: "Highlight", href: "/highlight-pdf", category: "Edit", desc: "Add yellow highlight boxes" },
    { title: "Header/Footer", href: "/header-footer", category: "Edit", desc: "Add custom text to all pages" },
    // Regular Usage
    { title: "Stamp PDF", href: "/stamp-pdf", category: "Edit", desc: "Add date, status, or custom stamps" },
    { title: "Insert Images", href: "/insert-images", category: "Edit", desc: "Add images at specific positions" },
    { title: "Grayscale", href: "/grayscale-pdf", category: "Optimize", desc: "Convert color pages to black and white" },
    { title: "Flatten", href: "/flatten-pdf", category: "Optimize", desc: "Bake annotations into static content" },
    { title: "Fill Form", href: "/fill-form", category: "Utilities", desc: "Fill interactive PDF form fields" },
    { title: "View PDF", href: "/view-pdf", category: "Utilities", desc: "Full-featured PDF viewer with zoom" },
    { title: "Compare", href: "/compare-pdf", category: "Utilities", desc: "Side-by-side visual comparison" },
    { title: "Edit Metadata", href: "/edit-metadata", category: "Utilities", desc: "Modify title, author, keywords" },
    // Specialized Tools
    { title: "Repair PDF", href: "/repair-pdf", category: "Optimize", desc: "Fix corrupted or broken PDF files" },
    { title: "Scale Pages", href: "/scale-pages", category: "Optimize", desc: "Resize page content (zoom)" },
    { title: "Reverse Order", href: "/reverse-order", category: "Pages", desc: "Flip the page order" },
    { title: "Duplicate Pages", href: "/duplicate-pages", category: "Pages", desc: "Copy pages multiple times" },
    { title: "Add Blank", href: "/add-blank-pages", category: "Pages", desc: "Insert empty pages" },
    { title: "Organize", href: "/organize", category: "Pages", desc: "Extract individual pages as separate files" },
    { title: "Mirror PDF", href: "/mirror-pdf", category: "Optimize", desc: "Flip pages horizontally" },
    { title: "Remove Images", href: "/remove-images", category: "Optimize", desc: "Strip images, keep text only" },
  ];

  return (
    <div className="center-wrapper">
      <div className="hero-text">
        <h1 className="title">PDF Converter</h1>
        <p className="subtitle">
          Secure local tools. No servers. No uploads.
        </p>
      </div>

      <div className="w-full max-w-4xl mb-12">
        <Link href="/view-pdf" className="block">
          <div className="action-box">
            <h2>View PDF</h2>
            <div className="btn">
              <span>Open Viewer</span>
            </div>
          </div>
        </Link>
      </div>

      {/* View toggle */}
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setViewMode('grid')}
          className={viewMode === 'grid' ? 'btn' : 'btn btn-secondary'}
          style={{ height: '36px', padding: '0 1rem', fontSize: '0.7rem' }}
        >
          <span>⊞ Grid</span>
        </button>
        <button
          onClick={() => setViewMode('list')}
          className={viewMode === 'list' ? 'btn' : 'btn btn-secondary'}
          style={{ height: '36px', padding: '0 1rem', fontSize: '0.7rem' }}
        >
          <span>☰ List</span>
        </button>
      </div>

      {viewMode === 'grid' ? (
        <>
          {/* Grid View - Compact 4-column layout */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 w-full max-w-4xl">
            {tools.map(t => <ToolLink key={t.href} {...t} />)}
          </div>
        </>
      ) : (
        <>
          {/* List View with descriptions */}
          <div className="w-full max-w-2xl">
            {['Conversion', 'Optimize', 'Pages', 'Edit', 'Utilities'].map(category => (
              <div key={category} style={{ marginBottom: '2rem' }}>
                <h3 style={{
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: '0.85rem',
                  letterSpacing: '0.25em',
                  color: 'rgba(255,255,255,0.35)',
                  marginBottom: '0.75rem',
                  borderBottom: '1px solid rgba(255,255,255,0.08)',
                  paddingBottom: '0.5rem'
                }}>
                  {category}
                </h3>
                <div className="flex flex-col gap-2">
                  {tools.filter(t => t.category === category).map(t => (
                    <Link
                      key={t.href}
                      href={t.href}
                      className="list-item"
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.25rem',
                        padding: '0.875rem 1.25rem',
                        border: '1px solid rgba(255,255,255,0.08)',
                        textDecoration: 'none',
                        transition: 'all 0.2s ease',
                      }}
                    >
                      <span style={{
                        color: '#fff',
                        fontFamily: "'Bebas Neue', sans-serif",
                        fontSize: '1.1rem',
                        letterSpacing: '0.08em',
                      }}>
                        {t.title}
                      </span>
                      <span style={{
                        color: 'rgba(255,255,255,0.45)',
                        fontFamily: "'Inter', sans-serif",
                        fontSize: '0.75rem',
                        fontWeight: 300,
                        letterSpacing: '0.02em',
                      }}>
                        {t.desc}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <footer className="footer">
        Antigravity Systems
      </footer>
    </div>
  );
}

function ToolLink({ title, href }: { title: string, href: string, category?: string, desc?: string }) {
  return (
    <Link href={href} className="tool-link">
      <span>{title}</span>
    </Link>
  );
}
