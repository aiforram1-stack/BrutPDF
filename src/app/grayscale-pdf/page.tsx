"use client";

import { useState } from "react";
import Link from "next/link";
import FileDropper from "@/components/FileDropper";
import { PDFDocument } from 'pdf-lib';

export default function GrayscalePdf() {
    const [file, setFile] = useState<File | null>(null);
    const [processing, setProcessing] = useState(false);
    const [progress, setProgress] = useState(0);

    const handleFiles = (newFiles: File[]) => {
        if (newFiles.length > 0 && newFiles[0].type === 'application/pdf') {
            setFile(newFiles[0]);
        }
    };

    const handleGrayscale = async () => {
        if (!file) return;
        setProcessing(true);
        setProgress(0);

        try {
            const pdfjsLib = await import('pdfjs-dist');
            if (typeof window !== 'undefined' && 'Worker' in window) {
                pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
            }

            const arrayBuffer = await file.arrayBuffer();
            const pdfDoc = await pdfjsLib.getDocument(arrayBuffer).promise;
            const newPdf = await PDFDocument.create();

            for (let i = 1; i <= pdfDoc.numPages; i++) {
                const page = await pdfDoc.getPage(i);
                const viewport = page.getViewport({ scale: 2 });

                const canvas = document.createElement('canvas');
                canvas.width = viewport.width;
                canvas.height = viewport.height;
                const context = canvas.getContext('2d');

                if (context) {
                    await (page as any).render({ canvasContext: context, viewport }).promise;

                    // Convert to grayscale
                    const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
                    const data = imageData.data;
                    for (let j = 0; j < data.length; j += 4) {
                        const gray = data[j] * 0.299 + data[j + 1] * 0.587 + data[j + 2] * 0.114;
                        data[j] = data[j + 1] = data[j + 2] = gray;
                    }
                    context.putImageData(imageData, 0, 0);

                    // Add to new PDF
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

                setProgress(Math.round((i / pdfDoc.numPages) * 100));
            }

            const pdfBytes = await newPdf.save();
            const blob = new Blob([pdfBytes as BlobPart], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `GRAYSCALE-${file.name}`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        } catch (err) {
            console.error(err);
            alert("Error converting to grayscale");
        } finally {
            setProcessing(false);
        }
    };

    return (
        <div className="center-wrapper">
            <Link href="/" className="back-link">← Back</Link>

            <div className="hero-text">
                <h1 className="title">Grayscale</h1>
                <p className="subtitle">Convert PDF to black & white</p>
            </div>

            <div className="w-full max-w-3xl">
                {!file ? (
                    <FileDropper onFilesSelected={handleFiles} accept="application/pdf" multiple={false} />
                ) : (
                    <div className="content-box">
                        <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.5rem', letterSpacing: '0.1em', marginBottom: '1.5rem' }}>
                            {file.name}
                        </h2>

                        {processing && (
                            <div className="progress-bar" style={{ marginBottom: '1.5rem' }}>
                                <div className="progress-bar-fill" style={{ width: `${progress}%` }}></div>
                            </div>
                        )}

                        <p style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', marginBottom: '1.5rem' }}>
                            {processing ? `Converting... ${progress}%` : 'This will rasterize pages as grayscale images.'}
                        </p>

                        <div className="flex gap-4 justify-center">
                            <button onClick={() => setFile(null)} className="btn btn-secondary" disabled={processing}>
                                <span>Cancel</span>
                            </button>
                            <button onClick={handleGrayscale} disabled={processing} className="btn">
                                <span>{processing ? "Processing..." : "Convert"}</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
