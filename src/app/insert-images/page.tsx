"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import FileDropper from "@/components/FileDropper";
import { PDFDocument } from 'pdf-lib';

export default function InsertImages() {
    const [pdfFile, setPdfFile] = useState<File | null>(null);
    const [images, setImages] = useState<File[]>([]);
    const [pageNumber, setPageNumber] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [position, setPosition] = useState({ x: 50, y: 50 });
    const [size, setSize] = useState({ width: 200, height: 200 });
    const [processing, setProcessing] = useState(false);
    const imageInputRef = useRef<HTMLInputElement>(null);

    const handlePdfFiles = async (newFiles: File[]) => {
        if (newFiles.length > 0 && newFiles[0].type === 'application/pdf') {
            setPdfFile(newFiles[0]);
            const arrayBuffer = await newFiles[0].arrayBuffer();
            const pdf = await PDFDocument.load(arrayBuffer);
            setTotalPages(pdf.getPageCount());
        }
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []).filter(f => f.type.startsWith('image/'));
        setImages(prev => [...prev, ...files]);
    };

    const handleInsert = async () => {
        if (!pdfFile || images.length === 0) return;
        setProcessing(true);

        try {
            const arrayBuffer = await pdfFile.arrayBuffer();
            const pdf = await PDFDocument.load(arrayBuffer);
            const page = pdf.getPages()[pageNumber - 1];
            const { height } = page.getSize();

            for (const imgFile of images) {
                const imgBuffer = await imgFile.arrayBuffer();
                let image;
                if (imgFile.type === 'image/png') {
                    image = await pdf.embedPng(imgBuffer);
                } else {
                    image = await pdf.embedJpg(imgBuffer);
                }

                page.drawImage(image, {
                    x: position.x,
                    y: height - position.y - size.height,
                    width: size.width,
                    height: size.height,
                });
            }

            const pdfBytes = await pdf.save();
            const blob = new Blob([pdfBytes as BlobPart], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `IMAGES-ADDED-${pdfFile.name}`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        } catch (err) {
            console.error(err);
            alert("Error inserting images");
        } finally {
            setProcessing(false);
        }
    };

    const inputStyle = {
        width: '80px',
        padding: '0.5rem',
        background: 'transparent',
        border: '1px solid rgba(255,255,255,0.2)',
        color: '#fff',
        textAlign: 'center' as const,
    };

    return (
        <div className="center-wrapper">
            <Link href="/" className="back-link">← Back</Link>

            <div className="hero-text">
                <h1 className="title">Insert Images</h1>
                <p className="subtitle">Add images to PDF pages</p>
            </div>

            <div className="w-full max-w-3xl">
                {!pdfFile ? (
                    <FileDropper onFilesSelected={handlePdfFiles} accept="application/pdf" multiple={false} />
                ) : (
                    <div className="content-box">
                        <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.5rem', letterSpacing: '0.1em', marginBottom: '1rem' }}>
                            {pdfFile.name}
                        </h2>

                        {/* Image upload */}
                        <div style={{ marginBottom: '1.5rem' }}>
                            <input ref={imageInputRef} type="file" accept="image/*" multiple onChange={handleImageUpload} style={{ display: 'none' }} />
                            <button onClick={() => imageInputRef.current?.click()} className="btn btn-secondary" style={{ height: '40px', padding: '0 1.5rem' }}>
                                <span>Add Images ({images.length})</span>
                            </button>
                        </div>

                        {images.length > 0 && (
                            <div style={{ marginBottom: '1.5rem', fontSize: '0.75rem', color: 'rgba(255,255,255,0.6)' }}>
                                {images.map((img, i) => <span key={i} style={{ marginRight: '0.5rem' }}>{img.name}</span>)}
                            </div>
                        )}

                        {/* Settings */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
                            <div>
                                <label style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', display: 'block', marginBottom: '0.25rem' }}>Page</label>
                                <input type="number" value={pageNumber} onChange={(e) => setPageNumber(Math.max(1, Math.min(totalPages, parseInt(e.target.value) || 1)))} min={1} max={totalPages} style={inputStyle} />
                            </div>
                            <div>
                                <label style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', display: 'block', marginBottom: '0.25rem' }}>X Position</label>
                                <input type="number" value={position.x} onChange={(e) => setPosition({ ...position, x: parseInt(e.target.value) || 0 })} style={inputStyle} />
                            </div>
                            <div>
                                <label style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', display: 'block', marginBottom: '0.25rem' }}>Y Position</label>
                                <input type="number" value={position.y} onChange={(e) => setPosition({ ...position, y: parseInt(e.target.value) || 0 })} style={inputStyle} />
                            </div>
                            <div>
                                <label style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', display: 'block', marginBottom: '0.25rem' }}>Width</label>
                                <input type="number" value={size.width} onChange={(e) => setSize({ ...size, width: parseInt(e.target.value) || 100 })} style={inputStyle} />
                            </div>
                            <div>
                                <label style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', display: 'block', marginBottom: '0.25rem' }}>Height</label>
                                <input type="number" value={size.height} onChange={(e) => setSize({ ...size, height: parseInt(e.target.value) || 100 })} style={inputStyle} />
                            </div>
                        </div>

                        <div className="flex gap-4 justify-center">
                            <button onClick={() => { setPdfFile(null); setImages([]); }} className="btn btn-secondary">
                                <span>Cancel</span>
                            </button>
                            <button onClick={handleInsert} disabled={processing || images.length === 0} className="btn">
                                <span>{processing ? "Inserting..." : "Insert Images"}</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
