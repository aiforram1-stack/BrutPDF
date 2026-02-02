"use client";

import { useState } from "react";
import Link from "next/link";
import FileDropper from "@/components/FileDropper";
import { PDFDocument } from 'pdf-lib';

export default function ReorderPages() {
    const [file, setFile] = useState<File | null>(null);
    const [pageOrder, setPageOrder] = useState<number[]>([]);
    const [processing, setProcessing] = useState(false);
    const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

    const handleFiles = async (newFiles: File[]) => {
        if (newFiles.length > 0 && newFiles[0].type === 'application/pdf') {
            setFile(newFiles[0]);
            const arrayBuffer = await newFiles[0].arrayBuffer();
            const pdf = await PDFDocument.load(arrayBuffer);
            const count = pdf.getPageCount();
            setPageOrder(Array.from({ length: count }, (_, i) => i + 1));
        }
    };

    const handleDragStart = (index: number) => {
        setDraggedIndex(index);
    };

    const handleDragOver = (e: React.DragEvent, index: number) => {
        e.preventDefault();
        if (draggedIndex === null || draggedIndex === index) return;

        const newOrder = [...pageOrder];
        const draggedItem = newOrder[draggedIndex];
        newOrder.splice(draggedIndex, 1);
        newOrder.splice(index, 0, draggedItem);
        setPageOrder(newOrder);
        setDraggedIndex(index);
    };

    const handleDragEnd = () => {
        setDraggedIndex(null);
    };

    const moveUp = (index: number) => {
        if (index === 0) return;
        const newOrder = [...pageOrder];
        [newOrder[index - 1], newOrder[index]] = [newOrder[index], newOrder[index - 1]];
        setPageOrder(newOrder);
    };

    const moveDown = (index: number) => {
        if (index === pageOrder.length - 1) return;
        const newOrder = [...pageOrder];
        [newOrder[index], newOrder[index + 1]] = [newOrder[index + 1], newOrder[index]];
        setPageOrder(newOrder);
    };

    const handleReorder = async () => {
        if (!file || pageOrder.length === 0) return;
        setProcessing(true);
        try {
            const arrayBuffer = await file.arrayBuffer();
            const pdf = await PDFDocument.load(arrayBuffer);
            const newPdf = await PDFDocument.create();

            for (const pageNum of pageOrder) {
                const [copiedPage] = await newPdf.copyPages(pdf, [pageNum - 1]);
                newPdf.addPage(copiedPage);
            }

            const pdfBytes = await newPdf.save();
            const blob = new Blob([pdfBytes as BlobPart], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `REORDERED-${file.name}`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        } catch (err) {
            console.error(err);
            alert("Error reordering pages");
        } finally {
            setProcessing(false);
        }
    };

    return (
        <div className="center-wrapper">
            <Link href="/" className="back-link">← Back</Link>

            <div className="hero-text">
                <h1 className="title">Reorder Pages</h1>
                <p className="subtitle">Drag and drop to reorder</p>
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

                        <div style={{
                            maxHeight: '300px',
                            overflow: 'auto',
                            marginBottom: '2rem',
                        }}>
                            {pageOrder.map((pageNum, index) => (
                                <div
                                    key={index}
                                    draggable
                                    onDragStart={() => handleDragStart(index)}
                                    onDragOver={(e) => handleDragOver(e, index)}
                                    onDragEnd={handleDragEnd}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        padding: '1rem',
                                        marginBottom: '0.5rem',
                                        background: draggedIndex === index ? 'rgba(255,255,255,0.1)' : 'transparent',
                                        border: '1px solid rgba(255,255,255,0.2)',
                                        cursor: 'grab',
                                    }}
                                >
                                    <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.1rem' }}>
                                        Page {pageNum}
                                    </span>
                                    <div className="flex gap-4">
                                        <button
                                            onClick={() => moveUp(index)}
                                            disabled={index === 0}
                                            style={{
                                                background: 'transparent',
                                                border: '1px solid rgba(255,255,255,0.3)',
                                                color: '#fff',
                                                padding: '0.25rem 0.5rem',
                                                cursor: index === 0 ? 'not-allowed' : 'pointer',
                                                opacity: index === 0 ? 0.3 : 1,
                                            }}
                                        >↑</button>
                                        <button
                                            onClick={() => moveDown(index)}
                                            disabled={index === pageOrder.length - 1}
                                            style={{
                                                background: 'transparent',
                                                border: '1px solid rgba(255,255,255,0.3)',
                                                color: '#fff',
                                                padding: '0.25rem 0.5rem',
                                                cursor: index === pageOrder.length - 1 ? 'not-allowed' : 'pointer',
                                                opacity: index === pageOrder.length - 1 ? 0.3 : 1,
                                            }}
                                        >↓</button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="flex gap-4 justify-center">
                            <button onClick={() => { setFile(null); setPageOrder([]); }} className="btn btn-secondary">
                                <span>Cancel</span>
                            </button>
                            <button onClick={handleReorder} disabled={processing} className="btn">
                                <span>{processing ? "Processing..." : "Save Order"}</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
