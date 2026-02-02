"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

export default function ComparePdf() {
    const [file1, setFile1] = useState<File | null>(null);
    const [file2, setFile2] = useState<File | null>(null);
    const [preview1, setPreview1] = useState<string[]>([]);
    const [preview2, setPreview2] = useState<string[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [loading, setLoading] = useState(false);

    const handleFile1 = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const f = e.target.files?.[0];
        if (f && f.type === 'application/pdf') {
            setFile1(f);
            await renderPdf(f, setPreview1);
        }
    };

    const handleFile2 = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const f = e.target.files?.[0];
        if (f && f.type === 'application/pdf') {
            setFile2(f);
            await renderPdf(f, setPreview2);
        }
    };

    const renderPdf = async (file: File, setPreview: (previews: string[]) => void) => {
        setLoading(true);
        try {
            const pdfjsLib = await import('pdfjs-dist');
            if (typeof window !== 'undefined' && 'Worker' in window) {
                pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
            }

            const arrayBuffer = await file.arrayBuffer();
            const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
            const previews: string[] = [];

            for (let i = 1; i <= pdf.numPages; i++) {
                const page = await pdf.getPage(i);
                const viewport = page.getViewport({ scale: 1 });
                const canvas = document.createElement('canvas');
                canvas.width = viewport.width;
                canvas.height = viewport.height;
                const context = canvas.getContext('2d');
                if (context) {
                    await (page as any).render({ canvasContext: context, viewport }).promise;
                    previews.push(canvas.toDataURL());
                }
            }
            setPreview(previews);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const maxPages = Math.max(preview1.length, preview2.length);

    return (
        <div className="center-wrapper">
            <Link href="/" className="back-link">← Back</Link>

            <div className="hero-text">
                <h1 className="title">Compare PDF</h1>
                <p className="subtitle">Side-by-side comparison</p>
            </div>

            <div className="w-full max-w-5xl">
                {!file1 || !file2 ? (
                    <div className="content-box">
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                            <div style={{ textAlign: 'center' }}>
                                <p style={{ fontSize: '0.7rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', marginBottom: '1rem' }}>
                                    First PDF
                                </p>
                                <input
                                    type="file"
                                    accept="application/pdf"
                                    onChange={handleFile1}
                                    id="file1"
                                    style={{ display: 'none' }}
                                />
                                <label htmlFor="file1" className="btn" style={{ cursor: 'pointer', display: 'inline-block' }}>
                                    <span>{file1 ? file1.name : 'Select PDF'}</span>
                                </label>
                            </div>
                            <div style={{ textAlign: 'center' }}>
                                <p style={{ fontSize: '0.7rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', marginBottom: '1rem' }}>
                                    Second PDF
                                </p>
                                <input
                                    type="file"
                                    accept="application/pdf"
                                    onChange={handleFile2}
                                    id="file2"
                                    style={{ display: 'none' }}
                                />
                                <label htmlFor="file2" className="btn" style={{ cursor: 'pointer', display: 'inline-block' }}>
                                    <span>{file2 ? file2.name : 'Select PDF'}</span>
                                </label>
                            </div>
                        </div>
                    </div>
                ) : loading ? (
                    <div className="content-box">
                        <p style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.5rem', letterSpacing: '0.1em' }}>
                            Loading...
                        </p>
                    </div>
                ) : (
                    <div className="content-box" style={{ padding: '1.5rem' }}>
                        {/* Page navigation */}
                        <div className="flex justify-center gap-4 mb-4">
                            <button
                                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                disabled={currentPage <= 1}
                                className="btn btn-secondary"
                                style={{ height: '40px', padding: '0 1rem' }}
                            >
                                <span>←</span>
                            </button>
                            <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1rem', display: 'flex', alignItems: 'center' }}>
                                Page {currentPage} / {maxPages}
                            </span>
                            <button
                                onClick={() => setCurrentPage(p => Math.min(maxPages, p + 1))}
                                disabled={currentPage >= maxPages}
                                className="btn btn-secondary"
                                style={{ height: '40px', padding: '0 1rem' }}
                            >
                                <span>→</span>
                            </button>
                        </div>

                        {/* Side by side comparison */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div style={{ border: '1px solid rgba(255,255,255,0.2)', overflow: 'auto', maxHeight: '500px' }}>
                                {preview1[currentPage - 1] ? (
                                    <img src={preview1[currentPage - 1]} alt="PDF 1" style={{ width: '100%' }} />
                                ) : (
                                    <div style={{ padding: '2rem', textAlign: 'center', color: 'rgba(255,255,255,0.4)' }}>No page</div>
                                )}
                            </div>
                            <div style={{ border: '1px solid rgba(255,255,255,0.2)', overflow: 'auto', maxHeight: '500px' }}>
                                {preview2[currentPage - 1] ? (
                                    <img src={preview2[currentPage - 1]} alt="PDF 2" style={{ width: '100%' }} />
                                ) : (
                                    <div style={{ padding: '2rem', textAlign: 'center', color: 'rgba(255,255,255,0.4)' }}>No page</div>
                                )}
                            </div>
                        </div>

                        <div className="flex justify-center mt-4">
                            <button onClick={() => { setFile1(null); setFile2(null); setPreview1([]); setPreview2([]); }} className="btn btn-secondary">
                                <span>New Comparison</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
