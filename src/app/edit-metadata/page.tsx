"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import FileDropper from "@/components/FileDropper";
import { PDFDocument } from 'pdf-lib';

export default function EditMetadata() {
    const [file, setFile] = useState<File | null>(null);
    const [metadata, setMetadata] = useState({
        title: '',
        author: '',
        subject: '',
        keywords: '',
        creator: '',
        producer: '',
    });
    const [processing, setProcessing] = useState(false);

    const handleFiles = async (newFiles: File[]) => {
        if (newFiles.length > 0 && newFiles[0].type === 'application/pdf') {
            setFile(newFiles[0]);
            const arrayBuffer = await newFiles[0].arrayBuffer();
            const pdf = await PDFDocument.load(arrayBuffer);

            setMetadata({
                title: pdf.getTitle() || '',
                author: pdf.getAuthor() || '',
                subject: pdf.getSubject() || '',
                keywords: pdf.getKeywords() || '',
                creator: pdf.getCreator() || '',
                producer: pdf.getProducer() || '',
            });
        }
    };

    const handleSave = async () => {
        if (!file) return;
        setProcessing(true);
        try {
            const arrayBuffer = await file.arrayBuffer();
            const pdf = await PDFDocument.load(arrayBuffer);

            if (metadata.title) pdf.setTitle(metadata.title);
            if (metadata.author) pdf.setAuthor(metadata.author);
            if (metadata.subject) pdf.setSubject(metadata.subject);
            if (metadata.keywords) pdf.setKeywords(metadata.keywords.split(',').map(k => k.trim()));
            if (metadata.creator) pdf.setCreator(metadata.creator);
            if (metadata.producer) pdf.setProducer(metadata.producer);

            const pdfBytes = await pdf.save();
            const blob = new Blob([pdfBytes as BlobPart], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = file.name;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        } catch (err) {
            console.error(err);
            alert("Error saving metadata");
        } finally {
            setProcessing(false);
        }
    };

    const inputStyle = {
        width: '100%',
        padding: '0.75rem',
        background: 'transparent',
        border: '1px solid rgba(255,255,255,0.2)',
        color: '#fff',
        fontFamily: "'Inter', sans-serif",
        fontSize: '0.9rem',
        marginBottom: '1rem',
    };

    const labelStyle = {
        display: 'block',
        fontSize: '0.7rem',
        letterSpacing: '0.15em',
        textTransform: 'uppercase' as const,
        color: 'rgba(255,255,255,0.5)',
        marginBottom: '0.25rem',
    };

    return (
        <div className="center-wrapper">
            <Link href="/" className="back-link">← Back</Link>

            <div className="hero-text">
                <h1 className="title">Edit Metadata</h1>
                <p className="subtitle">Edit PDF document properties</p>
            </div>

            <div className="w-full max-w-3xl">
                {!file ? (
                    <FileDropper onFilesSelected={handleFiles} accept="application/pdf" multiple={false} />
                ) : (
                    <div className="content-box" style={{ textAlign: 'left' }}>
                        <h2 style={{
                            fontFamily: "'Bebas Neue', sans-serif",
                            fontSize: '1.5rem',
                            letterSpacing: '0.1em',
                            marginBottom: '1.5rem',
                            textAlign: 'center',
                        }}>{file.name}</h2>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div>
                                <label style={labelStyle}>Title</label>
                                <input
                                    type="text"
                                    value={metadata.title}
                                    onChange={(e) => setMetadata({ ...metadata, title: e.target.value })}
                                    style={inputStyle}
                                />
                            </div>
                            <div>
                                <label style={labelStyle}>Author</label>
                                <input
                                    type="text"
                                    value={metadata.author}
                                    onChange={(e) => setMetadata({ ...metadata, author: e.target.value })}
                                    style={inputStyle}
                                />
                            </div>
                            <div>
                                <label style={labelStyle}>Subject</label>
                                <input
                                    type="text"
                                    value={metadata.subject}
                                    onChange={(e) => setMetadata({ ...metadata, subject: e.target.value })}
                                    style={inputStyle}
                                />
                            </div>
                            <div>
                                <label style={labelStyle}>Keywords (comma separated)</label>
                                <input
                                    type="text"
                                    value={metadata.keywords}
                                    onChange={(e) => setMetadata({ ...metadata, keywords: e.target.value })}
                                    style={inputStyle}
                                />
                            </div>
                            <div>
                                <label style={labelStyle}>Creator</label>
                                <input
                                    type="text"
                                    value={metadata.creator}
                                    onChange={(e) => setMetadata({ ...metadata, creator: e.target.value })}
                                    style={inputStyle}
                                />
                            </div>
                            <div>
                                <label style={labelStyle}>Producer</label>
                                <input
                                    type="text"
                                    value={metadata.producer}
                                    onChange={(e) => setMetadata({ ...metadata, producer: e.target.value })}
                                    style={inputStyle}
                                />
                            </div>
                        </div>

                        <div className="flex gap-4 justify-center" style={{ marginTop: '1.5rem' }}>
                            <button onClick={() => setFile(null)} className="btn btn-secondary">
                                <span>Cancel</span>
                            </button>
                            <button onClick={handleSave} disabled={processing} className="btn">
                                <span>{processing ? "Saving..." : "Save Metadata"}</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
