"use client";

import { useState } from "react";
import Link from "next/link";
import FileDropper from "@/components/FileDropper";
import { PDFDocument } from 'pdf-lib';

export default function RepairPdf() {
    const [file, setFile] = useState<File | null>(null);
    const [processing, setProcessing] = useState(false);
    const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);

    const handleFiles = (newFiles: File[]) => {
        if (newFiles.length > 0 && newFiles[0].type === 'application/pdf') {
            setFile(newFiles[0]);
            setResult(null);
        }
    };

    const handleRepair = async () => {
        if (!file) return;
        setProcessing(true);
        setResult(null);

        try {
            const arrayBuffer = await file.arrayBuffer();

            // Try to load and re-save the PDF (this can fix minor corruption)
            const pdf = await PDFDocument.load(arrayBuffer, {
                ignoreEncryption: true,
                updateMetadata: false,
            });

            // Get document info
            const pageCount = pdf.getPageCount();

            // Create a fresh copy
            const repairedPdf = await PDFDocument.create();
            const pages = await repairedPdf.copyPages(pdf, pdf.getPageIndices());
            pages.forEach(page => repairedPdf.addPage(page));

            // Save with fresh structure
            const pdfBytes = await repairedPdf.save();

            setResult({
                success: true,
                message: `Successfully repaired! ${pageCount} pages recovered.`
            });

            const blob = new Blob([pdfBytes as BlobPart], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `REPAIRED-${file.name}`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        } catch (err) {
            console.error(err);
            setResult({
                success: false,
                message: "Could not repair PDF. The file may be severely corrupted."
            });
        } finally {
            setProcessing(false);
        }
    };

    return (
        <div className="center-wrapper">
            <Link href="/" className="back-link">← Back</Link>

            <div className="hero-text">
                <h1 className="title">Repair PDF</h1>
                <p className="subtitle">Fix corrupted or broken PDF files</p>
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
                            Attempts to recover content from corrupted PDFs by rebuilding the file structure.
                        </p>

                        {result && (
                            <p style={{
                                fontSize: '0.85rem',
                                color: result.success ? '#4ade80' : '#ff6b6b',
                                marginBottom: '1.5rem',
                                fontFamily: "'Bebas Neue', sans-serif",
                                letterSpacing: '0.05em'
                            }}>
                                {result.message}
                            </p>
                        )}

                        <div className="flex gap-4 justify-center">
                            <button onClick={() => { setFile(null); setResult(null); }} className="btn btn-secondary">
                                <span>Cancel</span>
                            </button>
                            <button onClick={handleRepair} disabled={processing} className="btn">
                                <span>{processing ? "Repairing..." : "Repair PDF"}</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
