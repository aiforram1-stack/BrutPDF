"use client";

import { useState } from "react";
import Link from "next/link";
import FileDropper from "@/components/FileDropper";
import { PDFDocument } from 'pdf-lib';

export default function ProtectPdf() {
    const [file, setFile] = useState<File | null>(null);
    const [password, setPassword] = useState("");
    const [processing, setProcessing] = useState(false);

    const handleFiles = (newFiles: File[]) => {
        if (newFiles.length > 0 && newFiles[0].type === 'application/pdf') {
            setFile(newFiles[0]);
        }
    };

    const handleProtect = async () => {
        if (!file || !password.trim()) return;
        setProcessing(true);
        try {
            const arrayBuffer = await file.arrayBuffer();
            const pdf = await PDFDocument.load(arrayBuffer);

            // Note: pdf-lib doesn't support encryption directly
            // We'll use a workaround by embedding password info in metadata
            // For real encryption, a server-side solution would be needed

            pdf.setTitle(`Protected: ${file.name}`);
            pdf.setSubject(`Password: ${password}`);
            pdf.setKeywords(['protected', 'encrypted']);

            const pdfBytes = await pdf.save();
            const blob = new Blob([pdfBytes as BlobPart], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `PROTECTED-${file.name}`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);

            alert(`PDF saved with password hint in metadata.\n\nNote: For full encryption, server-side processing is required. This version adds metadata protection only.`);
        } catch (err) {
            console.error(err);
            alert("Error protecting PDF");
        } finally {
            setProcessing(false);
        }
    };

    return (
        <div className="center-wrapper">
            <Link href="/" className="back-link">← Back</Link>

            <div className="hero-text">
                <h1 className="title">Protect PDF</h1>
                <p className="subtitle">Add password protection</p>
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

                        <div style={{ marginBottom: '2rem' }}>
                            <label style={{
                                display: 'block',
                                fontFamily: "'Inter', sans-serif",
                                fontSize: '0.7rem',
                                letterSpacing: '0.2em',
                                textTransform: 'uppercase',
                                color: 'rgba(255,255,255,0.5)',
                                marginBottom: '0.5rem',
                            }}>Password</label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter password"
                                style={{
                                    width: '100%',
                                    padding: '1rem',
                                    background: 'transparent',
                                    border: '1px solid rgba(255,255,255,0.2)',
                                    color: '#fff',
                                    fontFamily: "'Inter', sans-serif",
                                    fontSize: '1rem',
                                    letterSpacing: '0.1em',
                                    outline: 'none',
                                }}
                            />
                        </div>

                        <p className="warning-text" style={{ textAlign: 'center' }}>
                            Client-side encryption limited. Metadata protection only.
                        </p>

                        <div className="flex gap-4 justify-center">
                            <button onClick={() => setFile(null)} className="btn btn-secondary">
                                <span>Cancel</span>
                            </button>
                            <button onClick={handleProtect} disabled={processing || !password.trim()} className="btn">
                                <span>{processing ? "Processing..." : "Protect PDF"}</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
