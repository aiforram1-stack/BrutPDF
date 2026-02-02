"use client";

import { useState } from "react";
import Link from "next/link";
import FileDropper from "@/components/FileDropper";
import { Document, Packer, Paragraph, TextRun } from 'docx';

export default function PdfToWord() {
    const [file, setFile] = useState<File | null>(null);
    const [processing, setProcessing] = useState(false);
    const [progress, setProgress] = useState(0);

    const handleFiles = (newFiles: File[]) => {
        if (newFiles.length > 0 && newFiles[0].type === 'application/pdf') {
            setFile(newFiles[0]);
        }
    };

    const handleConvert = async () => {
        if (!file) return;
        setProcessing(true);
        setProgress(0);

        try {
            const pdfjsLib = await import('pdfjs-dist');
            if (typeof window !== 'undefined' && 'Worker' in window) {
                pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
            }

            const arrayBuffer = await file.arrayBuffer();
            const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
            const paragraphs: Paragraph[] = [];

            for (let i = 1; i <= pdf.numPages; i++) {
                const page = await pdf.getPage(i);
                const textContent = await page.getTextContent();
                const pageText = textContent.items
                    .map((item: any) => item.str)
                    .join(' ');

                // Add page header
                paragraphs.push(new Paragraph({
                    children: [new TextRun({ text: `--- Page ${i} ---`, bold: true })],
                    spacing: { before: 400, after: 200 },
                }));

                // Add page content
                paragraphs.push(new Paragraph({
                    children: [new TextRun({ text: pageText })],
                    spacing: { after: 200 },
                }));

                setProgress(Math.round((i / pdf.numPages) * 100));
            }

            const doc = new Document({
                sections: [{ properties: {}, children: paragraphs }],
            });

            const blob = await Packer.toBlob(doc);
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${file.name.replace('.pdf', '')}.docx`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);

        } catch (err) {
            console.error(err);
            alert("Error converting to Word");
        } finally {
            setProcessing(false);
        }
    };

    return (
        <div className="center-wrapper">
            <Link href="/" className="back-link">← Back</Link>

            <div className="hero-text">
                <h1 className="title">PDF to Word</h1>
                <p className="subtitle">Extract text to DOCX format</p>
            </div>

            <div className="w-full max-w-3xl">
                {!file ? (
                    <FileDropper onFilesSelected={handleFiles} accept="application/pdf" multiple={false} />
                ) : (
                    <div className="content-box">
                        <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.5rem', letterSpacing: '0.1em', marginBottom: '1.5rem' }}>
                            {file.name}
                        </h2>

                        {processing && (
                            <div className="progress-bar" style={{ marginBottom: '1rem' }}>
                                <div className="progress-bar-fill" style={{ width: `${progress}%` }}></div>
                            </div>
                        )}

                        <p style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', marginBottom: '1.5rem' }}>
                            {processing ? `Extracting... ${progress}%` : 'Text content will be extracted. Formatting may not be preserved.'}
                        </p>

                        <div className="flex gap-4 justify-center">
                            <button onClick={() => setFile(null)} className="btn btn-secondary" disabled={processing}>
                                <span>Cancel</span>
                            </button>
                            <button onClick={handleConvert} disabled={processing} className="btn">
                                <span>{processing ? "Converting..." : "Convert to Word"}</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
