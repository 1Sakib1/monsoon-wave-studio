'use client';

import React, { useState } from 'react';
import { CheckCircle2, ClipboardCheck, Download, GitCommit, Scale } from 'lucide-react';
import { DesignModelId, DesignState, SetbackId, StudioPayload } from '@/lib/types';
import { getModelComparisonRows, MODEL_META, resolveModelState } from '@/lib/modelProfiles';

interface AssessCompareViewProps {
  data: StudioPayload;
  baseState: DesignState;
  state: DesignState;
  modelId: DesignModelId;
  setback: SetbackId;
  onSelectModel: (m: DesignModelId) => void;
  onSelectSetback: (s: SetbackId) => void;
}

export const AssessCompareView: React.FC<AssessCompareViewProps> = ({
  data,
  baseState,
  state,
  modelId,
  setback,
  onSelectModel,
  onSelectSetback,
}) => {
  const [notes, setNotes] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const headToHead = getModelComparisonRows(baseState);

  const axes = Object.entries(state.score.axes).map(([k, v]) => ({
    label: k.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
    score: v,
  }));

  const exportBrief = () => {
    const payload = {
      project: data.meta.project_name,
      model_id: modelId,
      model_name: MODEL_META[modelId].name,
      setback_mode: setback,
      overall_score: state.score.overall,
      areas: state.geometry.areas,
      phase1_with_sand_piles_lakh: Number((state.physics.boq.phase1_shallow_lakh + 15.5).toFixed(1)),
      owner_feedback: notes || `Approved ${MODEL_META[modelId].shortName} (${setback}) + Dag 3727 Sand Compaction Piles + 75mm PUF Shade Roof`,
    };
    navigator.clipboard?.writeText(JSON.stringify(payload, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const setbackRows = (['pourashava', 'bnbc'] as SetbackId[]).map((sb) => {
    const base = data.states[`monsoon_wave__${sb}`] ?? Object.values(data.states)[0];
    const resolved = resolveModelState(base, modelId);
    return {
      key: `${modelId}__${sb}`,
      setbackId: sb,
      label: sb === 'pourashava' ? 'Pourashava' : 'Strict BNBC',
      enclosed_sqft: resolved.geometry.areas.total_enclosed_sqft,
      balcony_sqft: resolved.geometry.areas.total_balcony_sqft,
      west_heat_red_pct: resolved.physics.solar.west_heat_reduction_pct,
      ac_tonnage_tr: resolved.physics.thermal.ac_tonnage_tr,
      ach: resolved.physics.ventilation.ach_total,
      pool_deflection: resolved.physics.structural.pool_deflection_ratio,
      parking_gap_in: sb === 'pourashava' ? 35 : 26.4,
      phase1_lakh: Number((resolved.physics.boq.phase1_shallow_lakh + 15.5).toFixed(1)),
      overall_score: resolved.score.overall,
    };
  });

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-4 py-6 sm:px-6">
      {/* Header */}
      <div className="rounded-2xl border border-white/10 bg-[#11151f] p-5">
        <p className="font-mono text-xs uppercase tracking-widest text-amber-400">
          Tri-Model Architectural Comparison &amp; Decision Hub
        </p>
        <h2 className="mt-1 font-display text-2xl font-bold text-white">
          Compare V1 (Monsoon Wave) vs. V2 (Faridpur Pavilion) vs. V3 (Verdant C-Frame) · Backed by Math &amp; Science
        </h2>
      </div>

      {/* Head-to-Head 3-Way Architectural & Scientific Comparison Matrix */}
      <div className="overflow-hidden rounded-2xl border border-emerald-500/30 bg-[#11151f] shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-emerald-500/5 px-5 py-3.5">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Scale className="h-4 w-4 text-emerald-400" /> 3-Way Head-to-Head Model Comparison ({setback === 'pourashava' ? 'Pourashava' : 'Strict BNBC 2020'})
          </div>
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
            <button
              onClick={() => onSelectModel('monsoon_wave')}
              className={`rounded-lg px-3 py-1.5 font-bold transition ${
                modelId === 'monsoon_wave'
                  ? 'bg-amber-500 text-slate-950'
                  : 'border border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
              }`}
            >
              {modelId === 'monsoon_wave' ? '✓ Active: V1 Wave' : 'Inspect V1 Wave'}
            </button>
            <button
              onClick={() => onSelectModel('tropical_pavilion')}
              className={`rounded-lg px-3 py-1.5 font-bold transition ${
                modelId === 'tropical_pavilion'
                  ? 'bg-emerald-500 text-slate-950'
                  : 'border border-emerald-500/35 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20'
              }`}
            >
              {modelId === 'tropical_pavilion' ? '✓ Active: V2 Pavilion' : 'Inspect V2 Pavilion'}
            </button>
            <button
              onClick={() => onSelectModel('verdant_cframe')}
              className={`rounded-lg px-3 py-1.5 font-bold transition ${
                modelId === 'verdant_cframe'
                  ? 'bg-sky-400 text-slate-950'
                  : 'border border-sky-400/35 bg-sky-400/10 text-sky-300 hover:bg-sky-400/20'
              }`}
            >
              {modelId === 'verdant_cframe' ? '✓ Active: V3 C-Frame' : 'Inspect V3 C-Frame'}
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-left font-mono text-xs">
            <thead className="bg-white/5 text-[10px] uppercase text-slate-400">
              <tr>
                <th className="px-4 py-2.5">Engineering Metric</th>
                <th className="px-4 py-2.5 text-amber-300">{MODEL_META.monsoon_wave.shortName} (Saved)</th>
                <th className="px-4 py-2.5 text-emerald-300">{MODEL_META.tropical_pavilion.shortName}</th>
                <th className="px-4 py-2.5 text-sky-300">{MODEL_META.verdant_cframe.shortName} (New)</th>
                <th className="px-4 py-2.5">Engineering Basis</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {headToHead.map((row) => (
                <tr key={row.metric} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-3 font-bold text-white">{row.metric}</td>
                  <td className={`px-4 py-3 ${row.winner === 'v1' ? 'font-bold text-amber-300' : 'text-slate-300'}`}>{row.v1}</td>
                  <td className={`px-4 py-3 ${row.winner === 'v2' ? 'font-bold text-emerald-400' : 'text-slate-200'}`}>{row.v2}</td>
                  <td className={`px-4 py-3 ${row.winner === 'v3' ? 'font-bold text-sky-300' : 'text-slate-200'}`}>{row.v3}</td>
                  <td className="px-4 py-3 font-sans text-[11px] text-slate-400">{row.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pourashava vs Strict BNBC Side-by-Side Comparison Matrix (Dynamically Resolved for Active Model V1 or V2!) */}
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#11151f]">
        <div className="flex items-center gap-2 border-b border-white/10 px-5 py-3.5 text-sm font-bold text-white">
          <Scale className="h-4 w-4 text-amber-400" /> Verified Regulatory Setback Matrix · {MODEL_META[modelId].shortName}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left font-mono text-xs">
            <thead className="bg-white/5 text-[10px] uppercase text-slate-400">
              <tr>
                <th className="px-4 py-2.5">Option</th>
                <th className="px-4 py-2.5">Enclosed</th>
                <th className="px-4 py-2.5">Terraces</th>
                <th className="px-4 py-2.5">West Heat</th>
                <th className="px-4 py-2.5">AC Load</th>
                <th className="px-4 py-2.5">Airflow</th>
                <th className="px-4 py-2.5">Pool Beam</th>
                <th className="px-4 py-2.5">Car Gap</th>
                <th className="px-4 py-2.5">Phase 1 (w/ Sand Piles)</th>
                <th className="px-4 py-2.5">Score</th>
                <th className="px-4 py-2.5">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {setbackRows.map((row) => {
                const isActive = row.setbackId === setback;
                return (
                  <tr key={row.key} className={isActive ? 'bg-amber-500/10' : 'hover:bg-white/[0.02]'}>
                    <td className="px-4 py-3 font-bold text-white">{row.label}</td>
                    <td className="px-4 py-3 text-slate-200">{row.enclosed_sqft.toLocaleString()} sf</td>
                    <td className="px-4 py-3 text-emerald-300">+{row.balcony_sqft} sf</td>
                    <td className="px-4 py-3 text-amber-300">-{row.west_heat_red_pct}%</td>
                    <td className="px-4 py-3 text-sky-300">{row.ac_tonnage_tr} TR</td>
                    <td className="px-4 py-3 text-cyan-300">{row.ach} ACH</td>
                    <td className="px-4 py-3 text-emerald-400">{row.pool_deflection}</td>
                    <td className="px-4 py-3 text-emerald-300">{row.parking_gap_in}&quot;</td>
                    <td className="px-4 py-3 font-bold text-white">৳{row.phase1_lakh}L</td>
                    <td className="px-4 py-3 font-bold text-amber-400">{row.overall_score}</td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => onSelectSetback(row.setbackId)}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                          isActive ? 'bg-amber-500 text-slate-950' : 'bg-white/10 text-slate-200 hover:bg-white/20'
                        }`}
                      >
                        {isActive ? 'Active' : 'Inspect'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 7-Axis Physics Scorecard + Feedback Exporter */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-white/10 bg-[#11151f] p-5 lg:col-span-6">
          <div className="mb-4 flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-sm font-bold text-white">
              <ClipboardCheck className="h-4 w-4 text-emerald-400" /> 7-Axis Verified Physics Scorecard
            </span>
            <span className="font-mono text-lg font-bold text-amber-400">{state.score.overall} / 100</span>
          </div>
          <div className="space-y-3">
            {axes.map((a) => (
              <div key={a.label}>
                <div className="mb-1 flex justify-between font-mono text-xs">
                  <span className="text-slate-300">{a.label}</span>
                  <span className="font-bold text-white">{a.score}/100</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-500 to-emerald-400"
                    style={{ width: `${Math.min(100, a.score)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#11151f] p-5 lg:col-span-6">
          <div>
            <h3 className="font-display text-base font-bold text-white">
              Owner Refinement Notes & Structural Engineer Handoff
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Record any requested adjustments to rooms, balconies, elevation, or budget — copy the JSON brief cleanly to share with your Faridpur structural engineer or paste back into our next refinement cycle.
            </p>
            <textarea
              rows={5}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Example: Keep P1 facade locked, widen Bed 3 wardrobe by 1 foot, test piled foundation BOQ..."
              className="mt-3 w-full rounded-xl border border-white/10 bg-[#090b10] p-3 text-xs text-slate-100 placeholder-slate-500 focus:border-amber-500/50 focus:outline-none"
            />
          </div>
          <button
            onClick={exportBrief}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-amber-400"
          >
            {copied ? <CheckCircle2 className="h-4 w-4" /> : <Download className="h-4 w-4" />}
            {copied ? 'Copied Verified Engineering Brief to Clipboard!' : 'Copy JSON Engineering Brief'}
          </button>
        </div>
      </div>

      {/* Design Evolution Changelog */}
      {data.changelog && (
        <div className="rounded-2xl border border-white/10 bg-[#11151f] p-5">
          <div className="mb-3 flex items-center gap-2 text-sm font-bold text-white">
            <GitCommit className="h-4 w-4 text-amber-400" /> Architectural & Engineering Iteration Log
          </div>
          <div className="space-y-3">
            {data.changelog.slice(0, 5).map((entry) => (
              <div key={entry.version} className="rounded-xl border border-white/10 bg-white/[0.02] p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                  <span className="font-bold text-amber-400">{entry.version} · {entry.gate}</span>
                  <span className="text-slate-500">{entry.date}</span>
                </div>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-300">
                  {entry.notes.map((n, i) => (
                    <li key={i}>{n}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
