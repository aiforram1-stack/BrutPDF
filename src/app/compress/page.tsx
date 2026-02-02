"use client";

import { useState } from "react";
import Link from "next/link";
import FileDropper from "@/components/FileDropper";
import { PDFDocument } from 'pdf-lib';

export default function CompressPdf() {
    const [file, setFile] = useState<File | null>(null);
    const [originalSize, setOriginalSize] = useState(0);
    const [quality, setQuality] = useState<'low' | 'medium' | 'high'>('medium');
    const [processing, setProcessing] = useState(false);
    const [progress, setProgress] = useState(0);
    const [resultSize, setResultSize] = useState<number | null>(null);

    const qualitySettings = {
        low: { scale: 0.75, jpegQuality: 0.4, label: 'Low (Smallest)' },
        medium: { scale: 1.0, jpegQuality: 0.6, label: 'Medium (Balanced)' },
        high: { scale: 1.5, jpegQuality: 0.8, label: 'High (Better Quality)' },
    };

    const handleFiles = (newFiles: File[]) => {
        if (newFiles.length > 0 && newFiles[0].type === 'application/pdf') {
            setFile(newFiles[0]);
            setOriginalSize(newFiles[0].size);
            setResultSize(null);
        }
    };

    const formatSize = (bytes: number) => {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    };

    const handleCompress = async () => {
        if (!file) return;
        setProcessing(true);
        setProgress(0);
        setResultSize(null);

        try {
            const pdfjsLib = await import('pdfjs-dist');
            if (typeof window !== 'undefined' && 'Worker' in window) {
                pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
            }

            const { scale, jpegQuality } = qualitySettings[quality];

            const arrayBuffer = await file.arrayBuffer();
            const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
            const totalPages = pdf.numPages;

            const newPdf = await PDFDocument.create();

            for (let i = 1; i <= totalPages; i++) {
                const page = await pdf.getPage(i);
                const viewport = page.getViewport({ scale });

                const canvas = document.createElement('canvas');
                canvas.width = viewport.width;
                canvas.height = viewport.height;
                const context = canvas.getContext('2d');

                if (context) {
                    await (page as any).render({
                        canvasContext: context,
                        viewport: viewport,
                    }).promise;

                    const blob = await new Promise<Blob | null>(resolve =>
                        canvas.toBlob(resolve, 'image/jpeg', jpegQuality)
                    );

                    if (blob) {
                        const buffer = await blob.arrayBuffer();
                        const image = await newPdf.embedJpg(buffer);
                        const newPage = newPdf.addPage([image.width, image.height]);
                        newPage.drawImage(image, {
                            x: 0,
                            y: 0,
                            width: image.width,
                            height: image.height,
                        });
                    }
                }

                setProgress(Math.round((i / totalPages) * 100));
            }

            const pdfBytes = await newPdf.save();
            setResultSize(pdfBytes.length);

            const blob = new Blob([pdfBytes as BlobPart], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `COMPRESSED-${file.name}`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);

        } catch (err) {
            console.error(err);
            alert("Error compressing PDF");
        } finally {
            setProcessing(false);
        }
    };

    return (
        <div className="center-wrapper">
            <Link href="/" className="back-link">← Back</Link>

            <div className="hero-text">
                <h1 className="title">Compress PDF</h1>
                <p className="subtitle">Reduce file size via rasterization</p>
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

                        <p style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', marginBottom: '1.5rem' }}>
                            Original: {formatSize(originalSize)}
                            {resultSize && (
                                <> → Compressed: {formatSize(resultSize)} ({Math.round((1 - resultSize / originalSize) * 100)}% smaller)</>
                            )}
                        </p>

                        {/* Quality selector */}
                        <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{ display: 'block', fontSize: '0.7rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', marginBottom: '0.75rem' }}>
                                Compression Level
                            </label>
                            <div className="flex gap-3 justify-center">
                                {(['low', 'medium', 'high'] as const).map((q) => (
                                    <button
                                        key={q}
                                        onClick={() => setQuality(q)}
                                        className={quality === q ? 'btn' : 'btn btn-secondary'}
                                        style={{ height: '40px', padding: '0 1rem', fontSize: '0.75rem' }}
                                    >
                                        <span>{qualitySettings[q].label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <p className="warning-text" style={{ marginBottom: '1rem' }}>
                            ⚠ Text will become unselectable (pages become images)
                        </p>

                        {processing && (
                            <div className="progress-bar" style={{ marginBottom: '1rem' }}>
                                <div className="progress-bar-fill" style={{ width: `${progress}%` }}></div>
                            </div>
                        )}

                        <p style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', marginBottom: '1.5rem' }}>
                            {processing ? `Compressing... ${progress}%` : 'Lower quality = smaller file size'}
                        </p>

                        <div className="flex gap-4 justify-center">
                            <button onClick={() => { setFile(null); setResultSize(null); }} className="btn btn-secondary" disabled={processing}>
                                <span>Cancel</span>
                            </button>
                            <button onClick={handleCompress} disabled={processing} className="btn">
                                <span>{processing ? "Compressing..." : "Compress"}</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
