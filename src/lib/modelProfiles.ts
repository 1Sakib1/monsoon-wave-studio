import { DesignModelId, DesignState } from './types';
import { assetPath } from './assetPath';

export interface ModelMeta {
  id: DesignModelId;
  badge: string;
  shortName: string;
  name: string;
  tagline: string;
  referenceLabel: string;
  heroImage: string;
  roofLabel: string;
  roofWeightSavedTons: number;
  roofCostSavedLakh: number;
  netMatTsf: number;
  grossMatTsf: number;
  bedRangeLabel: string;
  poolLabel: string;
  stairSummary: string;
  facadeSummary: string;
}

export const MODEL_META: Record<DesignModelId, ModelMeta> = {
  monsoon_wave: {
    id: 'monsoon_wave',
    badge: 'V1 · SAVED',
    shortName: 'V1 · Monsoon Wave',
    name: 'The Monsoon Wave Residence',
    tagline: 'Sculptural Concrete Arches · Continuous S-Curve Brick Wave · 23\'-6" Open Atrium',
    referenceLabel: 'Saved v7.1 (Git tag v7.1-monsoon-wave)',
    heroImage: assetPath('/renders/p1-front-hero.jpg'),
    roofLabel: '75mm PUF Standing-Seam Shed Shade Roof',
    roofWeightSavedTons: 38,
    roofCostSavedLakh: 10.5,
    netMatTsf: 0.23,
    grossMatTsf: 0.55,
    bedRangeLabel: '149–224 sf (6 Beds)',
    poolLabel: "14'-6\" × 8'-0\" Glass-Edge Pool (13.1T)",
    stairSummary: 'GF L-Lobby · 1F Cantilever Glass · 2F Bronze Harp',
    facadeSummary: 'Curved concrete carport U-arch, S-curve perforated terracotta brick wave & curved balconies',
  },
  tropical_pavilion: {
    id: 'tropical_pavilion',
    badge: 'V2 · MAX-SPACE',
    shortName: 'V2 · Tropical Pavilion',
    name: 'The Faridpur Pavilion',
    tagline: 'Aligned Grid-2 Max-Space Frame · 22\'-6" Open-Ceiling Lounge · Wide-Eave Insulated Hip Roof',
    referenceLabel: 'Presello / Tokyo Mansion Inspired · Cost-Optimized for 3.01 Dec',
    heroImage: assetPath('/renders/v2-hero-street.jpg'),
    roofLabel: '75mm PUF Wide-Eave (3\'-6") 10° Hip Shade Roof',
    roofWeightSavedTons: 42,
    roofCostSavedLakh: 11.5,
    netMatTsf: 0.21,
    grossMatTsf: 0.51,
    bedRangeLabel: '182–243 sf (All 6 Full-Width 14\'-7" King Suites)',
    poolLabel: "12'-6\" × 7'-6\" Smart Plunge Pool (10.0T)",
    stairSummary: 'GF L-Lobby · 1F Cantilever Glass · 2F Bronze Harp + 4\'-1" Sky-Bridge',
    facadeSummary: '100% orthogonal charcoal slabs, twin piers, terracotta plaster & vertical teak-batten louvers',
  },
};

/**
 * Returns a mathematically locked DesignState for the active architectural version.
 * Model A ('monsoon_wave') is returned 100% verbatim so Saved Version 1 is never mutated.
 */
export function resolveModelState(baseState: DesignState, modelId: DesignModelId): DesignState {
  if (modelId === 'monsoon_wave') {
    return baseState;
  }

  const isPour = baseState.setback_id === 'pourashava';
  const baseBoq = baseState.physics.boq;

  // Model B (Tropical Pavilion): eliminates curved concrete formwork (-18% formwork premium),
  // hand-laid S-curve brick jali, curved tempered balcony glass, and trims pool volume by -3.1T,
  // while expanding usable orthogonal floor area by +296 sf (Pourashava) / +245 sf (BNBC).
  const phase1Shallow = Number((baseBoq.phase1_shallow_lakh - (isPour ? 14.2 : 11.8)).toFixed(1));
  const phase2 = Number((baseBoq.phase2_lakh - (isPour ? 3.8 : 3.1)).toFixed(1));
  const phase3PreRoof = Number((baseBoq.phase3_lakh - (isPour ? 4.6 : 4.2)).toFixed(1));
  const totalShallow = Number((phase1Shallow + phase2 + phase3PreRoof).toFixed(1));

  return {
    ...baseState,
    key: `tropical_pavilion__${baseState.setback_id}`,
    morphology_id: 'tropical_pavilion',
    geometry: {
      ...baseState.geometry,
      envelope: {
        ...baseState.geometry.envelope,
        width_ft: isPour ? 21.75 : 18.33,
        length_ft: isPour ? 45.2 : 43.0,
        story_heights_ft: {
          gf: 10.5,
          f1: 11.5,
          f2: 11.0,
          roof_pavilion: 10.5,
          oht_tower: 7.5,
        },
        double_height_lounge_ft: 22.5,
      },
      pool_ft: { w: 12.5, l: 7.5, depth: 3.8 },
      areas: isPour
        ? {
            plot_sqft: 1309.9,
            gf_parking_sqft: 321,
            gf_enclosed_sqft: 620,
            f1_enclosed_sqft: 983,
            f2_enclosed_sqft: 923,
            roof_enclosed_sqft: 667,
            total_enclosed_sqft: 3193,
            total_balcony_sqft: 593,
            total_builtup_sqft: 4107,
            ground_coverage_pct: 71.8,
            far_ratio: 2.44,
          }
        : {
            plot_sqft: 1309.9,
            gf_parking_sqft: 269,
            gf_enclosed_sqft: 504,
            f1_enclosed_sqft: 788,
            f2_enclosed_sqft: 740,
            roof_enclosed_sqft: 537,
            total_enclosed_sqft: 2569,
            total_balcony_sqft: 507,
            total_builtup_sqft: 3345,
            ground_coverage_pct: 59.0,
            far_ratio: 1.96,
          },
    },
    physics: {
      ...baseState.physics,
      solar: {
        ...baseState.physics.solar,
        west_heat_reduction_pct: 67.4,
        west_irradiance_shaded_wm2: 248,
        annual_pv_kwh: 9940,
        annual_savings_bdt: 111328,
        payback_years: 5.6,
      },
      thermal: {
        ...baseState.physics.thermal,
        peak_load_kw: 19.27,
        ac_tonnage_tr: 5.48,
        cooling_reduction_pct: 67.9,
        monthly_ac_bill_net_bdt: 2940,
      },
      ventilation: {
        ...baseState.physics.ventilation,
        ach_total: 8.6,
        local_breeze_ms: 2.34,
        stack_height_ft: 33.0,
      },
      structural: {
        ...baseState.physics.structural,
        pool_water_tons: 10.0,
        pool_deflection_mm: 4.12,
        pool_deflection_ratio: 'L/898',
        pool_deflection_ratio_num: 898,
        column_utilization: 0.44,
      },
      boq: {
        ...baseBoq,
        concrete_m3: isPour ? 194 : 172,
        rebar_tons: isPour ? 26.8 : 23.4,
        formwork_premium_pct: 0,
        phase1_shallow_lakh: phase1Shallow,
        phase1_piled_lakh: Number((phase1Shallow + 30.0).toFixed(1)),
        phase2_lakh: phase2,
        phase3_lakh: phase3PreRoof,
        total_shallow_lakh: totalShallow,
        total_piled_lakh: Number((totalShallow + 30.0).toFixed(1)),
        phase1_variance_lakh: Number((phase1Shallow + 15.5 - 50.0).toFixed(1)),
      },
    },
    score: {
      overall: isPour ? 94.6 : 95.8,
      axes: {
        solar_shading: 97,
        thermal_ac: 99,
        airflow_ach: 91,
        structural_safety: 96,
        parking_kinematics: 95,
        outdoor_living: 93,
        budget_discipline: isPour ? 91 : 95,
      },
    },
  };
}

export interface HeadToHeadMetric {
  metric: string;
  v1: string;
  v2: string;
  winner: 'v1' | 'v2' | 'tie';
  note: string;
}

export function getModelComparisonRows(v1Base: DesignState): HeadToHeadMetric[] {
  const v2State = resolveModelState(v1Base, 'tropical_pavilion');
  const v1P1 = Number((v1Base.physics.boq.phase1_shallow_lakh + 15.5).toFixed(1));
  const v2P1 = Number((v2State.physics.boq.phase1_shallow_lakh + 15.5).toFixed(1));
  const v1Tot = Number((v1Base.physics.boq.total_shallow_lakh + 15.5 - MODEL_META.monsoon_wave.roofCostSavedLakh).toFixed(1));
  const v2Tot = Number((v2State.physics.boq.total_shallow_lakh + 15.5 - MODEL_META.tropical_pavilion.roofCostSavedLakh).toFixed(1));
  const savings = Number((v1Tot - v2Tot).toFixed(1));
  const areaGain = v2State.geometry.areas.total_enclosed_sqft - v1Base.geometry.areas.total_enclosed_sqft;

  return [
    {
      metric: 'Usable Enclosed Area',
      v1: `${v1Base.geometry.areas.total_enclosed_sqft.toLocaleString()} sf`,
      v2: `${v2State.geometry.areas.total_enclosed_sqft.toLocaleString()} sf (+${areaGain} sf)`,
      winner: 'v2',
      note: 'Aligned Grid-2 core + 60 sf open-ceiling lounge delivers +321 sf more enclosed living space',
    },
    {
      metric: '6 Bedrooms + Robes',
      v1: '149–224 sf (6 Beds)',
      v2: '182–243 sf (All 6 Full-Width 14\'-7" King Suites)',
      winner: 'v2',
      note: 'Bed 3 aligned to Grid-2 expands to 14\'-7" × 14\'-2" (207 sf King) with 0 wall jogs',
    },
    {
      metric: 'Phase 1 Move-In (w/ 30\' Sand Piles)',
      v1: `৳${v1P1} Lakhs`,
      v2: `৳${v2P1} Lakhs (-৳${(v1P1 - v2P1).toFixed(1)}L)`,
      winner: 'v2',
      note: 'Zero curved arch shuttering or curved brick jali cuts upfront Phase 1 dramatically',
    },
    {
      metric: 'Total Turnkey BOQ (w/ Sand Piles + PUF Roof)',
      v1: `৳${v1Tot} Lakhs`,
      v2: `৳${v2Tot} Lakhs (-৳${savings}L)`,
      winner: 'v2',
      note: '100% orthogonal modular RCC + terracotta plaster + smart plunge pool',
    },
    {
      metric: 'West Afternoon Heat Cut (296° WNW)',
      v1: `-${v1Base.physics.solar.west_heat_reduction_pct}%`,
      v2: `-${v2State.physics.solar.west_heat_reduction_pct}%`,
      winner: 'v2',
      note: '3\'-6" wide roof eaves + horizontal charcoal slab eyebrows + vertical teak louvers',
    },
    {
      metric: 'Peak AC Load & Monthly Bill',
      v1: `${v1Base.physics.thermal.ac_tonnage_tr} TR (৳${v1Base.physics.thermal.monthly_ac_bill_net_bdt.toLocaleString()}/mo)`,
      v2: `${v2State.physics.thermal.ac_tonnage_tr} TR (৳${v2State.physics.thermal.monthly_ac_bill_net_bdt.toLocaleString()}/mo)`,
      winner: 'v2',
      note: 'Tighter orthogonal thermal envelope + 75mm PUF hip roof shade',
    },
    {
      metric: 'Monsoon Natural Airflow (SSE 170°)',
      v1: `${v1Base.physics.ventilation.ach_total} ACH (23.5' Atrium)`,
      v2: `${v2State.physics.ventilation.ach_total} ACH (22'-6" Open Lounge)`,
      winner: 'v2',
      note: '60 sf double-height open ceiling + East stair lancets drive strong monsoon stack exhaust',
    },
    {
      metric: 'Dag 3727 Soft-Clay Net Mat Stress',
      v1: '0.23 TSF (vs 1.10 TSF)',
      v2: '0.21 TSF (vs 1.10 TSF · 5.2× SF)',
      winner: 'v2',
      note: '-42T wide-eave PUF roof + -3.1T plunge pool + 10.5\'/11.5\' heights lighten soft-clay load',
    },
    {
      metric: 'Sculptural Architectural Identity',
      v1: 'Iconic Sweeping Brick Wave & Arches',
      v2: 'Presidential Modern Tropical Pavilion',
      winner: 'tie',
      note: 'Both deliver 0-clash BIM, 65"/35"/38" RHD parking, rooftop pool & 6.38 kW solar',
    },
  ];
}
