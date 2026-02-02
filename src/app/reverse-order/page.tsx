"use client";

import { useState } from "react";
import Link from "next/link";
import FileDropper from "@/components/FileDropper";
import { PDFDocument } from 'pdf-lib';

export default function ReverseOrder() {
    const [file, setFile] = useState<File | null>(null);
    const [totalPages, setTotalPages] = useState(0);
    const [processing, setProcessing] = useState(false);

    const handleFiles = async (newFiles: File[]) => {
        if (newFiles.length > 0 && newFiles[0].type === 'application/pdf') {
            setFile(newFiles[0]);
            const arrayBuffer = await newFiles[0].arrayBuffer();
            const pdf = await PDFDocument.load(arrayBuffer);
            setTotalPages(pdf.getPageCount());
        }
    };

    const handleReverse = async () => {
        if (!file) return;
        setProcessing(true);

        try {
            const arrayBuffer = await file.arrayBuffer();
            const pdf = await PDFDocument.load(arrayBuffer);
            const newPdf = await PDFDocument.create();

            // Copy pages in reverse order
            const indices = Array.from({ length: pdf.getPageCount() }, (_, i) => pdf.getPageCount() - 1 - i);
            const pages = await newPdf.copyPages(pdf, indices);
            pages.forEach(page => newPdf.addPage(page));

            const pdfBytes = await newPdf.save();
            const blob = new Blob([pdfBytes as BlobPart], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `REVERSED-${file.name}`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        } catch (err) {
            console.error(err);
            alert("Error reversing pages");
        } finally {
            setProcessing(false);
        }
    };

    return (
        <div className="center-wrapper">
            <Link href="/" className="back-link">← Back</Link>

            <div className="hero-text">
                <h1 className="title">Reverse Order</h1>
                <p className="subtitle">Flip the page order</p>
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
                            {totalPages} pages will be reversed (last page becomes first)
                        </p>

                        <div className="flex gap-4 justify-center">
                            <button onClick={() => setFile(null)} className="btn btn-secondary">
                                <span>Cancel</span>
                            </button>
                            <button onClick={handleReverse} disabled={processing} className="btn">
                                <span>{processing ? "Reversing..." : "Reverse Pages"}</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
