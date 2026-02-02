"use client";

import { useState } from "react";
import Link from "next/link";
import FileDropper from "@/components/FileDropper";
import { PDFDocument } from 'pdf-lib';

export default function ScalePages() {
    const [file, setFile] = useState<File | null>(null);
    const [scale, setScale] = useState(100);
    const [processing, setProcessing] = useState(false);

    const handleFiles = (newFiles: File[]) => {
        if (newFiles.length > 0 && newFiles[0].type === 'application/pdf') {
            setFile(newFiles[0]);
        }
    };

    const handleScale = async () => {
        if (!file) return;
        setProcessing(true);

        try {
            const pdfjsLib = await import('pdfjs-dist');
            if (typeof window !== 'undefined' && 'Worker' in window) {
                pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
            }

            const arrayBuffer = await file.arrayBuffer();
            const pdfDoc = await pdfjsLib.getDocument(arrayBuffer).promise;
            const newPdf = await PDFDocument.create();
            const scaleFactor = scale / 100;

            for (let i = 1; i <= pdfDoc.numPages; i++) {
                const page = await pdfDoc.getPage(i);
                const viewport = page.getViewport({ scale: scaleFactor * 2 });

                const canvas = document.createElement('canvas');
                canvas.width = viewport.width;
                canvas.height = viewport.height;
                const context = canvas.getContext('2d');

                if (context) {
                    await (page as any).render({ canvasContext: context, viewport }).promise;

                    const imgData = canvas.toDataURL('image/png');
                    const img = await newPdf.embedPng(imgData);
                    const pdfPage = newPdf.addPage([viewport.width / 2, viewport.height / 2]);
                    pdfPage.drawImage(img, {
                        x: 0,
                        y: 0,
                        width: viewport.width / 2,
                        height: viewport.height / 2,
                    });
                }
            }

            const pdfBytes = await newPdf.save();
            const blob = new Blob([pdfBytes as BlobPart], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `SCALED-${scale}%-${file.name}`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        } catch (err) {
            console.error(err);
            alert("Error scaling PDF");
        } finally {
            setProcessing(false);
        }
    };

    const presets = [50, 75, 100, 125, 150, 200];

    return (
        <div className="center-wrapper">
            <Link href="/" className="back-link">← Back</Link>

            <div className="hero-text">
                <h1 className="title">Scale Pages</h1>
                <p className="subtitle">Resize page content</p>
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
                            marginBottom: '1.5rem',
                        }}>{file.name}</h2>

                        <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{ display: 'block', fontSize: '0.7rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', marginBottom: '0.5rem' }}>
                                Scale: {scale}%
                            </label>
                            <input
                                type="range"
                                value={scale}
                                onChange={(e) => setScale(parseInt(e.target.value))}
                                min="25"
                                max="200"
                                step="5"
                                style={{ width: '100%', maxWidth: '300px' }}
                            />
                        </div>

                        <div className="flex gap-2 justify-center flex-wrap mb-6">
                            {presets.map(p => (
                                <button
                                    key={p}
                                    onClick={() => setScale(p)}
                                    className={scale === p ? 'btn' : 'btn btn-secondary'}
                                    style={{ height: '36px', padding: '0 1rem', fontSize: '0.7rem' }}
                                >
                                    <span>{p}%</span>
                                </button>
                            ))}
                        </div>

                        <div className="flex gap-4 justify-center">
                            <button onClick={() => setFile(null)} className="btn btn-secondary">
                                <span>Cancel</span>
                            </button>
                            <button onClick={handleScale} disabled={processing} className="btn">
                                <span>{processing ? "Scaling..." : "Scale PDF"}</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
