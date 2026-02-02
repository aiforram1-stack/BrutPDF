"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import FileDropper from "@/components/FileDropper";
import { PDFDocument } from 'pdf-lib';

export default function SignPdf() {
    const [file, setFile] = useState<File | null>(null);
    const [pdfDoc, setPdfDoc] = useState<any>(null);
    const [pagePreview, setPagePreview] = useState<string | null>(null);
    const [pageSize, setPageSize] = useState({ width: 0, height: 0 });
    const [signatureMode, setSignatureMode] = useState<'draw' | 'upload'>('draw');
    const [signatureData, setSignatureData] = useState<string | null>(null);
    const [signaturePos, setSignaturePos] = useState({ x: 100, y: 100 });
    const [signatureSize, setSignatureSize] = useState({ width: 200, height: 80 });
    const [isDragging, setIsDragging] = useState(false);
    const [isResizing, setIsResizing] = useState(false);
    const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
    const [processing, setProcessing] = useState(false);
    const [isDrawing, setIsDrawing] = useState(false);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const contextRef = useRef<CanvasRenderingContext2D | null>(null);
    const previewRef = useRef<HTMLDivElement>(null);
    const signatureInputRef = useRef<HTMLInputElement>(null);

    const handleFiles = async (newFiles: File[]) => {
        if (newFiles.length > 0 && newFiles[0].type === 'application/pdf') {
            setFile(newFiles[0]);

            // Load PDF and render first page as preview
            const pdfjsLib = await import('pdfjs-dist');
            if (typeof window !== 'undefined' && 'Worker' in window) {
                pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
            }

            const arrayBuffer = await newFiles[0].arrayBuffer();
            const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
            setPdfDoc(pdf);

            const page = await pdf.getPage(1);
            const viewport = page.getViewport({ scale: 1 });
            setPageSize({ width: viewport.width, height: viewport.height });

            // Render preview
            const canvas = document.createElement('canvas');
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            const context = canvas.getContext('2d');
            if (context) {
                await (page as any).render({ canvasContext: context, viewport }).promise;
                setPagePreview(canvas.toDataURL());
            }
        }
    };

    // Draw signature canvas setup
    useEffect(() => {
        if (canvasRef.current && signatureMode === 'draw' && !signatureData) {
            const canvas = canvasRef.current;
            canvas.width = 400;
            canvas.height = 150;
            const context = canvas.getContext('2d');
            if (context) {
                context.lineCap = 'round';
                context.strokeStyle = '#000000';
                context.lineWidth = 2;
                context.fillStyle = '#ffffff';
                context.fillRect(0, 0, canvas.width, canvas.height);
                contextRef.current = context;
            }
        }
    }, [signatureMode, signatureData, file]);

    const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
        const canvas = canvasRef.current;
        if (!canvas || !contextRef.current) return;
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        contextRef.current.beginPath();
        contextRef.current.moveTo(x, y);
        setIsDrawing(true);
    };

    const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
        if (!isDrawing || !canvasRef.current || !contextRef.current) return;
        const rect = canvasRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        contextRef.current.lineTo(x, y);
        contextRef.current.stroke();
    };

    const stopDrawing = () => {
        if (contextRef.current) contextRef.current.closePath();
        setIsDrawing(false);
    };

    const clearCanvas = () => {
        if (canvasRef.current && contextRef.current) {
            contextRef.current.fillStyle = '#ffffff';
            contextRef.current.fillRect(0, 0, canvasRef.current.width, canvasRef.current.height);
        }
    };

    const saveDrawnSignature = () => {
        if (canvasRef.current) {
            setSignatureData(canvasRef.current.toDataURL('image/png'));
        }
    };

    // Handle image upload
    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const uploadedFile = e.target.files?.[0];
        if (uploadedFile && uploadedFile.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = (event) => {
                const img = new Image();
                img.onload = () => {
                    // Scale to reasonable size
                    const maxWidth = 200;
                    const scale = maxWidth / img.width;
                    setSignatureSize({ width: maxWidth, height: img.height * scale });
                };
                img.src = event.target?.result as string;
                setSignatureData(event.target?.result as string);
            };
            reader.readAsDataURL(uploadedFile);
        }
    };

    // Drag handlers for positioning signature
    const handleMouseDown = (e: React.MouseEvent) => {
        const target = e.target as HTMLElement;
        if (target.classList.contains('resize-handle')) {
            setIsResizing(true);
        } else {
            setIsDragging(true);
            const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
            setDragOffset({
                x: e.clientX - rect.left,
                y: e.clientY - rect.top
            });
        }
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!previewRef.current) return;
        const rect = previewRef.current.getBoundingClientRect();

        if (isDragging) {
            const x = e.clientX - rect.left - dragOffset.x;
            const y = e.clientY - rect.top - dragOffset.y;
            setSignaturePos({
                x: Math.max(0, Math.min(x, rect.width - signatureSize.width)),
                y: Math.max(0, Math.min(y, rect.height - signatureSize.height))
            });
        } else if (isResizing) {
            const newWidth = Math.max(50, e.clientX - rect.left - signaturePos.x);
            const newHeight = Math.max(30, e.clientY - rect.top - signaturePos.y);
            setSignatureSize({ width: newWidth, height: newHeight });
        }
    };

    const handleMouseUp = () => {
        setIsDragging(false);
        setIsResizing(false);
    };

    const handleSign = async () => {
        if (!file || !signatureData) return;
        setProcessing(true);
        try {
            const arrayBuffer = await file.arrayBuffer();
            const pdf = await PDFDocument.load(arrayBuffer);
            const pages = pdf.getPages();
            const firstPage = pages[0];
            const { width, height } = firstPage.getSize();

            // Calculate scale factor between preview and actual PDF
            const previewWidth = previewRef.current?.clientWidth || pageSize.width;
            const previewHeight = previewRef.current?.clientHeight || pageSize.height;
            const scaleX = width / previewWidth;
            const scaleY = height / previewHeight;

            // Convert position from preview coordinates to PDF coordinates
            const pdfX = signaturePos.x * scaleX;
            const pdfY = height - (signaturePos.y + signatureSize.height) * scaleY;
            const pdfWidth = signatureSize.width * scaleX;
            const pdfHeight = signatureSize.height * scaleY;

            const signatureImage = await pdf.embedPng(signatureData);
            firstPage.drawImage(signatureImage, {
                x: pdfX,
                y: pdfY,
                width: pdfWidth,
                height: pdfHeight,
            });

            const pdfBytes = await pdf.save();
            const blob = new Blob([pdfBytes as BlobPart], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `SIGNED-${file.name}`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        } catch (err) {
            console.error(err);
            alert("Error signing PDF");
        } finally {
            setProcessing(false);
        }
    };

    return (
        <div className="center-wrapper">
            <Link href="/" className="back-link">← Back</Link>

            <div className="hero-text">
                <h1 className="title">Sign PDF</h1>
                <p className="subtitle">Draw or upload your signature</p>
            </div>

            <div className="w-full max-w-4xl">
                {!file ? (
                    <FileDropper onFilesSelected={handleFiles} accept="application/pdf" multiple={false} />
                ) : !signatureData ? (
                    <div className="content-box">
                        <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.5rem', letterSpacing: '0.1em', marginBottom: '1.5rem' }}>
                            {file.name}
                        </h2>

                        {/* Mode toggle */}
                        <div className="flex gap-4 justify-center mb-6">
                            <button
                                onClick={() => setSignatureMode('draw')}
                                className={signatureMode === 'draw' ? 'btn' : 'btn btn-secondary'}
                                style={{ height: '40px', padding: '0 1.5rem' }}
                            >
                                <span>Draw</span>
                            </button>
                            <button
                                onClick={() => setSignatureMode('upload')}
                                className={signatureMode === 'upload' ? 'btn' : 'btn btn-secondary'}
                                style={{ height: '40px', padding: '0 1.5rem' }}
                            >
                                <span>Upload Image</span>
                            </button>
                        </div>

                        {signatureMode === 'draw' ? (
                            <>
                                <p style={{ fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', marginBottom: '0.75rem' }}>
                                    Draw your signature below
                                </p>
                                <canvas
                                    ref={canvasRef}
                                    onMouseDown={startDrawing}
                                    onMouseMove={draw}
                                    onMouseUp={stopDrawing}
                                    onMouseLeave={stopDrawing}
                                    style={{ border: '1px solid rgba(255,255,255,0.2)', cursor: 'crosshair', display: 'block', margin: '0 auto', marginBottom: '1rem' }}
                                />
                                <div className="flex gap-4 justify-center mb-6">
                                    <button onClick={clearCanvas} className="btn btn-secondary" style={{ height: '40px', padding: '0 1.5rem' }}>
                                        <span>Clear</span>
                                    </button>
                                    <button onClick={saveDrawnSignature} className="btn" style={{ height: '40px', padding: '0 1.5rem' }}>
                                        <span>Use This Signature</span>
                                    </button>
                                </div>
                            </>
                        ) : (
                            <div style={{ textAlign: 'center' }}>
                                <p style={{ fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', marginBottom: '1rem' }}>
                                    Upload a PNG/JPG signature image
                                </p>
                                <input
                                    ref={signatureInputRef}
                                    type="file"
                                    accept="image/*"
                                    onChange={handleImageUpload}
                                    style={{ display: 'none' }}
                                />
                                <button
                                    onClick={() => signatureInputRef.current?.click()}
                                    className="btn"
                                    style={{ height: '50px', padding: '0 2rem' }}
                                >
                                    <span>Select Image</span>
                                </button>
                            </div>
                        )}

                        <div className="flex justify-center mt-6">
                            <button onClick={() => setFile(null)} className="btn btn-secondary">
                                <span>Cancel</span>
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="content-box" style={{ padding: '1.5rem' }}>
                        <p style={{ fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', marginBottom: '1rem', textAlign: 'center' }}>
                            Drag signature to position • Drag corner to resize
                        </p>

                        {/* PDF Preview with draggable signature */}
                        <div
                            ref={previewRef}
                            onMouseMove={handleMouseMove}
                            onMouseUp={handleMouseUp}
                            onMouseLeave={handleMouseUp}
                            style={{
                                position: 'relative',
                                width: '100%',
                                maxWidth: '600px',
                                margin: '0 auto 1.5rem',
                                aspectRatio: `${pageSize.width} / ${pageSize.height}`,
                                backgroundImage: pagePreview ? `url(${pagePreview})` : 'none',
                                backgroundSize: 'contain',
                                backgroundRepeat: 'no-repeat',
                                backgroundPosition: 'center',
                                border: '1px solid rgba(255,255,255,0.2)',
                                cursor: isDragging ? 'grabbing' : 'default',
                                overflow: 'hidden',
                            }}
                        >
                            {/* Signature overlay */}
                            <div
                                onMouseDown={handleMouseDown}
                                style={{
                                    position: 'absolute',
                                    left: signaturePos.x,
                                    top: signaturePos.y,
                                    width: signatureSize.width,
                                    height: signatureSize.height,
                                    cursor: isDragging ? 'grabbing' : 'grab',
                                    border: '2px dashed rgba(255,255,255,0.6)',
                                    boxSizing: 'border-box',
                                }}
                            >
                                <img
                                    src={signatureData}
                                    alt="Signature"
                                    style={{ width: '100%', height: '100%', objectFit: 'contain', pointerEvents: 'none' }}
                                />
                                {/* Resize handle */}
                                <div
                                    className="resize-handle"
                                    style={{
                                        position: 'absolute',
                                        right: -6,
                                        bottom: -6,
                                        width: 12,
                                        height: 12,
                                        background: '#fff',
                                        border: '2px solid #000',
                                        cursor: 'se-resize',
                                    }}
                                />
                            </div>
                        </div>

                        <div className="flex gap-4 justify-center">
                            <button onClick={() => setSignatureData(null)} className="btn btn-secondary">
                                <span>Change Signature</span>
                            </button>
                            <button onClick={handleSign} disabled={processing} className="btn">
                                <span>{processing ? "Signing..." : "Sign & Download"}</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
