"use client";

import { useState } from "react";
import Link from "next/link";
import FileDropper from "@/components/FileDropper";
import { imagesToPDF } from "@/utils/pdf";

export default function ImageToPdf() {
    const [files, setFiles] = useState<File[]>([]);
    const [processing, setProcessing] = useState(false);

    const handleFiles = (newFiles: File[]) => {
        const images = newFiles.filter(f => f.type.startsWith('image/'));
        setFiles(prev => [...prev, ...images]);
    };

    const handleConvert = async () => {
        if (files.length === 0) return;
        setProcessing(true);
        try {
            const pdfBytes = await imagesToPDF(files);
            const blob = new Blob([pdfBytes as any], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `CONVERTED-${Date.now()}.pdf`;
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
                <h1 className="title">Image to PDF</h1>
                <p className="subtitle">
                    Convert raster images to PDF format
                </p>
            </div>

            <div className="w-full max-w-3xl">
                {files.length === 0 ? (
                    <FileDropper onFilesSelected={handleFiles} accept="image/*" multiple={true} />
                ) : (
                    <div className="content-box">
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                            {files.map((f, i) => (
                                <div key={i} className="file-item">
                                    {f.name}
                                </div>
                            ))}
                        </div>

                        <div className="flex gap-4 justify-center">
                            <button
                                onClick={() => setFiles([])}
                                className="btn btn-secondary"
                            >
                                <span>Reset</span>
                            </button>
                            <button
                                onClick={handleConvert}
                                disabled={processing}
                                className="btn"
                            >
                                <span>{processing ? "Working..." : "Convert Now"}</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
