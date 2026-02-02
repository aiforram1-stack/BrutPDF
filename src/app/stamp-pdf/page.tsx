"use client";

import { useState } from "react";
import Link from "next/link";
import FileDropper from "@/components/FileDropper";
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';

export default function StampPdf() {
    const [file, setFile] = useState<File | null>(null);
    const [stampType, setStampType] = useState<'date' | 'confidential' | 'draft' | 'approved' | 'custom'>('date');
    const [customText, setCustomText] = useState('');
    const [position, setPosition] = useState<'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'>('bottom-right');
    const [processing, setProcessing] = useState(false);

    const handleFiles = (newFiles: File[]) => {
        if (newFiles.length > 0 && newFiles[0].type === 'application/pdf') {
            setFile(newFiles[0]);
        }
    };

    const getStampText = () => {
        switch (stampType) {
            case 'date':
                return new Date().toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                });
            case 'confidential':
                return 'CONFIDENTIAL';
            case 'draft':
                return 'DRAFT';
            case 'approved':
                return 'APPROVED';
            case 'custom':
                return customText || 'STAMP';
        }
    };

    const handleStamp = async () => {
        if (!file) return;
        setProcessing(true);

        try {
            const arrayBuffer = await file.arrayBuffer();
            const pdf = await PDFDocument.load(arrayBuffer);
            const font = await pdf.embedFont(StandardFonts.HelveticaBold);
            const pages = pdf.getPages();

            const text = getStampText();
            const fontSize = 10;
            const textWidth = font.widthOfTextAtSize(text, fontSize);
            const padding = 20;

            pages.forEach(page => {
                const { width, height } = page.getSize();

                let x: number, y: number;
                switch (position) {
                    case 'top-left':
                        x = padding; y = height - padding - fontSize;
                        break;
                    case 'top-right':
                        x = width - textWidth - padding; y = height - padding - fontSize;
                        break;
                    case 'bottom-left':
                        x = padding; y = padding;
                        break;
                    case 'bottom-right':
                    default:
                        x = width - textWidth - padding; y = padding;
                        break;
                }

                // Draw background rectangle
                page.drawRectangle({
                    x: x - 5,
                    y: y - 3,
                    width: textWidth + 10,
                    height: fontSize + 6,
                    color: rgb(0.95, 0.95, 0.95),
                    borderColor: rgb(0.5, 0.5, 0.5),
                    borderWidth: 0.5,
                });

                page.drawText(text, {
                    x,
                    y,
                    size: fontSize,
                    font,
                    color: rgb(0.3, 0.3, 0.3),
                });
            });

            const pdfBytes = await pdf.save();
            const blob = new Blob([pdfBytes as BlobPart], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `STAMPED-${file.name}`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        } catch (err) {
            console.error(err);
            alert("Error stamping PDF");
        } finally {
            setProcessing(false);
        }
    };

    const stamps = [
        { value: 'date', label: 'Date/Time' },
        { value: 'confidential', label: 'Confidential' },
        { value: 'draft', label: 'Draft' },
        { value: 'approved', label: 'Approved' },
        { value: 'custom', label: 'Custom' },
    ];

    const positions = [
        { value: 'top-left', label: 'Top Left' },
        { value: 'top-right', label: 'Top Right' },
        { value: 'bottom-left', label: 'Bottom Left' },
        { value: 'bottom-right', label: 'Bottom Right' },
    ];

    return (
        <div className="center-wrapper">
            <Link href="/" className="back-link">← Back</Link>

            <div className="hero-text">
                <h1 className="title">Stamp PDF</h1>
                <p className="subtitle">Add date, status, or custom stamps</p>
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

                        {/* Stamp Type */}
                        <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{ display: 'block', fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', marginBottom: '0.5rem' }}>
                                Stamp Type
                            </label>
                            <div className="flex gap-2 justify-center flex-wrap">
                                {stamps.map(s => (
                                    <button
                                        key={s.value}
                                        onClick={() => setStampType(s.value as any)}
                                        className={stampType === s.value ? 'btn' : 'btn btn-secondary'}
                                        style={{ height: '36px', padding: '0 1rem', fontSize: '0.7rem' }}
                                    >
                                        <span>{s.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Custom text input */}
                        {stampType === 'custom' && (
                            <div style={{ marginBottom: '1.5rem' }}>
                                <input
                                    type="text"
                                    value={customText}
                                    onChange={(e) => setCustomText(e.target.value)}
                                    placeholder="Enter custom stamp text"
                                    style={{
                                        width: '100%',
                                        maxWidth: '300px',
                                        padding: '0.75rem',
                                        background: 'transparent',
                                        border: '1px solid rgba(255,255,255,0.2)',
                                        color: '#fff',
                                        fontFamily: "'Inter', sans-serif",
                                        textAlign: 'center',
                                    }}
                                />
                            </div>
                        )}

                        {/* Position */}
                        <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{ display: 'block', fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', marginBottom: '0.5rem' }}>
                                Position
                            </label>
                            <div className="flex gap-2 justify-center flex-wrap">
                                {positions.map(p => (
                                    <button
                                        key={p.value}
                                        onClick={() => setPosition(p.value as any)}
                                        className={position === p.value ? 'btn' : 'btn btn-secondary'}
                                        style={{ height: '36px', padding: '0 1rem', fontSize: '0.7rem' }}
                                    >
                                        <span>{p.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="flex gap-4 justify-center">
                            <button onClick={() => setFile(null)} className="btn btn-secondary">
                                <span>Cancel</span>
                            </button>
                            <button onClick={handleStamp} disabled={processing} className="btn">
                                <span>{processing ? "Stamping..." : "Apply Stamp"}</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
