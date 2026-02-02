"use client";

import { useState } from "react";
import Link from "next/link";
import FileDropper from "@/components/FileDropper";
import { mergePDFs } from "@/utils/pdf";

export default function MergePdf() {
    const [files, setFiles] = useState<File[]>([]);
    const [processing, setProcessing] = useState(false);

    const handleFiles = (newFiles: File[]) => {
        const pdfs = newFiles.filter(f => f.type === 'application/pdf');
        setFiles(prev => [...prev, ...pdfs]);
    };

    const handleMerge = async () => {
        if (files.length < 2) return;
        setProcessing(true);
        try {
            const mergedBytes = await mergePDFs(files);
            const blob = new Blob([mergedBytes as any], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `MERGED-${Date.now()}.pdf`;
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
                <h1 className="title">Merge PDF</h1>
                <p className="subtitle">
                    Combine multiple PDF files into one
                </p>
            </div>

            <div className="w-full max-w-3xl">
                {files.length === 0 ? (
                    <FileDropper onFilesSelected={handleFiles} accept="application/pdf" multiple={true} />
                ) : (
                    <div className="content-box">
                        <ul className="file-list">
                            {files.map((f, i) => (
                                <li key={i} className="file-list-item">
                                    <span>{i + 1}. {f.name}</span>
                                    <button
                                        onClick={() => setFiles(files.filter((_, idx) => idx !== i))}
                                        className="file-remove"
                                    >
                                        ×
                                    </button>
                                </li>
                            ))}
                        </ul>

                        <div className="flex gap-4 justify-center">
                            <button
                                onClick={() => setFiles([])}
                                className="btn btn-secondary"
                            >
                                <span>Reset</span>
                            </button>
                            <button
                                onClick={handleMerge}
                                disabled={processing || files.length < 2}
                                className="btn"
                            >
                                <span>{processing ? "Merging..." : "Merge Files"}</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
