"use client";

import { useState } from "react";
import Link from "next/link";
import FileDropper from "@/components/FileDropper";
import { PDFDocument, degrees } from 'pdf-lib';

export default function RotatePdf() {
    const [file, setFile] = useState<File | null>(null);
    const [rotation, setRotation] = useState(90);
    const [processing, setProcessing] = useState(false);

    const handleFiles = (newFiles: File[]) => {
        if (newFiles.length > 0 && newFiles[0].type === 'application/pdf') {
            setFile(newFiles[0]);
        }
    };

    const handleRotate = async () => {
        if (!file) return;
        setProcessing(true);
        try {
            const arrayBuffer = await file.arrayBuffer();
            const pdf = await PDFDocument.load(arrayBuffer);
            const pages = pdf.getPages();

            pages.forEach(page => {
                const currentRotation = page.getRotation().angle;
                page.setRotation(degrees(currentRotation + rotation));
            });

            const pdfBytes = await pdf.save();
            const blob = new Blob([pdfBytes as BlobPart], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `ROTATED-${file.name}`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        } catch (err) {
            console.error(err);
            alert("Error rotating PDF");
        } finally {
            setProcessing(false);
        }
    };

    return (
        <div className="center-wrapper">
            <Link href="/" className="back-link">← Back</Link>

            <div className="hero-text">
                <h1 className="title">Rotate PDF</h1>
                <p className="subtitle">Rotate all pages in your PDF</p>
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

                        <div className="flex justify-center gap-4 mb-8" style={{ flexWrap: 'wrap' }}>
                            {[90, 180, 270].map(deg => (
                                <button
                                    key={deg}
                                    onClick={() => setRotation(deg)}
                                    className={rotation === deg ? "btn" : "btn btn-secondary"}
                                    style={{ minWidth: '80px' }}
                                >
                                    <span>{deg}°</span>
                                </button>
                            ))}
                        </div>

                        <div className="flex gap-4 justify-center">
                            <button onClick={() => setFile(null)} className="btn btn-secondary">
                                <span>Cancel</span>
                            </button>
                            <button onClick={handleRotate} disabled={processing} className="btn">
                                <span>{processing ? "Rotating..." : "Rotate & Download"}</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
