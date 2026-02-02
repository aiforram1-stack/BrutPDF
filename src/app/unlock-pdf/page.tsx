"use client";

import { useState } from "react";
import Link from "next/link";
import FileDropper from "@/components/FileDropper";
import { PDFDocument } from 'pdf-lib';

export default function UnlockPdf() {
    const [file, setFile] = useState<File | null>(null);
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleFiles = (newFiles: File[]) => {
        if (newFiles.length > 0 && newFiles[0].type === 'application/pdf') {
            setFile(newFiles[0]);
            setError(null);
        }
    };

    const handleUnlock = async () => {
        if (!file) return;
        setProcessing(true);
        setError(null);

        try {
            const arrayBuffer = await file.arrayBuffer();

            // Try to load without password first, then with ignoreEncryption
            const pdf = await PDFDocument.load(arrayBuffer, {
                ignoreEncryption: true
            });

            // Create a new unlocked PDF
            const newPdf = await PDFDocument.create();
            const pages = await newPdf.copyPages(pdf, pdf.getPageIndices());
            pages.forEach(page => newPdf.addPage(page));

            const pdfBytes = await newPdf.save();
            const blob = new Blob([pdfBytes as BlobPart], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `UNLOCKED-${file.name}`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        } catch (err) {
            console.error(err);
            setError("Could not unlock PDF. It may have strong encryption that requires the password.");
        } finally {
            setProcessing(false);
        }
    };

    return (
        <div className="center-wrapper">
            <Link href="/" className="back-link">← Back</Link>

            <div className="hero-text">
                <h1 className="title">Unlock PDF</h1>
                <p className="subtitle">Remove password protection from PDF</p>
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
                            This will attempt to remove restrictions from the PDF.
                            Note: Strong encryption may require the original password.
                        </p>

                        {error && (
                            <p style={{ fontSize: '0.75rem', color: '#ff6b6b', marginBottom: '1rem' }}>
                                {error}
                            </p>
                        )}

                        <div className="flex gap-4 justify-center">
                            <button onClick={() => { setFile(null); setError(null); }} className="btn btn-secondary">
                                <span>Cancel</span>
                            </button>
                            <button onClick={handleUnlock} disabled={processing} className="btn">
                                <span>{processing ? "Unlocking..." : "Unlock PDF"}</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
