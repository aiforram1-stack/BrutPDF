"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import FileDropper from "@/components/FileDropper";
import { PDFDocument, rgb } from 'pdf-lib';

export default function HighlightPdf() {
    const [file, setFile] = useState<File | null>(null);
    const [pagePreview, setPagePreview] = useState<string | null>(null);
    const [pageSize, setPageSize] = useState({ width: 0, height: 0 });
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [highlights, setHighlights] = useState<{ page: number, x: number, y: number, width: number, height: number }[]>([]);
    const [isDrawing, setIsDrawing] = useState(false);
    const [startPos, setStartPos] = useState({ x: 0, y: 0 });
    const [currentRect, setCurrentRect] = useState<{ x: number, y: number, width: number, height: number } | null>(null);
    const [processing, setProcessing] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    const handleFiles = async (newFiles: File[]) => {
        if (newFiles.length > 0 && newFiles[0].type === 'application/pdf') {
            setFile(newFiles[0]);
            setHighlights([]);
            await renderPage(newFiles[0], 1);
        }
    };

    const renderPage = async (pdfFile: File, pageNum: number) => {
        const pdfjsLib = await import('pdfjs-dist');
        if (typeof window !== 'undefined' && 'Worker' in window) {
            pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
        }

        const arrayBuffer = await pdfFile.arrayBuffer();
        const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
        setTotalPages(pdf.numPages);

        const page = await pdf.getPage(pageNum);
        const viewport = page.getViewport({ scale: 1 });
        setPageSize({ width: viewport.width, height: viewport.height });

        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const context = canvas.getContext('2d');
        if (context) {
            await (page as any).render({ canvasContext: context, viewport }).promise;
            setPagePreview(canvas.toDataURL());
        }
        setCurrentPage(pageNum);
    };

    const handleMouseDown = (e: React.MouseEvent) => {
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        setIsDrawing(true);
        setStartPos({ x, y });
        setCurrentRect({ x, y, width: 0, height: 0 });
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!isDrawing || !containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        setCurrentRect({
            x: Math.min(startPos.x, x),
            y: Math.min(startPos.y, y),
            width: Math.abs(x - startPos.x),
            height: Math.abs(y - startPos.y),
        });
    };

    const handleMouseUp = () => {
        if (currentRect && currentRect.width > 5 && currentRect.height > 5) {
            setHighlights([...highlights, { page: currentPage, ...currentRect }]);
        }
        setIsDrawing(false);
        setCurrentRect(null);
    };

    const handleHighlight = async () => {
        if (!file || highlights.length === 0) return;
        setProcessing(true);

        try {
            const arrayBuffer = await file.arrayBuffer();
            const pdf = await PDFDocument.load(arrayBuffer);
            const pages = pdf.getPages();

            const containerWidth = containerRef.current?.clientWidth || pageSize.width;
            const containerHeight = containerRef.current?.clientHeight || pageSize.height;

            for (const highlight of highlights) {
                const page = pages[highlight.page - 1];
                const { width, height } = page.getSize();

                const scaleX = width / containerWidth;
                const scaleY = height / containerHeight;

                const pdfX = highlight.x * scaleX;
                const pdfY = height - (highlight.y + highlight.height) * scaleY;
                const pdfWidth = highlight.width * scaleX;
                const pdfHeight = highlight.height * scaleY;

                page.drawRectangle({
                    x: pdfX,
                    y: pdfY,
                    width: pdfWidth,
                    height: pdfHeight,
                    color: rgb(1, 1, 0),
                    opacity: 0.4,
                });
            }

            const pdfBytes = await pdf.save();
            const blob = new Blob([pdfBytes as BlobPart], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `HIGHLIGHTED-${file.name}`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        } catch (err) {
            console.error(err);
            alert("Error highlighting PDF");
        } finally {
            setProcessing(false);
        }
    };

    const pageHighlights = highlights.filter(h => h.page === currentPage);

    return (
        <div className="center-wrapper">
            <Link href="/" className="back-link">← Back</Link>

            <div className="hero-text">
                <h1 className="title">Highlight PDF</h1>
                <p className="subtitle">Add yellow highlight boxes</p>
            </div>

            <div className="w-full max-w-4xl">
                {!file ? (
                    <FileDropper onFilesSelected={handleFiles} accept="application/pdf" multiple={false} />
                ) : (
                    <div className="content-box" style={{ padding: '1.5rem' }}>
                        <p style={{ fontSize: '0.7rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', marginBottom: '1rem', textAlign: 'center' }}>
                            Draw rectangles to add highlights
                        </p>

                        <div className="flex justify-center gap-4 mb-4">
                            <button onClick={() => file && renderPage(file, currentPage - 1)} disabled={currentPage <= 1} className="btn btn-secondary" style={{ height: '36px', padding: '0 1rem' }}>
                                <span>←</span>
                            </button>
                            <span style={{ fontFamily: "'Bebas Neue', sans-serif", display: 'flex', alignItems: 'center' }}>
                                Page {currentPage} / {totalPages}
                            </span>
                            <button onClick={() => file && renderPage(file, currentPage + 1)} disabled={currentPage >= totalPages} className="btn btn-secondary" style={{ height: '36px', padding: '0 1rem' }}>
                                <span>→</span>
                            </button>
                        </div>

                        <div
                            ref={containerRef}
                            onMouseDown={handleMouseDown}
                            onMouseMove={handleMouseMove}
                            onMouseUp={handleMouseUp}
                            onMouseLeave={handleMouseUp}
                            style={{
                                position: 'relative',
                                width: '100%',
                                maxWidth: '600px',
                                margin: '0 auto 1.5rem',
                                aspectRatio: `${pageSize.width} / ${pageSize.height}`,
                                backgroundImage: pagePreview ? `url(${pagePreview})` : 'none',
                                backgroundSize: 'contain',
                                backgroundRepeat: 'no-repeat',
                                backgroundPosition: 'center',
                                border: '1px solid rgba(255,255,255,0.2)',
                                cursor: 'crosshair',
                            }}
                        >
                            {pageHighlights.map((h, i) => (
                                <div key={i} style={{
                                    position: 'absolute',
                                    left: h.x,
                                    top: h.y,
                                    width: h.width,
                                    height: h.height,
                                    background: 'rgba(255, 255, 0, 0.4)',
                                    border: '1px solid rgba(255, 200, 0, 0.8)',
                                }} />
                            ))}
                            {currentRect && (
                                <div style={{
                                    position: 'absolute',
                                    left: currentRect.x,
                                    top: currentRect.y,
                                    width: currentRect.width,
                                    height: currentRect.height,
                                    background: 'rgba(255, 255, 0, 0.3)',
                                    border: '2px dashed rgba(255, 200, 0, 0.8)',
                                }} />
                            )}
                        </div>

                        <p style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', marginBottom: '1rem', textAlign: 'center' }}>
                            {highlights.length} highlight(s) added
                        </p>

                        <div className="flex gap-4 justify-center">
                            <button onClick={() => setHighlights([])} className="btn btn-secondary">
                                <span>Clear All</span>
                            </button>
                            <button onClick={handleHighlight} disabled={processing || highlights.length === 0} className="btn">
                                <span>{processing ? "Applying..." : "Apply Highlights"}</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
