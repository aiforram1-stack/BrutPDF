"use client";

import { useState } from "react";
import Link from "next/link";
import FileDropper from "@/components/FileDropper";
import { PDFDocument, PageSizes } from 'pdf-lib';

export default function AddBlankPages() {
    const [file, setFile] = useState<File | null>(null);
    const [totalPages, setTotalPages] = useState(0);
    const [position, setPosition] = useState<'start' | 'end' | 'after'>('end');
    const [afterPage, setAfterPage] = useState('1');
    const [numPages, setNumPages] = useState('1');
    const [processing, setProcessing] = useState(false);

    const handleFiles = async (newFiles: File[]) => {
        if (newFiles.length > 0 && newFiles[0].type === 'application/pdf') {
            setFile(newFiles[0]);
            const arrayBuffer = await newFiles[0].arrayBuffer();
            const pdf = await PDFDocument.load(arrayBuffer);
            setTotalPages(pdf.getPageCount());
        }
    };

    const handleAddBlank = async () => {
        if (!file) return;
        setProcessing(true);

        try {
            const arrayBuffer = await file.arrayBuffer();
            const pdf = await PDFDocument.load(arrayBuffer);
            const count = parseInt(numPages) || 1;
            const insertAfter = parseInt(afterPage) || 1;

            // Get first page size for blank pages
            const firstPage = pdf.getPage(0);
            const { width, height } = firstPage.getSize();

            for (let i = 0; i < count; i++) {
                if (position === 'start') {
                    pdf.insertPage(i, [width, height]);
                } else if (position === 'end') {
                    pdf.addPage([width, height]);
                } else if (position === 'after') {
                    pdf.insertPage(insertAfter + i, [width, height]);
                }
            }

            const pdfBytes = await pdf.save();
            const blob = new Blob([pdfBytes as BlobPart], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `BLANK-ADDED-${file.name}`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        } catch (err) {
            console.error(err);
            alert("Error adding blank pages");
        } finally {
            setProcessing(false);
        }
    };

    return (
        <div className="center-wrapper">
            <Link href="/" className="back-link">← Back</Link>

            <div className="hero-text">
                <h1 className="title">Add Blank Pages</h1>
                <p className="subtitle">Insert empty pages</p>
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
                            {totalPages} pages
                        </p>

                        <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{ display: 'block', fontSize: '0.7rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', marginBottom: '0.5rem' }}>
                                Number of Blank Pages
                            </label>
                            <input
                                type="number"
                                value={numPages}
                                onChange={(e) => setNumPages(e.target.value)}
                                min="1"
                                max="50"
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

                        <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{ display: 'block', fontSize: '0.7rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', marginBottom: '0.5rem' }}>
                                Position
                            </label>
                            <div className="flex gap-2 justify-center flex-wrap">
                                <button
                                    onClick={() => setPosition('start')}
                                    className={position === 'start' ? 'btn' : 'btn btn-secondary'}
                                    style={{ height: '36px', padding: '0 1rem', fontSize: '0.7rem' }}
                                >
                                    <span>At Start</span>
                                </button>
                                <button
                                    onClick={() => setPosition('end')}
                                    className={position === 'end' ? 'btn' : 'btn btn-secondary'}
                                    style={{ height: '36px', padding: '0 1rem', fontSize: '0.7rem' }}
                                >
                                    <span>At End</span>
                                </button>
                                <button
                                    onClick={() => setPosition('after')}
                                    className={position === 'after' ? 'btn' : 'btn btn-secondary'}
                                    style={{ height: '36px', padding: '0 1rem', fontSize: '0.7rem' }}
                                >
                                    <span>After Page</span>
                                </button>
                            </div>
                        </div>

                        {position === 'after' && (
                            <div style={{ marginBottom: '1.5rem' }}>
                                <input
                                    type="number"
                                    value={afterPage}
                                    onChange={(e) => setAfterPage(e.target.value)}
                                    min="1"
                                    max={totalPages}
                                    placeholder="Page number"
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
                        )}

                        <div className="flex gap-4 justify-center">
                            <button onClick={() => setFile(null)} className="btn btn-secondary">
                                <span>Cancel</span>
                            </button>
                            <button onClick={handleAddBlank} disabled={processing} className="btn">
                                <span>{processing ? "Adding..." : "Add Blank Pages"}</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
