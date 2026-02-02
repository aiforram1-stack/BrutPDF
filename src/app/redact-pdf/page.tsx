"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import FileDropper from "@/components/FileDropper";
import { PDFDocument, rgb } from 'pdf-lib';

export default function RedactPdf() {
    const [file, setFile] = useState<File | null>(null);
    const [pagePreview, setPagePreview] = useState<string | null>(null);
    const [pageSize, setPageSize] = useState({ width: 0, height: 0 });
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [redactions, setRedactions] = useState<{ page: number, x: number, y: number, width: number, height: number }[]>([]);
    const [isDrawing, setIsDrawing] = useState(false);
    const [startPos, setStartPos] = useState({ x: 0, y: 0 });
    const [currentRect, setCurrentRect] = useState<{ x: number, y: number, width: number, height: number } | null>(null);
    const [processing, setProcessing] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    const handleFiles = async (newFiles: File[]) => {
        if (newFiles.length > 0 && newFiles[0].type === 'application/pdf') {
            setFile(newFiles[0]);
            setRedactions([]);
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
            setRedactions([...redactions, { page: currentPage, ...currentRect }]);
        }
        setIsDrawing(false);
        setCurrentRect(null);
    };

    const handleRedact = async () => {
        if (!file || redactions.length === 0) return;
        setProcessing(true);

        try {
            const arrayBuffer = await file.arrayBuffer();
            const pdf = await PDFDocument.load(arrayBuffer);
            const pages = pdf.getPages();

            // Get container dimensions for scaling
            const containerWidth = containerRef.current?.clientWidth || pageSize.width;
            const containerHeight = containerRef.current?.clientHeight || pageSize.height;

            for (const redaction of redactions) {
                const page = pages[redaction.page - 1];
                const { width, height } = page.getSize();

                // Scale from preview to PDF coordinates
                const scaleX = width / containerWidth;
                const scaleY = height / containerHeight;

                const pdfX = redaction.x * scaleX;
                const pdfY = height - (redaction.y + redaction.height) * scaleY;
                const pdfWidth = redaction.width * scaleX;
                const pdfHeight = redaction.height * scaleY;

                page.drawRectangle({
                    x: pdfX,
                    y: pdfY,
                    width: pdfWidth,
                    height: pdfHeight,
                    color: rgb(0, 0, 0),
                });
            }

            const pdfBytes = await pdf.save();
            const blob = new Blob([pdfBytes as BlobPart], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `REDACTED-${file.name}`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        } catch (err) {
            console.error(err);
            alert("Error redacting PDF");
        } finally {
            setProcessing(false);
        }
    };

    const pageRedactions = redactions.filter(r => r.page === currentPage);

    return (
        <div className="center-wrapper">
            <Link href="/" className="back-link">← Back</Link>

            <div className="hero-text">
                <h1 className="title">Redact PDF</h1>
                <p className="subtitle">Black out sensitive content</p>
            </div>

            <div className="w-full max-w-4xl">
                {!file ? (
                    <FileDropper onFilesSelected={handleFiles} accept="application/pdf" multiple={false} />
                ) : (
                    <div className="content-box" style={{ padding: '1.5rem' }}>
                        <p style={{ fontSize: '0.7rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', marginBottom: '1rem', textAlign: 'center' }}>
                            Draw rectangles to mark areas to redact
                        </p>

                        {/* Page navigation */}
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

                        {/* Preview with redaction drawing */}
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
                            {/* Existing redactions for current page */}
                            {pageRedactions.map((r, i) => (
                                <div key={i} style={{
                                    position: 'absolute',
                                    left: r.x,
                                    top: r.y,
                                    width: r.width,
                                    height: r.height,
                                    background: 'rgba(0,0,0,0.8)',
                                    border: '1px solid red',
                                }} />
                            ))}
                            {/* Current drawing */}
                            {currentRect && (
                                <div style={{
                                    position: 'absolute',
                                    left: currentRect.x,
                                    top: currentRect.y,
                                    width: currentRect.width,
                                    height: currentRect.height,
                                    background: 'rgba(0,0,0,0.5)',
                                    border: '2px dashed red',
                                }} />
                            )}
                        </div>

                        <p style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', marginBottom: '1rem', textAlign: 'center' }}>
                            {redactions.length} redaction(s) marked
                        </p>

                        <div className="flex gap-4 justify-center">
                            <button onClick={() => setRedactions([])} className="btn btn-secondary">
                                <span>Clear All</span>
                            </button>
                            <button onClick={handleRedact} disabled={processing || redactions.length === 0} className="btn">
                                <span>{processing ? "Redacting..." : "Apply Redactions"}</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
