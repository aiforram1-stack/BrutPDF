"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import FileDropper from "@/components/FileDropper";

export default function ViewPdf() {
    const [file, setFile] = useState<File | null>(null);
    const [pdfDoc, setPdfDoc] = useState<any>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [scale, setScale] = useState(1);
    const [loading, setLoading] = useState(false);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    const handleFiles = (newFiles: File[]) => {
        if (newFiles.length > 0 && newFiles[0].type === 'application/pdf') {
            setFile(newFiles[0]);
        }
    };

    useEffect(() => {
        if (!file) return;

        const loadPdf = async () => {
            setLoading(true);
            try {
                const pdfjsLib = await import('pdfjs-dist');
                if (typeof window !== 'undefined' && 'Worker' in window) {
                    pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
                }

                const arrayBuffer = await file.arrayBuffer();
                const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
                setPdfDoc(pdf);
                setTotalPages(pdf.numPages);
                setCurrentPage(1);
            } catch (err) {
                console.error(err);
                alert("Error loading PDF");
            } finally {
                setLoading(false);
            }
        };

        loadPdf();
    }, [file]);

    useEffect(() => {
        if (!pdfDoc || !canvasRef.current) return;

        const renderPage = async () => {
            const page = await pdfDoc.getPage(currentPage);

            // Use device pixel ratio for high-DPI displays
            const pixelRatio = window.devicePixelRatio || 1;
            const viewport = page.getViewport({ scale: scale * pixelRatio });

            const canvas = canvasRef.current!;
            const context = canvas.getContext('2d');

            // Set actual canvas size for high-DPI
            canvas.width = viewport.width;
            canvas.height = viewport.height;

            // Set display size (CSS)
            canvas.style.width = `${viewport.width / pixelRatio}px`;
            canvas.style.height = `${viewport.height / pixelRatio}px`;

            if (context) {
                // Clear and render
                context.clearRect(0, 0, canvas.width, canvas.height);
                await page.render({
                    canvasContext: context,
                    viewport: viewport,
                }).promise;
            }
        };

        renderPage();
    }, [pdfDoc, currentPage, scale]);

    const goToPage = (page: number) => {
        if (page >= 1 && page <= totalPages) {
            setCurrentPage(page);
        }
    };

    const zoomIn = () => setScale(s => Math.min(s + 0.25, 4));
    const zoomOut = () => setScale(s => Math.max(s - 0.25, 0.5));
    const fitWidth = () => {
        if (containerRef.current && pdfDoc) {
            const containerWidth = containerRef.current.clientWidth - 40; // padding
            pdfDoc.getPage(currentPage).then((page: any) => {
                const viewport = page.getViewport({ scale: 1 });
                const newScale = containerWidth / viewport.width;
                setScale(Math.min(Math.max(newScale, 0.5), 4));
            });
        }
    };

    return (
        <div className="center-wrapper">
            <Link href="/" className="back-link">← Back</Link>

            <div className="hero-text">
                <h1 className="title">PDF Viewer</h1>
                <p className="subtitle">View and navigate PDF documents</p>
            </div>

            <div className="w-full max-w-5xl">
                {!file ? (
                    <FileDropper onFilesSelected={handleFiles} accept="application/pdf" multiple={false} />
                ) : loading ? (
                    <div className="content-box">
                        <p style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.5rem', letterSpacing: '0.1em' }}>
                            Loading...
                        </p>
                    </div>
                ) : (
                    <div className="content-box" style={{ padding: '1.5rem' }}>
                        {/* Controls */}
                        <div className="flex justify-center gap-3 mb-4" style={{ flexWrap: 'wrap' }}>
                            <button onClick={zoomOut} className="btn btn-secondary" style={{ padding: '0 1rem', height: '36px', minWidth: '40px' }}>
                                <span>−</span>
                            </button>
                            <span style={{
                                fontFamily: "'Bebas Neue', sans-serif",
                                fontSize: '0.9rem',
                                letterSpacing: '0.1em',
                                display: 'flex',
                                alignItems: 'center',
                                minWidth: '50px',
                                justifyContent: 'center'
                            }}>
                                {Math.round(scale * 100)}%
                            </span>
                            <button onClick={zoomIn} className="btn btn-secondary" style={{ padding: '0 1rem', height: '36px', minWidth: '40px' }}>
                                <span>+</span>
                            </button>
                            <button onClick={fitWidth} className="btn btn-secondary" style={{ padding: '0 0.75rem', height: '36px', fontSize: '0.7rem' }}>
                                <span>Fit</span>
                            </button>

                            <div style={{ width: '1px', background: 'rgba(255,255,255,0.2)', margin: '0 0.25rem' }}></div>

                            <button
                                onClick={() => goToPage(currentPage - 1)}
                                disabled={currentPage <= 1}
                                className="btn btn-secondary"
                                style={{ padding: '0 1rem', height: '36px', minWidth: '40px' }}
                            >
                                <span>←</span>
                            </button>
                            <span style={{
                                fontFamily: "'Bebas Neue', sans-serif",
                                fontSize: '0.9rem',
                                letterSpacing: '0.1em',
                                display: 'flex',
                                alignItems: 'center'
                            }}>
                                {currentPage} / {totalPages}
                            </span>
                            <button
                                onClick={() => goToPage(currentPage + 1)}
                                disabled={currentPage >= totalPages}
                                className="btn btn-secondary"
                                style={{ padding: '0 1rem', height: '36px', minWidth: '40px' }}
                            >
                                <span>→</span>
                            </button>
                        </div>

                        {/* Canvas Container */}
                        <div
                            ref={containerRef}
                            style={{
                                overflow: 'auto',
                                maxHeight: '70vh',
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'flex-start',
                                background: '#1a1a1a',
                                border: '1px solid rgba(255,255,255,0.1)',
                                padding: '20px',
                                borderRadius: '4px'
                            }}
                        >
                            <canvas
                                ref={canvasRef}
                                style={{
                                    boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
                                    background: '#fff'
                                }}
                            />
                        </div>

                        {/* File info */}
                        <p style={{
                            fontSize: '0.7rem',
                            color: 'rgba(255,255,255,0.4)',
                            marginTop: '1rem',
                            textAlign: 'center'
                        }}>
                            {file.name}
                        </p>

                        {/* Reset */}
                        <div className="flex justify-center mt-4">
                            <button onClick={() => { setFile(null); setPdfDoc(null); }} className="btn btn-secondary">
                                <span>Close Document</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
