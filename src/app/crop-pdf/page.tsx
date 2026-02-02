"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import FileDropper from "@/components/FileDropper";
import { PDFDocument } from 'pdf-lib';

export default function CropPdf() {
    const [file, setFile] = useState<File | null>(null);
    const [margins, setMargins] = useState({ top: 0, bottom: 0, left: 0, right: 0 });
    const [processing, setProcessing] = useState(false);

    const handleFiles = (newFiles: File[]) => {
        if (newFiles.length > 0 && newFiles[0].type === 'application/pdf') {
            setFile(newFiles[0]);
        }
    };

    const handleCrop = async () => {
        if (!file) return;
        setProcessing(true);
        try {
            const arrayBuffer = await file.arrayBuffer();
            const pdf = await PDFDocument.load(arrayBuffer);
            const pages = pdf.getPages();

            pages.forEach(page => {
                const { width, height } = page.getSize();
                page.setCropBox(
                    margins.left,
                    margins.bottom,
                    width - margins.left - margins.right,
                    height - margins.top - margins.bottom
                );
            });

            const pdfBytes = await pdf.save();
            const blob = new Blob([pdfBytes as BlobPart], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `CROPPED-${file.name}`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        } catch (err) {
            console.error(err);
            alert("Error cropping PDF");
        } finally {
            setProcessing(false);
        }
    };

    const marginStyle = {
        padding: '0.75rem',
        background: 'transparent',
        border: '1px solid rgba(255,255,255,0.2)',
        color: '#fff',
        width: '80px',
        textAlign: 'center' as const,
    };

    return (
        <div className="center-wrapper">
            <Link href="/" className="back-link">← Back</Link>

            <div className="hero-text">
                <h1 className="title">Crop PDF</h1>
                <p className="subtitle">Trim margins from pages</p>
            </div>

            <div className="w-full max-w-3xl">
                {!file ? (
                    <FileDropper onFilesSelected={handleFiles} accept="application/pdf" multiple={false} />
                ) : (
                    <div className="content-box">
                        <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.5rem', letterSpacing: '0.1em', marginBottom: '1.5rem' }}>
                            {file.name}
                        </h2>

                        <p style={{ fontSize: '0.7rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', marginBottom: '1rem' }}>
                            Margin trim (points)
                        </p>

                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem' }}>
                            <div>
                                <label style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', display: 'block', marginBottom: '0.25rem' }}>Top</label>
                                <input
                                    type="number"
                                    value={margins.top}
                                    onChange={(e) => setMargins({ ...margins, top: parseInt(e.target.value) || 0 })}
                                    style={marginStyle}
                                />
                            </div>
                            <div style={{ display: 'flex', gap: '2rem' }}>
                                <div>
                                    <label style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', display: 'block', marginBottom: '0.25rem' }}>Left</label>
                                    <input
                                        type="number"
                                        value={margins.left}
                                        onChange={(e) => setMargins({ ...margins, left: parseInt(e.target.value) || 0 })}
                                        style={marginStyle}
                                    />
                                </div>
                                <div style={{ width: '80px', height: '60px', border: '2px dashed rgba(255,255,255,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <span style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.4)' }}>PAGE</span>
                                </div>
                                <div>
                                    <label style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', display: 'block', marginBottom: '0.25rem' }}>Right</label>
                                    <input
                                        type="number"
                                        value={margins.right}
                                        onChange={(e) => setMargins({ ...margins, right: parseInt(e.target.value) || 0 })}
                                        style={marginStyle}
                                    />
                                </div>
                            </div>
                            <div>
                                <label style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', display: 'block', marginBottom: '0.25rem' }}>Bottom</label>
                                <input
                                    type="number"
                                    value={margins.bottom}
                                    onChange={(e) => setMargins({ ...margins, bottom: parseInt(e.target.value) || 0 })}
                                    style={marginStyle}
                                />
                            </div>
                        </div>

                        <div className="flex gap-4 justify-center">
                            <button onClick={() => setFile(null)} className="btn btn-secondary">
                                <span>Cancel</span>
                            </button>
                            <button onClick={handleCrop} disabled={processing} className="btn">
                                <span>{processing ? "Cropping..." : "Crop & Download"}</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
