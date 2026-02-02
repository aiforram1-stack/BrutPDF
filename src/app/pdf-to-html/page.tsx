"use client";

import { useState } from "react";
import Link from "next/link";
import FileDropper from "@/components/FileDropper";

export default function PdfToHtml() {
    const [file, setFile] = useState<File | null>(null);
    const [processing, setProcessing] = useState(false);
    const [htmlContent, setHtmlContent] = useState<string | null>(null);

    const handleFiles = (newFiles: File[]) => {
        if (newFiles.length > 0 && newFiles[0].type === 'application/pdf') {
            setFile(newFiles[0]);
            setHtmlContent(null);
        }
    };

    const handleConvert = async () => {
        if (!file) return;
        setProcessing(true);

        try {
            const pdfjsLib = await import('pdfjs-dist');
            if (typeof window !== 'undefined' && 'Worker' in window) {
                pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
            }

            const arrayBuffer = await file.arrayBuffer();
            const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;

            let html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${file.name.replace('.pdf', '')}</title>
    <style>
        body { font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 2rem; line-height: 1.6; }
        .page { margin-bottom: 2rem; padding-bottom: 2rem; border-bottom: 1px solid #eee; }
        .page-header { color: #666; font-size: 0.8rem; margin-bottom: 1rem; }
        p { margin: 0.5rem 0; }
    </style>
</head>
<body>
    <h1>${file.name.replace('.pdf', '')}</h1>
`;

            for (let i = 1; i <= pdf.numPages; i++) {
                const page = await pdf.getPage(i);
                const textContent = await page.getTextContent();
                const text = textContent.items
                    .map((item: any) => item.str)
                    .join(' ')
                    .replace(/\s+/g, ' ')
                    .trim();

                html += `    <div class="page">
        <div class="page-header">Page ${i}</div>
        <p>${text || '(No text content)'}</p>
    </div>\n`;
            }

            html += `</body>\n</html>`;
            setHtmlContent(html);

            // Download HTML file
            const blob = new Blob([html], { type: 'text/html' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${file.name.replace('.pdf', '')}.html`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        } catch (err) {
            console.error(err);
            alert("Error converting to HTML");
        } finally {
            setProcessing(false);
        }
    };

    return (
        <div className="center-wrapper">
            <Link href="/" className="back-link">← Back</Link>

            <div className="hero-text">
                <h1 className="title">PDF to HTML</h1>
                <p className="subtitle">Convert PDF to HTML format</p>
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

                        <p style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', marginBottom: '1.5rem' }}>
                            Extracts text content and creates a formatted HTML document.
                        </p>

                        <div className="flex gap-4 justify-center">
                            <button onClick={() => { setFile(null); setHtmlContent(null); }} className="btn btn-secondary">
                                <span>Cancel</span>
                            </button>
                            <button onClick={handleConvert} disabled={processing} className="btn">
                                <span>{processing ? "Converting..." : "Convert to HTML"}</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
