"use client";

import { useState } from "react";
import Link from "next/link";
import FileDropper from "@/components/FileDropper";

export default function ExtractText() {
    const [file, setFile] = useState<File | null>(null);
    const [extractedText, setExtractedText] = useState("");
    const [processing, setProcessing] = useState(false);

    const handleFiles = (newFiles: File[]) => {
        if (newFiles.length > 0 && newFiles[0].type === 'application/pdf') {
            setFile(newFiles[0]);
        }
    };

    const handleExtract = async () => {
        if (!file) return;
        setProcessing(true);
        setExtractedText("");
        try {
            const pdfjsLib = await import('pdfjs-dist');
            if (typeof window !== 'undefined' && 'Worker' in window) {
                pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
            }

            const arrayBuffer = await file.arrayBuffer();
            const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
            let fullText = "";

            for (let i = 1; i <= pdf.numPages; i++) {
                const page = await pdf.getPage(i);
                const textContent = await page.getTextContent();
                const pageText = textContent.items
                    .map((item: any) => item.str)
                    .join(" ");
                fullText += `--- PAGE ${i} ---\n${pageText}\n\n`;
            }

            setExtractedText(fullText);
        } catch (err) {
            console.error(err);
            alert("Error extracting text");
        } finally {
            setProcessing(false);
        }
    };

    const copyToClipboard = () => {
        navigator.clipboard.writeText(extractedText);
    };

    const downloadText = () => {
        const blob = new Blob([extractedText], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `EXTRACTED-${file?.name.replace('.pdf', '.txt') || 'text.txt'}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    };

    return (
        <div className="center-wrapper">
            <Link href="/" className="back-link">← Back</Link>

            <div className="hero-text">
                <h1 className="title">Extract Text</h1>
                <p className="subtitle">Extract text content from PDF</p>
            </div>

            <div className="w-full max-w-3xl">
                {!file ? (
                    <FileDropper onFilesSelected={handleFiles} accept="application/pdf" multiple={false} />
                ) : !extractedText ? (
                    <div className="content-box">
                        <h2 style={{
                            fontFamily: "'Bebas Neue', sans-serif",
                            fontSize: '1.5rem',
                            letterSpacing: '0.1em',
                            marginBottom: '2rem',
                        }}>{file.name}</h2>

                        <div className="flex gap-4 justify-center">
                            <button onClick={() => setFile(null)} className="btn btn-secondary">
                                <span>Cancel</span>
                            </button>
                            <button onClick={handleExtract} disabled={processing} className="btn">
                                <span>{processing ? "Extracting..." : "Extract Text"}</span>
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="content-box">
                        <div style={{
                            maxHeight: '400px',
                            overflow: 'auto',
                            background: 'rgba(255,255,255,0.02)',
                            border: '1px solid rgba(255,255,255,0.1)',
                            padding: '1.5rem',
                            marginBottom: '1.5rem',
                            textAlign: 'left',
                        }}>
                            <pre style={{
                                fontFamily: "'Inter', sans-serif",
                                fontSize: '0.8rem',
                                lineHeight: '1.6',
                                color: 'rgba(255,255,255,0.8)',
                                whiteSpace: 'pre-wrap',
                                wordBreak: 'break-word',
                            }}>
                                {extractedText}
                            </pre>
                        </div>

                        <div className="flex gap-4 justify-center" style={{ flexWrap: 'wrap' }}>
                            <button onClick={() => { setFile(null); setExtractedText(""); }} className="btn btn-secondary">
                                <span>New File</span>
                            </button>
                            <button onClick={copyToClipboard} className="btn btn-secondary">
                                <span>Copy</span>
                            </button>
                            <button onClick={downloadText} className="btn">
                                <span>Download .txt</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
