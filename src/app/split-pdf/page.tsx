"use client";

import { useState } from "react";
import Link from "next/link";
import FileDropper from "@/components/FileDropper";
import { PDFDocument } from 'pdf-lib';
import JSZip from 'jszip';

export default function SplitPdf() {
    const [file, setFile] = useState<File | null>(null);
    const [totalPages, setTotalPages] = useState(0);
    const [splitRanges, setSplitRanges] = useState("");
    const [processing, setProcessing] = useState(false);

    const handleFiles = async (newFiles: File[]) => {
        if (newFiles.length > 0 && newFiles[0].type === 'application/pdf') {
            setFile(newFiles[0]);
            const arrayBuffer = await newFiles[0].arrayBuffer();
            const pdf = await PDFDocument.load(arrayBuffer);
            setTotalPages(pdf.getPageCount());
        }
    };

    const parseRanges = (input: string): number[][] => {
        const ranges: number[][] = [];
        const parts = input.split(',').map(s => s.trim()).filter(Boolean);

        for (const part of parts) {
            if (part.includes('-')) {
                const [start, end] = part.split('-').map(s => parseInt(s.trim()));
                if (!isNaN(start) && !isNaN(end) && start >= 1 && end <= totalPages && start <= end) {
                    ranges.push(Array.from({ length: end - start + 1 }, (_, i) => start + i));
                }
            } else {
                const page = parseInt(part);
                if (!isNaN(page) && page >= 1 && page <= totalPages) {
                    ranges.push([page]);
                }
            }
        }
        return ranges;
    };

    const handleSplit = async () => {
        if (!file || !splitRanges.trim()) return;

        const ranges = parseRanges(splitRanges);
        if (ranges.length === 0) {
            alert("Invalid page ranges");
            return;
        }

        setProcessing(true);
        try {
            const arrayBuffer = await file.arrayBuffer();
            const sourcePdf = await PDFDocument.load(arrayBuffer);
            const zip = new JSZip();

            for (let i = 0; i < ranges.length; i++) {
                const newPdf = await PDFDocument.create();
                const pageIndices = ranges[i].map(p => p - 1);
                const copiedPages = await newPdf.copyPages(sourcePdf, pageIndices);
                copiedPages.forEach(page => newPdf.addPage(page));

                const pdfBytes = await newPdf.save();
                const rangeLabel = ranges[i].length === 1
                    ? `page-${ranges[i][0]}`
                    : `pages-${ranges[i][0]}-${ranges[i][ranges[i].length - 1]}`;
                zip.file(`${file.name.replace('.pdf', '')}_${rangeLabel}.pdf`, pdfBytes);
            }

            const zipBlob = await zip.generateAsync({ type: 'blob' });
            const url = URL.createObjectURL(zipBlob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `SPLIT-${file.name.replace('.pdf', '')}.zip`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        } catch (err) {
            console.error(err);
            alert("Error splitting PDF");
        } finally {
            setProcessing(false);
        }
    };

    return (
        <div className="center-wrapper">
            <Link href="/" className="back-link">← Back</Link>

            <div className="hero-text">
                <h1 className="title">Split PDF</h1>
                <p className="subtitle">Split into multiple files</p>
            </div>

            <div className="w-full max-w-3xl">
                {!file ? (
                    <FileDropper onFilesSelected={handleFiles} accept="application/pdf" multiple={false} />
                ) : (
                    <div className="content-box">
                        <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.5rem', letterSpacing: '0.1em', marginBottom: '0.5rem' }}>
                            {file.name}
                        </h2>
                        <p style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', marginBottom: '1.5rem' }}>
                            {totalPages} pages total
                        </p>

                        <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{ display: 'block', fontSize: '0.7rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', marginBottom: '0.5rem' }}>
                                Page Ranges (e.g., "1-3, 4-6, 7")
                            </label>
                            <input
                                type="text"
                                value={splitRanges}
                                onChange={(e) => setSplitRanges(e.target.value)}
                                placeholder="1-3, 4-6, 7-10"
                                style={{
                                    width: '100%',
                                    padding: '1rem',
                                    background: 'transparent',
                                    border: '1px solid rgba(255,255,255,0.2)',
                                    color: '#fff',
                                    fontFamily: "'Inter', sans-serif",
                                    fontSize: '1rem',
                                }}
                            />
                        </div>

                        <p style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', marginBottom: '1.5rem' }}>
                            Each range creates a separate PDF. All files will be zipped.
                        </p>

                        <div className="flex gap-4 justify-center">
                            <button onClick={() => setFile(null)} className="btn btn-secondary">
                                <span>Cancel</span>
                            </button>
                            <button onClick={handleSplit} disabled={processing || !splitRanges.trim()} className="btn">
                                <span>{processing ? "Splitting..." : "Split & Download"}</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
