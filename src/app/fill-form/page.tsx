"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import FileDropper from "@/components/FileDropper";
import { PDFDocument } from 'pdf-lib';

interface FormField {
    name: string;
    type: string;
    value: string;
}

export default function FillForm() {
    const [file, setFile] = useState<File | null>(null);
    const [fields, setFields] = useState<FormField[]>([]);
    const [processing, setProcessing] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleFiles = async (newFiles: File[]) => {
        if (newFiles.length > 0 && newFiles[0].type === 'application/pdf') {
            setFile(newFiles[0]);
            setLoading(true);

            try {
                const arrayBuffer = await newFiles[0].arrayBuffer();
                const pdf = await PDFDocument.load(arrayBuffer);
                const form = pdf.getForm();
                const formFields = form.getFields();

                const extractedFields: FormField[] = formFields.map(field => ({
                    name: field.getName(),
                    type: field.constructor.name,
                    value: '',
                }));

                setFields(extractedFields);
            } catch (err) {
                console.error(err);
                setFields([]);
            } finally {
                setLoading(false);
            }
        }
    };

    const updateFieldValue = (index: number, value: string) => {
        const newFields = [...fields];
        newFields[index].value = value;
        setFields(newFields);
    };

    const handleFill = async () => {
        if (!file) return;
        setProcessing(true);

        try {
            const arrayBuffer = await file.arrayBuffer();
            const pdf = await PDFDocument.load(arrayBuffer);
            const form = pdf.getForm();

            for (const field of fields) {
                if (!field.value) continue;

                try {
                    if (field.type === 'PDFTextField') {
                        const textField = form.getTextField(field.name);
                        textField.setText(field.value);
                    } else if (field.type === 'PDFCheckBox') {
                        const checkBox = form.getCheckBox(field.name);
                        if (field.value.toLowerCase() === 'true' || field.value === '1') {
                            checkBox.check();
                        } else {
                            checkBox.uncheck();
                        }
                    } else if (field.type === 'PDFDropdown') {
                        const dropdown = form.getDropdown(field.name);
                        dropdown.select(field.value);
                    } else if (field.type === 'PDFRadioGroup') {
                        const radioGroup = form.getRadioGroup(field.name);
                        radioGroup.select(field.value);
                    }
                } catch (e) {
                    console.warn(`Could not fill field ${field.name}:`, e);
                }
            }

            const pdfBytes = await pdf.save();
            const blob = new Blob([pdfBytes as BlobPart], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `FILLED-${file.name}`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        } catch (err) {
            console.error(err);
            alert("Error filling form");
        } finally {
            setProcessing(false);
        }
    };

    return (
        <div className="center-wrapper">
            <Link href="/" className="back-link">← Back</Link>

            <div className="hero-text">
                <h1 className="title">Fill Form</h1>
                <p className="subtitle">Fill PDF form fields</p>
            </div>

            <div className="w-full max-w-3xl">
                {!file ? (
                    <FileDropper onFilesSelected={handleFiles} accept="application/pdf" multiple={false} />
                ) : loading ? (
                    <div className="content-box">
                        <p style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.5rem', letterSpacing: '0.1em' }}>
                            Loading form fields...
                        </p>
                    </div>
                ) : (
                    <div className="content-box">
                        <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.5rem', letterSpacing: '0.1em', marginBottom: '1rem' }}>
                            {file.name}
                        </h2>

                        {fields.length === 0 ? (
                            <p style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.6)', marginBottom: '1.5rem' }}>
                                No fillable form fields found in this PDF.
                            </p>
                        ) : (
                            <>
                                <p style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.5)', marginBottom: '1rem' }}>
                                    {fields.length} form field(s) found
                                </p>

                                <div style={{ maxHeight: '300px', overflow: 'auto', marginBottom: '1.5rem' }}>
                                    {fields.map((field, i) => (
                                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.75rem', padding: '0.5rem', background: 'rgba(255,255,255,0.05)' }}>
                                            <div style={{ flex: 1 }}>
                                                <label style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.6)', display: 'block' }}>
                                                    {field.name} <span style={{ color: 'rgba(255,255,255,0.3)' }}>({field.type.replace('PDF', '')})</span>
                                                </label>
                                                <input
                                                    type={field.type === 'PDFCheckBox' ? 'checkbox' : 'text'}
                                                    value={field.value}
                                                    onChange={(e) => updateFieldValue(i, field.type === 'PDFCheckBox' ? String(e.target.checked) : e.target.value)}
                                                    placeholder={field.type === 'PDFCheckBox' ? '' : 'Enter value...'}
                                                    style={{
                                                        width: '100%',
                                                        padding: '0.5rem',
                                                        background: 'transparent',
                                                        border: '1px solid rgba(255,255,255,0.2)',
                                                        color: '#fff',
                                                        fontSize: '0.85rem',
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </>
                        )}

                        <div className="flex gap-4 justify-center">
                            <button onClick={() => { setFile(null); setFields([]); }} className="btn btn-secondary">
                                <span>Cancel</span>
                            </button>
                            <button onClick={handleFill} disabled={processing || fields.length === 0} className="btn">
                                <span>{processing ? "Filling..." : "Fill & Download"}</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
