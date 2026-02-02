"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import FileDropper from "@/components/FileDropper";
import { PDFDocument } from 'pdf-lib';

export default function DeletePages() {
    const [file, setFile] = useState<File | null>(null);
    const [totalPages, setTotalPages] = useState(0);
    const [selectedPages, setSelectedPages] = useState<number[]>([]);
    const [processing, setProcessing] = useState(false);

    const handleFiles = async (newFiles: File[]) => {
        if (newFiles.length > 0 && newFiles[0].type === 'application/pdf') {
            setFile(newFiles[0]);
            const arrayBuffer = await newFiles[0].arrayBuffer();
            const pdf = await PDFDocument.load(arrayBuffer);
            setTotalPages(pdf.getPageCount());
            setSelectedPages([]);
        }
    };

    const togglePage = (pageNum: number) => {
        if (selectedPages.includes(pageNum)) {
            setSelectedPages(selectedPages.filter(p => p !== pageNum));
        } else {
            setSelectedPages([...selectedPages, pageNum]);
        }
    };

    const handleDelete = async () => {
        if (!file || selectedPages.length === 0) return;
        if (selectedPages.length >= totalPages) {
            alert("Cannot delete all pages");
            return;
        }
        setProcessing(true);
        try {
            const arrayBuffer = await file.arrayBuffer();
            const pdf = await PDFDocument.load(arrayBuffer);

            // Sort in descending order to delete from end first
            const sortedPages = [...selectedPages].sort((a, b) => b - a);
            sortedPages.forEach(pageNum => {
                pdf.removePage(pageNum - 1); // 0-indexed
            });

            const pdfBytes = await pdf.save();
            const blob = new Blob([pdfBytes as BlobPart], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `EDITED-${file.name}`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        } catch (err) {
            console.error(err);
            alert("Error deleting pages");
        } finally {
            setProcessing(false);
        }
    };

    return (
        <div className="center-wrapper">
            <Link href="/" className="back-link">← Back</Link>

            <div className="hero-text">
                <h1 className="title">Delete Pages</h1>
                <p className="subtitle">Remove pages from your PDF</p>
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
                            {totalPages} pages total
                        </p>

                        <p style={{ fontSize: '0.7rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', marginBottom: '1rem' }}>
                            Select pages to delete
                        </p>

                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fill, minmax(60px, 1fr))',
                            gap: '0.5rem',
                            marginBottom: '2rem',
                            maxHeight: '200px',
                            overflow: 'auto',
                            padding: '1rem',
                            border: '1px solid rgba(255,255,255,0.1)',
                        }}>
                            {Array.from({ length: totalPages }, (_, i) => i + 1).map(pageNum => (
                                <button
                                    key={pageNum}
                                    onClick={() => togglePage(pageNum)}
                                    style={{
                                        padding: '0.75rem',
                                        background: selectedPages.includes(pageNum) ? '#fff' : 'transparent',
                                        color: selectedPages.includes(pageNum) ? '#000' : '#fff',
                                        border: '1px solid rgba(255,255,255,0.3)',
                                        cursor: 'pointer',
                                        fontFamily: "'Bebas Neue', sans-serif",
                                        fontSize: '1rem',
                                        transition: 'all 0.2s',
                                    }}
                                >
                                    {pageNum}
                                </button>
                            ))}
                        </div>

                        {selectedPages.length > 0 && (
                            <p style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.6)', marginBottom: '1.5rem' }}>
                                Deleting {selectedPages.length} page(s): {selectedPages.sort((a, b) => a - b).join(', ')}
                            </p>
                        )}

                        <div className="flex gap-4 justify-center">
                            <button onClick={() => { setFile(null); setSelectedPages([]); }} className="btn btn-secondary">
                                <span>Cancel</span>
                            </button>
                            <button onClick={handleDelete} disabled={processing || selectedPages.length === 0} className="btn">
                                <span>{processing ? "Processing..." : "Delete & Download"}</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
