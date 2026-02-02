"use client";

import { useState } from "react";
import Link from "next/link";
import FileDropper from "@/components/FileDropper";
import { PDFDocument } from 'pdf-lib';

export default function ExtractPages() {
    const [file, setFile] = useState<File | null>(null);
    const [totalPages, setTotalPages] = useState(0);
    const [pageRange, setPageRange] = useState('');
    const [processing, setProcessing] = useState(false);

    const handleFiles = async (newFiles: File[]) => {
        if (newFiles.length > 0 && newFiles[0].type === 'application/pdf') {
            setFile(newFiles[0]);
            const arrayBuffer = await newFiles[0].arrayBuffer();
            const pdf = await PDFDocument.load(arrayBuffer);
            setTotalPages(pdf.getPageCount());
            setPageRange(`1-${pdf.getPageCount()}`);
        }
    };

    const parsePageRange = (range: string, max: number): number[] => {
        const pages: Set<number> = new Set();
        const parts = range.split(',').map(p => p.trim());

        for (const part of parts) {
            if (part.includes('-')) {
                const [start, end] = part.split('-').map(n => parseInt(n.trim()));
                if (!isNaN(start) && !isNaN(end)) {
                    for (let i = Math.max(1, start); i <= Math.min(max, end); i++) {
                        pages.add(i);
                    }
                }
            } else {
                const num = parseInt(part);
                if (!isNaN(num) && num >= 1 && num <= max) {
                    pages.add(num);
                }
            }
        }

        return Array.from(pages).sort((a, b) => a - b);
    };

    const handleExtract = async () => {
        if (!file || !pageRange.trim()) return;
        setProcessing(true);

        try {
            const arrayBuffer = await file.arrayBuffer();
            const pdf = await PDFDocument.load(arrayBuffer);
            const pages = parsePageRange(pageRange, pdf.getPageCount());

            if (pages.length === 0) {
                alert("No valid pages selected");
                setProcessing(false);
                return;
            }

            const newPdf = await PDFDocument.create();
            const copiedPages = await newPdf.copyPages(pdf, pages.map(p => p - 1));
            copiedPages.forEach(page => newPdf.addPage(page));

            const pdfBytes = await newPdf.save();
            const blob = new Blob([pdfBytes as BlobPart], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `EXTRACTED-${pages.length}pages-${file.name}`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        } catch (err) {
            console.error(err);
            alert("Error extracting pages");
        } finally {
            setProcessing(false);
        }
    };

    return (
        <div className="center-wrapper">
            <Link href="/" className="back-link">← Back</Link>

            <div className="hero-text">
                <h1 className="title">Extract Pages</h1>
                <p className="subtitle">Extract specific pages or ranges</p>
            </div>

            <div className="w-full max-w-3xl">
                {!file ? (
                    <FileDropper onFilesSelected={handleFiles} accept="application/pdf" multiple={false} />
                ) : (
                    <div className="content-box">
                        <h2 style={{
                            fontFamily: "'Bebas Neue', sans-serif",
                            fontSize: '1.5rem',
                            letterSpacing: '0.1em',
                            marginBottom: '0.5rem',
                        }}>{file.name}</h2>

                        <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', marginBottom: '1.5rem' }}>
                            {totalPages} pages total
                        </p>

                        <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{
                                display: 'block',
                                fontSize: '0.7rem',
                                letterSpacing: '0.2em',
                                textTransform: 'uppercase',
                                color: 'rgba(255,255,255,0.5)',
                                marginBottom: '0.5rem'
                            }}>
                                Page Range (e.g., 1-3, 5, 7-10)
                            </label>
                            <input
                                type="text"
                                value={pageRange}
                                onChange={(e) => setPageRange(e.target.value)}
                                placeholder="1-3, 5, 7-10"
                                style={{
                                    width: '100%',
                                    maxWidth: '300px',
                                    padding: '0.75rem',
                                    background: 'transparent',
                                    border: '1px solid rgba(255,255,255,0.2)',
                                    color: '#fff',
                                    fontFamily: "'Inter', sans-serif",
                                    textAlign: 'center',
                                    fontSize: '1rem',
                                }}
                            />
                        </div>

                        <p style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', marginBottom: '1.5rem' }}>
                            Preview: {parsePageRange(pageRange, totalPages).length} page(s) will be extracted
                        </p>

                        <div className="flex gap-4 justify-center">
                            <button onClick={() => setFile(null)} className="btn btn-secondary">
                                <span>Cancel</span>
                            </button>
                            <button onClick={handleExtract} disabled={processing || !pageRange.trim()} className="btn">
                                <span>{processing ? "Extracting..." : "Extract Pages"}</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
