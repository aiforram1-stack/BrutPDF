"use client";

import { useState } from "react";
import Link from "next/link";
import FileDropper from "@/components/FileDropper";
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';

export default function PageNumbers() {
    const [file, setFile] = useState<File | null>(null);
    const [position, setPosition] = useState<'bottom-center' | 'bottom-right' | 'top-center'>('bottom-center');
    const [format, setFormat] = useState<'simple' | 'full'>('simple');
    const [processing, setProcessing] = useState(false);

    const handleFiles = (newFiles: File[]) => {
        if (newFiles.length > 0 && newFiles[0].type === 'application/pdf') {
            setFile(newFiles[0]);
        }
    };

    const handleAddPageNumbers = async () => {
        if (!file) return;
        setProcessing(true);
        try {
            const arrayBuffer = await file.arrayBuffer();
            const pdf = await PDFDocument.load(arrayBuffer);
            const font = await pdf.embedFont(StandardFonts.Helvetica);
            const pages = pdf.getPages();
            const totalPages = pages.length;

            pages.forEach((page, index) => {
                const { width, height } = page.getSize();
                const pageNum = index + 1;
                const text = format === 'simple' ? `${pageNum}` : `Page ${pageNum} of ${totalPages}`;
                const textWidth = font.widthOfTextAtSize(text, 10);

                let x: number, y: number;
                switch (position) {
                    case 'bottom-center':
                        x = (width - textWidth) / 2;
                        y = 30;
                        break;
                    case 'bottom-right':
                        x = width - textWidth - 40;
                        y = 30;
                        break;
                    case 'top-center':
                        x = (width - textWidth) / 2;
                        y = height - 30;
                        break;
                }

                page.drawText(text, {
                    x,
                    y,
                    size: 10,
                    font,
                    color: rgb(0.3, 0.3, 0.3),
                });
            });

            const pdfBytes = await pdf.save();
            const blob = new Blob([pdfBytes as BlobPart], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `NUMBERED-${file.name}`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        } catch (err) {
            console.error(err);
            alert("Error adding page numbers");
        } finally {
            setProcessing(false);
        }
    };

    return (
        <div className="center-wrapper">
            <Link href="/" className="back-link">← Back</Link>

            <div className="hero-text">
                <h1 className="title">Page Numbers</h1>
                <p className="subtitle">Add page numbers to your PDF</p>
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
                            marginBottom: '2rem',
                        }}>{file.name}</h2>

                        <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{ display: 'block', fontSize: '0.7rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', marginBottom: '0.5rem' }}>Position</label>
                            <div className="flex gap-4 justify-center" style={{ flexWrap: 'wrap' }}>
                                {(['bottom-center', 'bottom-right', 'top-center'] as const).map(pos => (
                                    <button
                                        key={pos}
                                        onClick={() => setPosition(pos)}
                                        className={position === pos ? "btn" : "btn btn-secondary"}
                                        style={{ height: '40px', padding: '0 1rem', fontSize: '0.8rem' }}
                                    >
                                        <span>{pos.replace('-', ' ')}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div style={{ marginBottom: '2rem' }}>
                            <label style={{ display: 'block', fontSize: '0.7rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', marginBottom: '0.5rem' }}>Format</label>
                            <div className="flex gap-4 justify-center">
                                <button
                                    onClick={() => setFormat('simple')}
                                    className={format === 'simple' ? "btn" : "btn btn-secondary"}
                                    style={{ height: '40px', padding: '0 1.5rem' }}
                                >
                                    <span>1, 2, 3...</span>
                                </button>
                                <button
                                    onClick={() => setFormat('full')}
                                    className={format === 'full' ? "btn" : "btn btn-secondary"}
                                    style={{ height: '40px', padding: '0 1.5rem' }}
                                >
                                    <span>Page X of Y</span>
                                </button>
                            </div>
                        </div>

                        <div className="flex gap-4 justify-center">
                            <button onClick={() => setFile(null)} className="btn btn-secondary">
                                <span>Cancel</span>
                            </button>
                            <button onClick={handleAddPageNumbers} disabled={processing} className="btn">
                                <span>{processing ? "Processing..." : "Add Numbers"}</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
