'use client'

import React, { useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf';
import { ArrowLeft, ArrowRight, FileText, Loader2, LoaderCircle, UploadCloud } from 'lucide-react';
import { toast } from 'sonner';

pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.mjs';


export default function PdfTextExtractor({ onSubmit, setStep, step }) {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleFileChange = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setContent(null);
    setError(null);
    setLoading(true);

    const fileReader = new FileReader();

    fileReader.onerror = () => {
      setLoading(false);
      setError('Failed to read file');
    };

    fileReader.onload = async () => {
      try {
        const typedArray = new Uint8Array(fileReader.result);
        const pdf = await pdfjsLib.getDocument(typedArray).promise;

        if (pdf.numPages === 0) {
          setError('PDF contains no pages');
          setLoading(false);
          return;
        }

        let fullText = '';
        const maxPages = Math.min(pdf.numPages, 50); // Limit for performance

        for (let pageNum = 1; pageNum <= maxPages; pageNum++) {
          const page = await pdf.getPage(pageNum);
          const content = await page.getTextContent();
          const strings = content.items.map(item => item.str);
          fullText += strings.join(' ') + '\n\n';
        }
 
        console.log(fullText);
        setContent(fullText);
      } catch (err) {
        setError('Failed to extract PDF content');
        // console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fileReader.readAsArrayBuffer(file);
  };

  const handlePdfSubmit = () => {
    onSubmit(content);
  }

  if (content) {
    toast("Resume uploaded successfully")
  }

  return (
    <div className="max-w-4xl mx-auto mt-10 px-8 py-8 rounded-2xl card shadow-2xl backdrop-blur-md bg-white/70 dark:bg-white/10 border-2 border-[var(--card-border)]">
      <form onSubmit={handlePdfSubmit}>
        <label htmlFor="file-upload"
          className="flex flex-col items-center justify-center gap-3 px-4 py-12 border-4 border-dashed border-[var(--accent)] text-[var(--accent)] font-semibold rounded-2xl cursor-pointer bg-white/40 dark:bg-white/10 hover:bg-[var(--accent)] hover:text-white transition-all duration-300 shadow-xl group relative animate-fadeIn"
        >
          <span className="absolute inset-0 rounded-2xl border-4 border-dashed border-transparent group-hover:border-[var(--accent-hover)] group-hover:animate-borderGlow pointer-events-none transition-all duration-300" />
          <UploadCloud className="w-16 h-16 group-hover:scale-110 group-hover:animate-bounce transition-transform duration-300" />
          <span className="text-lg font-bold tracking-wide">Upload Resume</span>
          <input id="file-upload" type="file" accept="application/pdf" className="hidden"
            onChange={handleFileChange}
          />
        </label>

        <div className="mt-16">
          {loading && (
            <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
              <LoaderCircle className="animate-spin w-5 h-5" />
              <span>Extracting content...</span>
            </div>
          )}

          {error && (
            <div className="text-red-600 mt-2">
              {error}
            </div>
          )}
        </div>

        {step && <div className="flex justify-between items-center mt-8">
          <button onClick={() => setStep(step - 1)} type="button" className="flex gap-1 items-center cursor-pointer hover:text-gray-800 text-[var(--accent)] text-sm font-bold px-4 py-2 rounded-full bg-white/60 dark:bg-white/10 shadow transition-all">
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
          <button disabled={loading}
            className="btn-accent px-8 py-3 rounded-full text-lg font-bold shadow-lg hover:scale-105 transition-all duration-300 flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed">
            {loading ? (
              <>
                <Loader2 className="animate-spin mr-2 w-5 h-5" />
                Loading
              </>
            ) : (
              "Next Step"
            )}
            {!loading ? <ArrowRight className="w-4 h-4" /> : <></>}
          </button>
        </div>}
      </form>
    </div>
  );
}


