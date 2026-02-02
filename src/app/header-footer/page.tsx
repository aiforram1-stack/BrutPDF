"use client";

import { useState } from "react";
import Link from "next/link";
import FileDropper from "@/components/FileDropper";
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';

export default function HeaderFooter() {
    const [file, setFile] = useState<File | null>(null);
    const [headerText, setHeaderText] = useState('');
    const [footerText, setFooterText] = useState('');
    const [processing, setProcessing] = useState(false);

    const handleFiles = (newFiles: File[]) => {
        if (newFiles.length > 0 && newFiles[0].type === 'application/pdf') {
            setFile(newFiles[0]);
        }
    };

    const handleApply = async () => {
        if (!file || (!headerText && !footerText)) return;
        setProcessing(true);

        try {
            const arrayBuffer = await file.arrayBuffer();
            const pdf = await PDFDocument.load(arrayBuffer);
            const font = await pdf.embedFont(StandardFonts.Helvetica);
            const pages = pdf.getPages();
            const fontSize = 10;

            pages.forEach((page, index) => {
                const { width, height } = page.getSize();

                if (headerText) {
                    const text = headerText.replace('{page}', String(index + 1)).replace('{total}', String(pages.length));
                    const textWidth = font.widthOfTextAtSize(text, fontSize);
                    page.drawText(text, {
                        x: (width - textWidth) / 2,
                        y: height - 30,
                        size: fontSize,
                        font,
                        color: rgb(0.3, 0.3, 0.3),
                    });
                }

                if (footerText) {
                    const text = footerText.replace('{page}', String(index + 1)).replace('{total}', String(pages.length));
                    const textWidth = font.widthOfTextAtSize(text, fontSize);
                    page.drawText(text, {
                        x: (width - textWidth) / 2,
                        y: 20,
                        size: fontSize,
                        font,
                        color: rgb(0.3, 0.3, 0.3),
                    });
                }
            });

            const pdfBytes = await pdf.save();
            const blob = new Blob([pdfBytes as BlobPart], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `HEADER-FOOTER-${file.name}`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        } catch (err) {
            console.error(err);
            alert("Error adding header/footer");
        } finally {
            setProcessing(false);
        }
    };

    const inputStyle = {
        width: '100%',
        padding: '0.75rem',
        background: 'transparent',
        border: '1px solid rgba(255,255,255,0.2)',
        color: '#fff',
        fontFamily: "'Inter', sans-serif",
        marginBottom: '0.5rem',
    };

    return (
        <div className="center-wrapper">
            <Link href="/" className="back-link">← Back</Link>

            <div className="hero-text">
                <h1 className="title">Header / Footer</h1>
                <p className="subtitle">Add custom text to all pages</p>
            </div>

            <div className="w-full max-w-3xl">
                {!file ? (
                    <FileDropper onFilesSelected={handleFiles} accept="application/pdf" multiple={false} />
                ) : (
                    <div className="content-box" style={{ textAlign: 'left' }}>
                        <h2 style={{
                            fontFamily: "'Bebas Neue', sans-serif",
                            fontSize: '1.5rem',
                            letterSpacing: '0.1em',
                            marginBottom: '1.5rem',
                            textAlign: 'center',
                        }}>{file.name}</h2>

                        <div style={{ marginBottom: '1rem' }}>
                            <label style={{ display: 'block', fontSize: '0.7rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', marginBottom: '0.25rem' }}>
                                Header Text
                            </label>
                            <input
                                type="text"
                                value={headerText}
                                onChange={(e) => setHeaderText(e.target.value)}
                                placeholder="e.g., Confidential Document"
                                style={inputStyle}
                            />
                        </div>

                        <div style={{ marginBottom: '1rem' }}>
                            <label style={{ display: 'block', fontSize: '0.7rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', marginBottom: '0.25rem' }}>
                                Footer Text
                            </label>
                            <input
                                type="text"
                                value={footerText}
                                onChange={(e) => setFooterText(e.target.value)}
                                placeholder="e.g., Page {page} of {total}"
                                style={inputStyle}
                            />
                        </div>

                        <p style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', marginBottom: '1.5rem', textAlign: 'center' }}>
                            Use {'{page}'} for page number, {'{total}'} for total pages
                        </p>

                        <div className="flex gap-4 justify-center">
                            <button onClick={() => setFile(null)} className="btn btn-secondary">
                                <span>Cancel</span>
                            </button>
                            <button onClick={handleApply} disabled={processing || (!headerText && !footerText)} className="btn">
                                <span>{processing ? "Applying..." : "Apply"}</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
