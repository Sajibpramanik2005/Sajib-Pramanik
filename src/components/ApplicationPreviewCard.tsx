import { useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  FileText,
  Loader2,
  Upload,
} from 'lucide-react';
import type {
  ApplicationField,
  LanguageCode,
  OcrExtractedData,
  SchemeMatch,
} from '../shared/types';
import { UI_TRANSLATIONS } from '../i18n/translations';
import { generateFilledApplicationPdf } from '../utils/pdfGenerator';

interface ApplicationPreviewCardProps {
  language: LanguageCode;
  schemeMatch: SchemeMatch | null;
  ocrData: OcrExtractedData | null;
  docPreviewUrl: string | null;
  fields: ApplicationField[];
  districtNote: string;
  isScanning: boolean;
  onFieldChange: (key: string, value: string) => void;
  onUploadFile: (file: File) => void;
}

export function ApplicationPreviewCard({
  language,
  schemeMatch,
  ocrData,
  docPreviewUrl,
  fields,
  districtNote,
  isScanning,
  onFieldChange,
  onUploadFile,
}: ApplicationPreviewCardProps) {
  const t = UI_TRANSLATIONS[language];
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [showFullId, setShowFullId] = useState(false);

  const filledCount = fields.filter((f) => f.value.trim().length > 0).length;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUploadFile(file);
    }
    e.target.value = '';
  };

  const handleDownloadPdf = () => {
    const pdfFields = fields.map((f) => {
      if (f.key === 'id_number' && !showFullId && ocrData?.id_number_masked && f.value === ocrData.id_number) {
        return { ...f, value: ocrData.id_number_masked };
      }
      return f;
    });
    generateFilledApplicationPdf({
      schemeMatch,
      fields: pdfFields,
      ocrData,
      districtNote,
    });
  };

  return (
    <section
      aria-labelledby="app-preview-heading"
      className="bg-white border border-[#DCE1EB] rounded-2xl p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2
            id="app-preview-heading"
            className="text-lg font-display font-bold text-[#132043]"
          >
            {t.ocrCardTitle}
          </h2>
          <p className="text-sm text-[#475569] mt-0.5">
            {schemeMatch?.scheme_name || t.ocrVerifiedFields}
          </p>
        </div>

        <button
          type="button"
          disabled={isScanning}
          onClick={() => fileInputRef.current?.click()}
          className="min-h-[44px] px-4 rounded-xl bg-[#132043] hover:bg-[#1E3266] text-white text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
        >
          {isScanning ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>{t.scanningDocLabel}</span>
            </>
          ) : (
            <>
              <Camera className="w-4 h-4" aria-hidden="true" />
              <span>{t.ocrUploadButton}</span>
            </>
          )}
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          capture="environment"
          onChange={handleFileChange}
          className="sr-only"
          aria-label={t.ocrUploadButton}
        />
      </div>

      {/* Scanned Document Summary Strip */}
      {ocrData ? (
        <div className="bg-[#ECFDF5] border border-[#A7F3D0] rounded-xl p-4 flex items-start gap-3.5">
          {docPreviewUrl ? (
            <img
              src={docPreviewUrl}
              alt={ocrData.document_type}
              className="w-16 h-12 rounded-lg object-cover border border-[#A7F3D0] shrink-0"
            />
          ) : (
            <div className="w-12 h-12 rounded-lg bg-[#047857] text-white flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" aria-hidden="true" />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 text-sm font-bold text-[#065F46]">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{ocrData.document_type}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">
                {filledCount}/{fields.length}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#065F46] mt-1 leading-relaxed">
              {ocrData.confidence_note}
            </p>
          </div>
        </div>
      ) : (
        <div
          onClick={() => !isScanning && fileInputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if ((e.key === 'Enter' || e.key === ' ') && !isScanning) {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          className="border-2 border-dashed border-[#CBD5E1] hover:border-[#132043] bg-[#FAF9F6] rounded-xl p-5 text-center space-y-2 transition-colors cursor-pointer"
        >
          <div className="w-11 h-11 rounded-full bg-[#EDEFF5] text-[#132043] mx-auto flex items-center justify-center">
            <Upload className="w-5 h-5" aria-hidden="true" />
          </div>
          <p className="text-sm font-medium text-[#132043] max-w-md mx-auto">
            {t.ocrCardEmpty}
          </p>
          <p className="text-xs text-[#64748B]">{t.ocrTakePhotoHint}</p>
        </div>
      )}

      {/* Editable Form Fields */}
      <div className="space-y-3.5">
        {fields.map((field) => {
          const isIdField = field.key === 'id_number';
          const isEmpty = !field.value.trim();
          const displayedValue =
            isIdField && !showFullId && ocrData?.id_number && field.value === ocrData.id_number
              ? ocrData.id_number_masked
              : field.value;

          return (
            <div key={field.key} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor={`haqdar-field-${field.key}`}
                  className="text-sm font-semibold text-[#132043]"
                >
                  {field.label}
                </label>

                <div className="flex items-center gap-2 text-xs">
                  {isEmpty && field.required && (
                    <span className="font-semibold text-[#9A3412]">
                      {t.ocrMissingFieldTag}
                    </span>
                  )}
                  {isIdField && field.value.trim() && (
                    <button
                      type="button"
                      onClick={() => setShowFullId((prev) => !prev)}
                      className="text-[#132043] hover:underline flex items-center gap-1 font-medium cursor-pointer"
                    >
                      {showFullId ? (
                        <>
                          <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Mask</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Show</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>

              <input
                id={`haqdar-field-${field.key}`}
                type="text"
                value={displayedValue}
                onChange={(e) => {
                  if (isIdField && !showFullId) {
                    setShowFullId(true);
                  }
                  onFieldChange(field.key, e.target.value);
                }}
                placeholder={field.label}
                className={`w-full min-h-[48px] px-3.5 rounded-xl border text-sm sm:text-base text-[#132043] transition-colors ${
                  isEmpty && field.required
                    ? 'border-[#FDBA74] bg-[#FFFBEB] placeholder:text-[#9A3412]/60'
                    : 'border-[#CBD5E1] bg-white placeholder:text-[#94A3B8]'
                } focus:border-[#132043]`}
              />
            </div>
          );
        })}
      </div>

      {/* Primary Download Filled Form CTA */}
      <button
        type="button"
        onClick={handleDownloadPdf}
        className="w-full min-h-[52px] px-5 rounded-xl bg-[#047857] hover:bg-[#065F46] text-white text-base font-bold flex items-center justify-center gap-2.5 shadow-sm transition-colors cursor-pointer"
      >
        <Download className="w-5 h-5 shrink-0" aria-hidden="true" />
        <span>{t.downloadFilledPdf}</span>
      </button>
    </section>
  );
}
