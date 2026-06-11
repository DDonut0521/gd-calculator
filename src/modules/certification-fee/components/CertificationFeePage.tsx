import { useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { CertificationFeeForm } from "./CertificationFeeForm";
import { CertificationFeeQuote } from "./CertificationFeeQuote";
import { CertificationFeeResult } from "./CertificationFeeResult";
import { calculateCertificationFee } from "../logic/calculateCertificationFee";
import { downloadQuotePdf } from "../logic/downloadQuotePdf";
import type { CertificationFeeInput } from "../types/certificationFee.types";

const defaultInput: CertificationFeeInput = {
  areaPing: 30,
  extraAirQualityPoints: 0,
  extraLightInspectionPoints: 0,
  projectType: "residential",
  siteCity: "taipei",
};

export function CertificationFeePage() {
  const [input, setInput] = useState<CertificationFeeInput>(defaultInput);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [quoteDate, setQuoteDate] = useState(() => new Date());
  const quoteRef = useRef<HTMLDivElement>(null);
  const result = useMemo(() => calculateCertificationFee(input), [input]);

  function updateInput<Key extends keyof CertificationFeeInput>(
    key: Key,
    value: CertificationFeeInput[Key],
  ) {
    setInput((currentInput) => ({
      ...currentInput,
      [key]: value,
    }));
  }

  async function handleDownloadPdf() {
    if (!quoteRef.current) {
      return;
    }

    setIsDownloadingPdf(true);
    const downloadDate = new Date();
    flushSync(() => setQuoteDate(downloadDate));

    try {
      await downloadQuotePdf(quoteRef.current, downloadDate);
    } finally {
      setIsDownloadingPdf(false);
    }
  }

  return (
    <div className="mx-auto grid max-w-7xl gap-5">
      <div>
        <p className="text-sm font-medium text-emerald-700">
          GD綠裝修認證
        </p>
        <h2 className="mt-1 text-2xl font-semibold text-gray-950">
          GD綠裝修認證費用試算
        </h2>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(320px,420px)_minmax(0,1fr)]">
        <CertificationFeeForm onChange={updateInput} value={input} />
        <CertificationFeeResult
          isDownloadingPdf={isDownloadingPdf}
          onDownloadPdf={handleDownloadPdf}
          result={result}
        />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-[-10000px] top-0"
      >
        <div ref={quoteRef}>
          <CertificationFeeQuote
            input={input}
            quoteDate={quoteDate}
            result={result}
          />
        </div>
      </div>
    </div>
  );
}
