"use client";

import { useState } from "react";

export default function FileDropper({ onFilesSelected, accept, multiple = false }: { onFilesSelected: (files: File[]) => void, accept?: string, multiple?: boolean }) {
    const [isDragOver, setIsDragOver] = useState(false);

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            onFilesSelected(Array.from(e.dataTransfer.files));
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            onFilesSelected(Array.from(e.target.files));
        }
    };

    return (
        <div
            className={`w-full flex flex-col items-center justify-center transition-all`}
            style={{
                height: '320px',
                padding: '3rem',
                border: isDragOver ? '1px solid #fff' : '1px solid rgba(255, 255, 255, 0.1)',
                background: isDragOver ? 'rgba(255, 255, 255, 0.05)' : 'transparent',
                cursor: 'pointer',
            }}
            onDrop={handleDrop}
            onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
            onDragLeave={() => setIsDragOver(false)}
        >
            <div style={{ textAlign: 'center' }}>
                <h3 style={{
                    fontFamily: "'Bebas Neue', sans-serif",
                    fontSize: '1.75rem',
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    color: isDragOver ? '#fff' : 'rgba(255, 255, 255, 0.6)',
                    marginBottom: '2rem',
                    transition: 'color 0.3s ease',
                }}>
                    {isDragOver ? "Release to Upload" : "Drop Files Here"}
                </h3>
                <p style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: '0.7rem',
                    letterSpacing: '0.2em',
                    textTransform: 'uppercase',
                    color: 'rgba(255, 255, 255, 0.3)',
                    marginBottom: '2rem',
                }}>
                    or
                </p>
                <label className="btn" style={{ cursor: 'pointer' }}>
                    <span>{multiple ? "Select Files" : "Select File"}</span>
                    <input
                        type="file"
                        style={{ display: 'none' }}
                        accept={accept}
                        multiple={multiple}
                        onChange={handleChange}
                    />
                </label>
            </div>
        </div>
    );
}
