"use client";

import { useState } from "react";
import Link from "next/link";
import FileDropper from "@/components/FileDropper";
import { PDFDocument, rgb, StandardFonts, degrees } from 'pdf-lib';

export default function WatermarkPdf() {
    const [file, setFile] = useState<File | null>(null);
    const [text, setText] = useState("CONFIDENTIAL");
    const [opacity, setOpacity] = useState(0.3);
    const [processing, setProcessing] = useState(false);

    const handleFiles = (newFiles: File[]) => {
        if (newFiles.length > 0 && newFiles[0].type === 'application/pdf') {
            setFile(newFiles[0]);
        }
    };

    const handleWatermark = async () => {
        if (!file || !text.trim()) return;
        setProcessing(true);
        try {
            const arrayBuffer = await file.arrayBuffer();
            const pdf = await PDFDocument.load(arrayBuffer);
            const pages = pdf.getPages();
            const font = await pdf.embedFont(StandardFonts.HelveticaBold);

            pages.forEach(page => {
                const { width, height } = page.getSize();
                const fontSize = Math.min(width, height) / 8;

                page.drawText(text.toUpperCase(), {
                    x: width / 2 - (text.length * fontSize * 0.3),
                    y: height / 2,
                    size: fontSize,
                    font: font,
                    color: rgb(0.5, 0.5, 0.5),
                    opacity: opacity,
                    rotate: degrees(-45),
                });
            });

            const pdfBytes = await pdf.save();
            const blob = new Blob([pdfBytes as BlobPart], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `WATERMARKED-${file.name}`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        } catch (err) {
            console.error(err);
            alert("Error adding watermark");
        } finally {
            setProcessing(false);
        }
    };

    return (
        <div className="center-wrapper">
            <Link href="/" className="back-link">← Back</Link>

            <div className="hero-text">
                <h1 className="title">Watermark PDF</h1>
                <p className="subtitle">Add text watermark to your PDF</p>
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
                            marginBottom: '2rem',
                        }}>{file.name}</h2>

                        <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{
                                display: 'block',
                                fontFamily: "'Inter', sans-serif",
                                fontSize: '0.7rem',
                                letterSpacing: '0.2em',
                                textTransform: 'uppercase',
                                color: 'rgba(255,255,255,0.5)',
                                marginBottom: '0.5rem',
                            }}>Watermark Text</label>
                            <input
                                type="text"
                                value={text}
                                onChange={(e) => setText(e.target.value)}
                                placeholder="Enter watermark text"
                                style={{
                                    width: '100%',
                                    padding: '1rem',
                                    background: 'transparent',
                                    border: '1px solid rgba(255,255,255,0.2)',
                                    color: '#fff',
                                    fontFamily: "'Inter', sans-serif",
                                    fontSize: '1rem',
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.1em',
                                    outline: 'none',
                                }}
                            />
                        </div>

                        <div style={{ marginBottom: '2rem' }}>
                            <label style={{
                                display: 'block',
                                fontFamily: "'Inter', sans-serif",
                                fontSize: '0.7rem',
                                letterSpacing: '0.2em',
                                textTransform: 'uppercase',
                                color: 'rgba(255,255,255,0.5)',
                                marginBottom: '0.5rem',
                            }}>Opacity: {Math.round(opacity * 100)}%</label>
                            <input
                                type="range"
                                min="0.1"
                                max="0.8"
                                step="0.1"
                                value={opacity}
                                onChange={(e) => setOpacity(parseFloat(e.target.value))}
                                style={{ width: '100%', accentColor: '#fff' }}
                            />
                        </div>

                        <div className="flex gap-4 justify-center">
                            <button onClick={() => setFile(null)} className="btn btn-secondary">
                                <span>Cancel</span>
                            </button>
                            <button onClick={handleWatermark} disabled={processing || !text.trim()} className="btn">
                                <span>{processing ? "Processing..." : "Add Watermark"}</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
