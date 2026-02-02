"use client";

import { useState } from "react";
import Link from "next/link";
import FileDropper from "@/components/FileDropper";
import { PDFDocument } from 'pdf-lib';

export default function OrganizePdf() {
    const [file, setFile] = useState<File | null>(null);
    const [processing, setProcessing] = useState(false);

    const handleFiles = async (newFiles: File[]) => {
        if (newFiles.length > 0 && newFiles[0].type === 'application/pdf') {
            setFile(newFiles[0]);
        }
    };

    const handleSplit = async () => {
        if (!file) return;
        setProcessing(true);
        try {
            const arrayBuffer = await file.arrayBuffer();
            const pdf = await PDFDocument.load(arrayBuffer);

            const JSZip = (await import('jszip')).default;
            const zip = new JSZip();

            for (let i = 0; i < pdf.getPageCount(); i++) {
                const subPdf = await PDFDocument.create();
                const [copiedPage] = await subPdf.copyPages(pdf, [i]);
                subPdf.addPage(copiedPage);
                const pdfBytes = await subPdf.save();
                zip.file(`PAGE-${i + 1}.pdf`, pdfBytes);
            }

            const zipContent = await zip.generateAsync({ type: 'blob' });
            const url = URL.createObjectURL(zipContent);
            const a = document.createElement('a');
            a.href = url;
            a.download = `SPLIT-${Date.now()}.zip`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);

        } catch (err) {
            console.error(err);
            alert("ERROR");
        } finally {
            setProcessing(false);
        }
    };

    return (
        <div className="center-wrapper">
            <Link href="/" className="back-link">← Back</Link>

            <div className="hero-text">
                <h1 className="title">Organize / Split</h1>
                <p className="subtitle">Extract separate pages</p>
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
                        <div className="flex gap-4 justify-center">
                            <button onClick={() => setFile(null)} className="btn btn-secondary">
                                <span>Cancel</span>
                            </button>
                            <button onClick={handleSplit} disabled={processing} className="btn">
                                <span>{processing ? "Processing..." : "Extract All"}</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
