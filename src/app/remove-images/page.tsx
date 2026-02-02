"use client";

import { useState } from "react";
import Link from "next/link";
import FileDropper from "@/components/FileDropper";
import { PDFDocument } from 'pdf-lib';

export default function RemoveImages() {
    const [file, setFile] = useState<File | null>(null);
    const [processing, setProcessing] = useState(false);

    const handleFiles = (newFiles: File[]) => {
        if (newFiles.length > 0 && newFiles[0].type === 'application/pdf') {
            setFile(newFiles[0]);
        }
    };

    const handleRemove = async () => {
        if (!file) return;
        setProcessing(true);

        try {
            // Extract text only and create a new text-based PDF
            const pdfjsLib = await import('pdfjs-dist');
            if (typeof window !== 'undefined' && 'Worker' in window) {
                pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
            }

            const arrayBuffer = await file.arrayBuffer();
            const pdfDoc = await pdfjsLib.getDocument(arrayBuffer).promise;
            const newPdf = await PDFDocument.create();
            const font = await newPdf.embedFont('Helvetica' as any);

            for (let i = 1; i <= pdfDoc.numPages; i++) {
                const page = await pdfDoc.getPage(i);
                const viewport = page.getViewport({ scale: 1 });
                const textContent = await page.getTextContent();

                const pdfPage = newPdf.addPage([viewport.width, viewport.height]);

                // Draw text at original positions
                for (const item of textContent.items) {
                    const textItem = item as any;
                    if (textItem.str && textItem.str.trim()) {
                        try {
                            pdfPage.drawText(textItem.str, {
                                x: textItem.transform[4],
                                y: viewport.height - textItem.transform[5],
                                size: Math.abs(textItem.transform[0]) || 12,
                                font,
                            });
                        } catch {
                            // Skip problematic text
                        }
                    }
                }
            }

            const pdfBytes = await newPdf.save();
            const blob = new Blob([pdfBytes as BlobPart], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `TEXT-ONLY-${file.name}`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        } catch (err) {
            console.error(err);
            alert("Error removing images");
        } finally {
            setProcessing(false);
        }
    };

    return (
        <div className="center-wrapper">
            <Link href="/" className="back-link">← Back</Link>

            <div className="hero-text">
                <h1 className="title">Remove Images</h1>
                <p className="subtitle">Extract text only, strip images</p>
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

                        <p style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', marginBottom: '1.5rem' }}>
                            Creates a new PDF with text only, all images removed.
                            Useful for reducing file size or extracting text layout.
                        </p>

                        <div className="flex gap-4 justify-center">
                            <button onClick={() => setFile(null)} className="btn btn-secondary">
                                <span>Cancel</span>
                            </button>
                            <button onClick={handleRemove} disabled={processing} className="btn">
                                <span>{processing ? "Processing..." : "Remove Images"}</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
