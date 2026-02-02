# BrutPDF

A comprehensive, privacy-focused PDF toolkit built with Next.js. All processing happens locally in your browser - no servers, no uploads, complete privacy.

![Homepage](screenshots/homepage.png)

## Features

40 PDF Tools organized into categories:

### Conversion

- Merge PDF - Combine multiple PDFs into a single file
- Split PDF - Separate PDF into individual page files
- PDF to Image - Export PDF pages as individual image files
- Image to PDF - Convert JPG, PNG images into PDF documents
- PDF to Word - Extract text content into DOCX format
- PDF to TXT - Export as plain text file
- PDF to HTML - Convert PDF to HTML web format

### Optimize

- Compress - Reduce file size with quality options
- Crop PDF - Trim margins from all pages
- Resize PDF - Change page dimensions to A4, Letter, or custom
- Grayscale - Convert color pages to black and white
- Flatten - Bake annotations into static content
- Repair PDF - Fix corrupted or broken PDF files
- Scale Pages - Resize page content (zoom)
- Mirror PDF - Flip pages horizontally
- Remove Images - Strip images, keep text only

### Pages

- Rotate PDF - Rotate all pages by 90, 180, or 270 degrees
- Delete Pages - Remove specific pages from your PDF
- Extract Pages - Extract specific page ranges
- Reorder Pages - Drag and drop to rearrange page order
- Page Numbers - Add page numbering with position options
- Reverse Order - Flip the page order
- Duplicate Pages - Copy pages multiple times
- Add Blank - Insert empty pages
- Organize - Extract individual pages as separate files

### Edit

- Sign PDF - Draw or upload your signature
- Watermark - Overlay custom text across all pages
- Redact - Black out sensitive content permanently
- Annotate - Add text notes to specific pages
- Highlight - Add yellow highlight boxes
- Header/Footer - Add custom text to all pages
- Stamp PDF - Add date, status, or custom stamps
- Insert Images - Add images at specific positions

### Utilities

- Protect PDF - Add password protection metadata
- Unlock PDF - Remove password protection
- Extract Text - Copy or download all text content
- Fill Form - Fill interactive PDF form fields
- View PDF - Full-featured PDF viewer with zoom
- Compare - Side-by-side visual comparison
- Edit Metadata - Modify title, author, keywords

## Screenshots

### Merge PDF Tool

![Merge PDF](screenshots/merge-pdf.png)

### PDF Viewer

![PDF Viewer](screenshots/pdf-viewer.png)

## Tech Stack

- Framework: Next.js 16 with App Router
- Language: TypeScript
- PDF Processing: pdf-lib and pdfjs-dist
- Document Generation: docx for Word export
- Archive Support: jszip for batch downloads
- Styling: Custom CSS with CSS Variables

## Installation

### Prerequisites

- Node.js 18.17 or later
- npm, yarn, pnpm, or bun

### Quick Start

1. Clone the repository

   ```bash
   git clone https://github.com/aiforram1-stack/BrutPDF.git
   cd BrutPDF
   ```

2. Install dependencies

   ```bash
   npm install
   ```

3. Start the development server

   ```bash
   npm run dev
   ```

4. Open your browser and navigate to <http://localhost:3000>

### Production Build

```bash
npm run build
npm start
```

## Project Structure

```text
BrutPDF/
├── public/
│   └── pdf.worker.min.mjs     # PDF.js worker for rendering
├── src/
│   ├── app/
│   │   ├── page.tsx           # Homepage with tool grid
│   │   ├── globals.css        # Global styles
│   │   ├── layout.tsx         # Root layout
│   │   └── [tool-name]/       # Individual tool pages
│   │       └── page.tsx
│   ├── components/
│   │   └── FileDropper.tsx    # Reusable file upload component
│   └── utils/
│       └── pdf.ts             # PDF utility functions
├── screenshots/               # README screenshots
├── package.json
└── README.md
```

## Key Features

- Complete Privacy: All PDF processing happens in your browser. Files never leave your device.
- No Server Required: Works entirely client-side. No backend infrastructure needed.
- Modern UI: Clean, dark-themed interface with smooth animations.
- Drag and Drop: Easy file uploads with drag-and-drop support.
- Responsive Design: Works on desktop and tablet devices.
- High-DPI Support: Crisp PDF rendering on retina displays.

## Development

```bash
npm run dev      # Run development server
npm run lint     # Run linting
npm run build    # Build for production
```

## Browser Support

- Chrome 90+
- Firefox 90+
- Safari 14+
- Edge 90+

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Author

Antigravity Systems
