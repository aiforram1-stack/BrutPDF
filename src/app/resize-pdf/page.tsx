"use client";

import { useState } from "react";
import Link from "next/link";
import FileDropper from "@/components/FileDropper";
import { PDFDocument } from 'pdf-lib';

export default function ResizePdf() {
    const [file, setFile] = useState<File | null>(null);
    const [targetSize, setTargetSize] = useState<'a4' | 'letter' | 'legal' | 'custom'>('a4');
    const [customWidth, setCustomWidth] = useState(612);
    const [customHeight, setCustomHeight] = useState(792);
    const [processing, setProcessing] = useState(false);

    const pageSizes = {
        a4: { width: 595, height: 842, label: 'A4 (210 × 297 mm)' },
        letter: { width: 612, height: 792, label: 'Letter (8.5 × 11 in)' },
        legal: { width: 612, height: 1008, label: 'Legal (8.5 × 14 in)' },
        custom: { width: customWidth, height: customHeight, label: 'Custom' },
    };

    const handleFiles = (newFiles: File[]) => {
        if (newFiles.length > 0 && newFiles[0].type === 'application/pdf') {
            setFile(newFiles[0]);
        }
    };

    const handleResize = async () => {
        if (!file) return;
        setProcessing(true);

        try {
            const pdfjsLib = await import('pdfjs-dist');
            if (typeof window !== 'undefined' && 'Worker' in window) {
                pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
            }

            const { width: targetWidth, height: targetHeight } = pageSizes[targetSize];

            const arrayBuffer = await file.arrayBuffer();
            const sourcePdf = await pdfjsLib.getDocument(arrayBuffer).promise;
            const newPdf = await PDFDocument.create();

            for (let i = 1; i <= sourcePdf.numPages; i++) {
                const page = await sourcePdf.getPage(i);
                const viewport = page.getViewport({ scale: 2 });

                const canvas = document.createElement('canvas');
                canvas.width = viewport.width;
                canvas.height = viewport.height;
                const context = canvas.getContext('2d');

                if (context) {
                    await (page as any).render({ canvasContext: context, viewport }).promise;
                    const imgData = canvas.toDataURL('image/png');
                    const img = await newPdf.embedPng(imgData);

                    const newPage = newPdf.addPage([targetWidth, targetHeight]);

                    // Scale image to fit while maintaining aspect ratio
                    const imgAspect = img.width / img.height;
                    const pageAspect = targetWidth / targetHeight;
                    let drawWidth, drawHeight, drawX, drawY;

                    if (imgAspect > pageAspect) {
                        drawWidth = targetWidth;
                        drawHeight = targetWidth / imgAspect;
                        drawX = 0;
                        drawY = (targetHeight - drawHeight) / 2;
                    } else {
                        drawHeight = targetHeight;
                        drawWidth = targetHeight * imgAspect;
                        drawX = (targetWidth - drawWidth) / 2;
                        drawY = 0;
                    }

                    newPage.drawImage(img, { x: drawX, y: drawY, width: drawWidth, height: drawHeight });
                }
            }

            const pdfBytes = await newPdf.save();
            const blob = new Blob([pdfBytes as BlobPart], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `RESIZED-${file.name}`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        } catch (err) {
            console.error(err);
            alert("Error resizing PDF");
        } finally {
            setProcessing(false);
        }
    };

    return (
        <div className="center-wrapper">
            <Link href="/" className="back-link">← Back</Link>

            <div className="hero-text">
                <h1 className="title">Resize PDF</h1>
                <p className="subtitle">Change page dimensions</p>
            </div>

            <div className="w-full max-w-3xl">
                {!file ? (
                    <FileDropper onFilesSelected={handleFiles} accept="application/pdf" multiple={false} />
                ) : (
                    <div className="content-box">
                        <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.5rem', letterSpacing: '0.1em', marginBottom: '1.5rem' }}>
                            {file.name}
                        </h2>

                        <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{ display: 'block', fontSize: '0.7rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', marginBottom: '0.75rem' }}>
                                Target Page Size
                            </label>
                            <div className="flex flex-wrap gap-3 justify-center">
                                {(['a4', 'letter', 'legal', 'custom'] as const).map((size) => (
                                    <button
                                        key={size}
                                        onClick={() => setTargetSize(size)}
                                        className={targetSize === size ? 'btn' : 'btn btn-secondary'}
                                        style={{ height: '40px', padding: '0 1rem', fontSize: '0.7rem' }}
                                    >
                                        <span>{pageSizes[size].label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {targetSize === 'custom' && (
                            <div className="flex gap-4 justify-center mb-6">
                                <div>
                                    <label style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', display: 'block', marginBottom: '0.25rem' }}>Width (pt)</label>
                                    <input type="number" value={customWidth} onChange={(e) => setCustomWidth(parseInt(e.target.value) || 612)} style={{ width: '80px', padding: '0.5rem', background: 'transparent', border: '1px solid rgba(255,255,255,0.2)', color: '#fff', textAlign: 'center' }} />
                                </div>
                                <div>
                                    <label style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', display: 'block', marginBottom: '0.25rem' }}>Height (pt)</label>
                                    <input type="number" value={customHeight} onChange={(e) => setCustomHeight(parseInt(e.target.value) || 792)} style={{ width: '80px', padding: '0.5rem', background: 'transparent', border: '1px solid rgba(255,255,255,0.2)', color: '#fff', textAlign: 'center' }} />
                                </div>
                            </div>
                        )}

                        <p style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', marginBottom: '1.5rem' }}>
                            Pages will be scaled to fit the new size while maintaining aspect ratio.
                        </p>

                        <div className="flex gap-4 justify-center">
                            <button onClick={() => setFile(null)} className="btn btn-secondary">
                                <span>Cancel</span>
                            </button>
                            <button onClick={handleResize} disabled={processing} className="btn">
                                <span>{processing ? "Resizing..." : "Resize PDF"}</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
