"use client";

import { useState } from "react";
import Link from "next/link";
import FileDropper from "@/components/FileDropper";
import { PDFDocument } from 'pdf-lib';

export default function DuplicatePages() {
    const [file, setFile] = useState<File | null>(null);
    const [totalPages, setTotalPages] = useState(0);
    const [pageNum, setPageNum] = useState('1');
    const [copies, setCopies] = useState('2');
    const [processing, setProcessing] = useState(false);

    const handleFiles = async (newFiles: File[]) => {
        if (newFiles.length > 0 && newFiles[0].type === 'application/pdf') {
            setFile(newFiles[0]);
            const arrayBuffer = await newFiles[0].arrayBuffer();
            const pdf = await PDFDocument.load(arrayBuffer);
            setTotalPages(pdf.getPageCount());
        }
    };

    const handleDuplicate = async () => {
        if (!file) return;
        const page = parseInt(pageNum);
        const numCopies = parseInt(copies);
        if (isNaN(page) || page < 1 || page > totalPages || isNaN(numCopies) || numCopies < 1) {
            alert("Invalid page number or copies");
            return;
        }

        setProcessing(true);

        try {
            const arrayBuffer = await file.arrayBuffer();
            const pdf = await PDFDocument.load(arrayBuffer);

            // Copy the specified page multiple times
            const [copiedPage] = await pdf.copyPages(pdf, [page - 1]);

            // Insert copies after the original page
            for (let i = 0; i < numCopies; i++) {
                const [newPage] = await pdf.copyPages(pdf, [page - 1]);
                pdf.insertPage(page + i, newPage);
            }

            const pdfBytes = await pdf.save();
            const blob = new Blob([pdfBytes as BlobPart], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `DUPLICATED-${file.name}`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        } catch (err) {
            console.error(err);
            alert("Error duplicating pages");
        } finally {
            setProcessing(false);
        }
    };

    return (
        <div className="center-wrapper">
            <Link href="/" className="back-link">← Back</Link>

            <div className="hero-text">
                <h1 className="title">Duplicate Pages</h1>
                <p className="subtitle">Copy pages multiple times</p>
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

                        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginBottom: '1.5rem' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.7rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', marginBottom: '0.25rem' }}>
                                    Page to Duplicate
                                </label>
                                <input
                                    type="number"
                                    value={pageNum}
                                    onChange={(e) => setPageNum(e.target.value)}
                                    min="1"
                                    max={totalPages}
                                    style={{
                                        width: '100px',
                                        padding: '0.75rem',
                                        background: 'transparent',
                                        border: '1px solid rgba(255,255,255,0.2)',
                                        color: '#fff',
                                        textAlign: 'center',
                                    }}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.7rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', marginBottom: '0.25rem' }}>
                                    Number of Copies
                                </label>
                                <input
                                    type="number"
                                    value={copies}
                                    onChange={(e) => setCopies(e.target.value)}
                                    min="1"
                                    max="100"
                                    style={{
                                        width: '100px',
                                        padding: '0.75rem',
                                        background: 'transparent',
                                        border: '1px solid rgba(255,255,255,0.2)',
                                        color: '#fff',
                                        textAlign: 'center',
                                    }}
                                />
                            </div>
                        </div>

                        <div className="flex gap-4 justify-center">
                            <button onClick={() => setFile(null)} className="btn btn-secondary">
                                <span>Cancel</span>
                            </button>
                            <button onClick={handleDuplicate} disabled={processing} className="btn">
                                <span>{processing ? "Duplicating..." : "Duplicate"}</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
