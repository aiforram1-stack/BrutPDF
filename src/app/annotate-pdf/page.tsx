"use client";

import { useState } from "react";
import Link from "next/link";
import FileDropper from "@/components/FileDropper";
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';

export default function AnnotatePdf() {
    const [file, setFile] = useState<File | null>(null);
    const [annotations, setAnnotations] = useState<{ page: number; x: number; y: number; text: string }[]>([]);
    const [currentNote, setCurrentNote] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [processing, setProcessing] = useState(false);

    const handleFiles = async (newFiles: File[]) => {
        if (newFiles.length > 0 && newFiles[0].type === 'application/pdf') {
            setFile(newFiles[0]);
            // Get page count
            const arrayBuffer = await newFiles[0].arrayBuffer();
            const pdf = await PDFDocument.load(arrayBuffer);
            setTotalPages(pdf.getPageCount());
        }
    };

    const addAnnotation = () => {
        if (!currentNote.trim()) return;
        setAnnotations([...annotations, {
            page: currentPage,
            x: 50,
            y: 700,
            text: currentNote.trim()
        }]);
        setCurrentNote("");
    };

    const removeAnnotation = (index: number) => {
        setAnnotations(annotations.filter((_, i) => i !== index));
    };

    const handleAnnotate = async () => {
        if (!file || annotations.length === 0) return;
        setProcessing(true);
        try {
            const arrayBuffer = await file.arrayBuffer();
            const pdf = await PDFDocument.load(arrayBuffer);
            const font = await pdf.embedFont(StandardFonts.Helvetica);
            const pages = pdf.getPages();

            annotations.forEach(ann => {
                if (ann.page <= pages.length) {
                    const page = pages[ann.page - 1];
                    const { height } = page.getSize();

                    // Draw annotation box
                    page.drawRectangle({
                        x: ann.x - 5,
                        y: height - ann.y - 5,
                        width: Math.min(ann.text.length * 6 + 20, 300),
                        height: 20,
                        color: rgb(1, 0.95, 0.7),
                        opacity: 0.9,
                    });

                    // Draw text
                    page.drawText(ann.text, {
                        x: ann.x,
                        y: height - ann.y,
                        size: 10,
                        font: font,
                        color: rgb(0, 0, 0),
                    });
                }
            });

            const pdfBytes = await pdf.save();
            const blob = new Blob([pdfBytes as BlobPart], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `ANNOTATED-${file.name}`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        } catch (err) {
            console.error(err);
            alert("Error annotating PDF");
        } finally {
            setProcessing(false);
        }
    };

    return (
        <div className="center-wrapper">
            <Link href="/" className="back-link">← Back</Link>

            <div className="hero-text">
                <h1 className="title">Annotate PDF</h1>
                <p className="subtitle">Add text notes to your PDF</p>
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

                        <div style={{ marginBottom: '1.5rem' }}>
                            <div className="flex gap-4 mb-4" style={{ flexWrap: 'wrap', justifyContent: 'center' }}>
                                <div>
                                    <label style={{ fontSize: '0.7rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)' }}>Page</label>
                                    <select
                                        value={currentPage}
                                        onChange={(e) => setCurrentPage(parseInt(e.target.value))}
                                        style={{
                                            display: 'block',
                                            padding: '0.5rem',
                                            background: 'transparent',
                                            border: '1px solid rgba(255,255,255,0.2)',
                                            color: '#fff',
                                            marginTop: '0.25rem',
                                        }}
                                    >
                                        {Array.from({ length: totalPages }, (_, i) => (
                                            <option key={i + 1} value={i + 1} style={{ background: '#000' }}>Page {i + 1}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="flex gap-4" style={{ marginBottom: '1rem' }}>
                                <input
                                    type="text"
                                    value={currentNote}
                                    onChange={(e) => setCurrentNote(e.target.value)}
                                    placeholder="Enter annotation text"
                                    style={{
                                        flex: 1,
                                        padding: '0.75rem',
                                        background: 'transparent',
                                        border: '1px solid rgba(255,255,255,0.2)',
                                        color: '#fff',
                                        fontSize: '0.9rem',
                                    }}
                                />
                                <button onClick={addAnnotation} className="btn" style={{ height: 'auto', padding: '0 1.5rem' }}>
                                    <span>Add</span>
                                </button>
                            </div>

                            {annotations.length > 0 && (
                                <ul className="file-list" style={{ marginBottom: '1.5rem' }}>
                                    {annotations.map((ann, i) => (
                                        <li key={i} className="file-list-item">
                                            <span>Page {ann.page}: "{ann.text}"</span>
                                            <button onClick={() => removeAnnotation(i)} className="file-remove">×</button>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>

                        <div className="flex gap-4 justify-center">
                            <button onClick={() => { setFile(null); setAnnotations([]); }} className="btn btn-secondary">
                                <span>Cancel</span>
                            </button>
                            <button onClick={handleAnnotate} disabled={processing || annotations.length === 0} className="btn">
                                <span>{processing ? "Processing..." : "Save Annotations"}</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
