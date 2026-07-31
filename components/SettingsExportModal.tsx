'use client';

import React, { useRef } from 'react';
import { Download, Upload, X, Shield, FileJson, CheckCircle2, RefreshCw } from 'lucide-react';
import { RiskSettings, PriceTarget } from '@/lib/types';
import { toast } from '@/lib/toast';

interface SettingsExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  riskSettings: RiskSettings;
  priceTargets: PriceTarget[];
  theme: 'dark' | 'light';
  activeAccountId: string;
  onImportConfig: (config: {
    riskSettings?: RiskSettings;
    priceTargets?: PriceTarget[];
    theme?: 'dark' | 'light';
    activeAccountId?: string;
  }) => void;
}

export function SettingsExportModal({
  isOpen,
  onClose,
  riskSettings,
  priceTargets,
  theme,
  activeAccountId,
  onImportConfig,
}: SettingsExportModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const handleExportJSON = () => {
    const payload = {
      app: 'NZ Trading Pro Dashboard',
      version: '2.5.0',
      exportedAt: new Date().toISOString(),
      theme,
      activeAccountId,
      riskSettings,
      priceTargets,
    };

    const jsonStr = JSON.stringify(payload, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `nz_dashboard_config_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast('تم تصدير ملف إعدادات المنصة والمخاطر بنجاح!');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (!parsed || (typeof parsed !== 'object')) {
          throw new Error('ملف التكوين غير صالح');
        }

        onImportConfig({
          riskSettings: parsed.riskSettings,
          priceTargets: parsed.priceTargets,
          theme: parsed.theme,
          activeAccountId: parsed.activeAccountId,
        });

        toast('تم استيراد واستعادة إعدادات المنصة بنجاح!');
        onClose();
      } catch (err: any) {
        toast(`فشل استيراد الإعدادات: ${err.message || 'الملف غير مدعوم'}`, 'err');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="fixed inset-0 z-[10002] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-[#101624] border border-cyan-500/40 rounded-lg shadow-2xl p-6 space-y-5 animate-in fade-in zoom-in-95">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-4">
            <div className="p-4 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <FileJson className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-100 text-base">
                حفظ وتصدير / استيراد الإعدادات (Export & Import Config)
              </h3>
              <p className="text-xs text-slate-400">
                احفظ نسخاً احتياطية من إعدادات المخاطرة والتنبيهات المخصصة على جهازك المحلي
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Summary Card */}
        <div className="p-4 rounded-lg bg-[#151C2E] border border-white/5 space-y-2 text-xs">
          <span className="font-semibold text-slate-200 block">العناصر المضمنة في ملف التهيئة:</span>
          <div className="grid grid-cols-2 gap-2 text-slate-400 font-mono text-[11px]">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
              <span>إعدادات حدود الخسارة والمخاطرة</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
              <span>أهداف وتنبيهات الأسعار ({priceTargets.length})</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
              <span>المظهر والتنسيق المفضل ({theme})</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
              <span>الحساب المباشر المختار</span>
            </div>
          </div>
        </div>

        {/* Actions Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Export Button */}
          <button
            onClick={handleExportJSON}
            className="p-4 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs shadow-lg shadow-cyan-600/30 cursor-pointer flex flex-col items-center justify-center gap-2 transition-all hover:scale-[1.02]"
          >
            <Download className="w-6 h-6" />
            <span>تصدير ملف الإعدادات (.JSON)</span>
          </button>

          {/* Import Button */}
          <button
            onClick={() => fileInputRef.current?.click()}
            className="p-4 rounded-lg bg-[#151C2E] hover:bg-white/10 border border-cyan-500/30 text-cyan-300 font-semibold text-xs shadow-lg cursor-pointer flex flex-col items-center justify-center gap-2 transition-all hover:scale-[1.02]"
          >
            <Upload className="w-6 h-6 text-cyan-400" />
            <span>استيراد ملف إعدادات من الجهاز</span>
          </button>

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".json"
            className="hidden"
          />
        </div>

        <p className="text-[11px] text-slate-500 text-center">
          ملاحظة: يمكنك نقل ملف الإعدادات واستيراده بسهولة في أي متصفح أو جهاز آخر لاستعادة ضبط الداشبورد فوراً.
        </p>
      </div>
    </div>
  );
}
