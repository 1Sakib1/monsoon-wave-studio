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
  verdant_cframe: {
    id: 'verdant_cframe',
    badge: 'V3 · BIOPHILIC',
    shortName: 'V3 · Verdant C-Frame',
    name: 'The Verdant C-Frame Villa',
    tagline: 'Curved-Corner Travertine C-Frame · Fluted Charcoal Box · Sky-Garden Trees & Organic Oculus Canopy Roof',
    referenceLabel: 'Kts Sang / S1.Design (The House 143) Inspired · Biophilic Luxury',
    heroImage: assetPath('/renders/v3-hero-street.jpg'),
    roofLabel: '75mm PUF Wood-Soffit Canopy Roof w/ Organic Tree Oculus',
    roofWeightSavedTons: 40,
    roofCostSavedLakh: 10.8,
    netMatTsf: 0.22,
    grossMatTsf: 0.53,
    bedRangeLabel: '178–238 sf (All 6 Full-Width 14\'-5" King Suites)',
    poolLabel: "13'-0\" × 7'-6\" Smart Plunge Pool (10.4T)",
    stairSummary: 'GF L-Lobby · 1F Cantilever Glass · 2F Bronze Harp + 3\'-11" Overlook',
    facadeSummary: 'Curved-corner travertine C-frame funnel, vertical-fluted charcoal box, Plumeria sky-garden & organic oculus canopy roof',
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

  if (modelId === 'verdant_cframe') {
    // Model C (V3 The Verdant C-Frame Villa — House 143 Inspired): rounded-corner cream-travertine 1F C-Frame
    // funnel box with folding wood shutters & waterproofed cascading planter, 2F vertical-fluted matte-charcoal
    // fin box + Plumeria sky-garden terrace, and 3F flying wood-soffit 75mm PUF canopy roof w/ organic tree oculus.
    const phase1Shallow = Number((baseBoq.phase1_shallow_lakh - (isPour ? 11.1 : 9.4)).toFixed(1));
    const phase2 = Number((baseBoq.phase2_lakh - (isPour ? 2.4 : 2.0)).toFixed(1));
    const phase3PreRoof = Number((baseBoq.phase3_lakh - (isPour ? 4.0 : 3.5)).toFixed(1));
    const totalShallow = Number((phase1Shallow + phase2 + phase3PreRoof).toFixed(1));

    return {
      ...baseState,
      key: `verdant_cframe__${baseState.setback_id}`,
      morphology_id: 'verdant_cframe',
      geometry: {
        ...baseState.geometry,
        envelope: {
          ...baseState.geometry.envelope,
          width_ft: isPour ? 21.6 : 18.33,
          length_ft: isPour ? 44.8 : 43.0,
          story_heights_ft: {
            gf: 10.75,
            f1: 11.75,
            f2: 11.25,
            roof_pavilion: 10.75,
            oht_tower: 7.5,
          },
          double_height_lounge_ft: 23.0,
        },
        pool_ft: { w: 13.0, l: 7.5, depth: 3.8 },
        areas: isPour
          ? {
              plot_sqft: 1309.9,
              gf_parking_sqft: 317,
              gf_enclosed_sqft: 611,
              f1_enclosed_sqft: 968,
              f2_enclosed_sqft: 908,
              roof_enclosed_sqft: 658,
              total_enclosed_sqft: 3145,
              total_balcony_sqft: 576,
              total_builtup_sqft: 4038,
              ground_coverage_pct: 70.8,
              far_ratio: 2.4,
            }
          : {
              plot_sqft: 1309.9,
              gf_parking_sqft: 269,
              gf_enclosed_sqft: 504,
              f1_enclosed_sqft: 788,
              f2_enclosed_sqft: 739,
              roof_enclosed_sqft: 537,
              total_enclosed_sqft: 2568,
              total_balcony_sqft: 495,
              total_builtup_sqft: 3332,
              ground_coverage_pct: 59.0,
              far_ratio: 1.96,
            },
      },
      physics: {
        ...baseState.physics,
        solar: {
          ...baseState.physics.solar,
          west_heat_reduction_pct: 66.8,
          west_irradiance_shaded_wm2: 252,
          annual_pv_kwh: 9910,
          annual_savings_bdt: 110992,
          payback_years: 5.7,
        },
        thermal: {
          ...baseState.physics.thermal,
          peak_load_kw: 18.85,
          ac_tonnage_tr: 5.36,
          cooling_reduction_pct: 68.6,
          monthly_ac_bill_net_bdt: 2880,
        },
        ventilation: {
          ...baseState.physics.ventilation,
          ach_total: 8.9,
          local_breeze_ms: 2.42,
          stack_height_ft: 33.8,
        },
        structural: {
          ...baseState.physics.structural,
          pool_water_tons: 10.4,
          pool_deflection_mm: 4.29,
          pool_deflection_ratio: 'L/862',
          pool_deflection_ratio_num: 862,
          column_utilization: 0.45,
        },
        boq: {
          ...baseBoq,
          concrete_m3: isPour ? 198 : 175,
          rebar_tons: isPour ? 27.3 : 23.8,
          formwork_premium_pct: 1.5,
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
        overall: isPour ? 95.3 : 96.1,
        axes: {
          solar_shading: 97,
          thermal_ac: 99,
          airflow_ach: 94,
          structural_safety: 96,
          parking_kinematics: 95,
          outdoor_living: 97,
          budget_discipline: isPour ? 89 : 93,
        },
      },
    };
  }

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
  v3: string;
  winner: 'v1' | 'v2' | 'v3' | 'tie';
  note: string;
}

export function getModelComparisonRows(v1Base: DesignState): HeadToHeadMetric[] {
  const v2State = resolveModelState(v1Base, 'tropical_pavilion');
  const v3State = resolveModelState(v1Base, 'verdant_cframe');
  const v1P1 = Number((v1Base.physics.boq.phase1_shallow_lakh + 15.5).toFixed(1));
  const v2P1 = Number((v2State.physics.boq.phase1_shallow_lakh + 15.5).toFixed(1));
  const v3P1 = Number((v3State.physics.boq.phase1_shallow_lakh + 15.5).toFixed(1));
  const v1Tot = Number((v1Base.physics.boq.total_shallow_lakh + 15.5 - MODEL_META.monsoon_wave.roofCostSavedLakh).toFixed(1));
  const v2Tot = Number((v2State.physics.boq.total_shallow_lakh + 15.5 - MODEL_META.tropical_pavilion.roofCostSavedLakh).toFixed(1));
  const v3Tot = Number((v3State.physics.boq.total_shallow_lakh + 15.5 - MODEL_META.verdant_cframe.roofCostSavedLakh).toFixed(1));
  const v2Savings = Number((v1Tot - v2Tot).toFixed(1));
  const v3Savings = Number((v1Tot - v3Tot).toFixed(1));
  const v2AreaGain = v2State.geometry.areas.total_enclosed_sqft - v1Base.geometry.areas.total_enclosed_sqft;
  const v3AreaGain = v3State.geometry.areas.total_enclosed_sqft - v1Base.geometry.areas.total_enclosed_sqft;

  return [
    {
      metric: 'Usable Enclosed Area',
      v1: `${v1Base.geometry.areas.total_enclosed_sqft.toLocaleString()} sf`,
      v2: `${v2State.geometry.areas.total_enclosed_sqft.toLocaleString()} sf (+${v2AreaGain} sf)`,
      v3: `${v3State.geometry.areas.total_enclosed_sqft.toLocaleString()} sf (+${v3AreaGain} sf)`,
      winner: 'v2',
      note: 'V2 & V3 both align Bed 3 onto Grid-2 with 60 sf open-ceiling lounges, adding +273 to +321 sf vs V1',
    },
    {
      metric: '6 Bedrooms + Built-In Robes',
      v1: '149–224 sf (6 Beds)',
      v2: '182–243 sf (14\'-7" King)',
      v3: '178–238 sf (14\'-5" King)',
      winner: 'v2',
      note: 'V2 (207 sf Bed 3) and V3 (202 sf Bed 3) deliver 6 aligned full-width King suites with zero wall jogs',
    },
    {
      metric: 'Phase 1 Move-In (w/ 30\' Sand Piles)',
      v1: `৳${v1P1} Lakhs`,
      v2: `৳${v2P1} Lakhs (-৳${(v1P1 - v2P1).toFixed(1)}L)`,
      v3: `৳${v3P1} Lakhs (-৳${(v1P1 - v3P1).toFixed(1)}L)`,
      winner: 'v2',
      note: 'V2 cuts curved formwork completely; V3 keeps curved C-frame biophilic sculpture while saving ৳11.1L upfront vs V1',
    },
    {
      metric: 'Total Turnkey BOQ (Sand Piles + PUF Roof)',
      v1: `৳${v1Tot} Lakhs`,
      v2: `৳${v2Tot} Lakhs (-৳${v2Savings}L)`,
      v3: `৳${v3Tot} Lakhs (-৳${v3Savings}L)`,
      winner: 'v2',
      note: 'V2 is lowest cost (-৳23.6L); V3 balances curved C-frame planters, oculus roof & Zen cascade at -৳17.8L vs V1',
    },
    {
      metric: 'West Afternoon Heat Cut (296° WNW)',
      v1: `-${v1Base.physics.solar.west_heat_reduction_pct}%`,
      v2: `-${v2State.physics.solar.west_heat_reduction_pct}%`,
      v3: `-${v3State.physics.solar.west_heat_reduction_pct}%`,
      winner: 'v2',
      note: 'V2 wide 3\'-6" eaves lead West shading; V3 deep C-frame planters, fluted charcoal & walnut louvers cut -66.8%',
    },
    {
      metric: 'Peak AC Load & Monthly Bill',
      v1: `${v1Base.physics.thermal.ac_tonnage_tr} TR (৳${v1Base.physics.thermal.monthly_ac_bill_net_bdt.toLocaleString()}/mo)`,
      v2: `${v2State.physics.thermal.ac_tonnage_tr} TR (৳${v2State.physics.thermal.monthly_ac_bill_net_bdt.toLocaleString()}/mo)`,
      v3: `${v3State.physics.thermal.ac_tonnage_tr} TR (৳${v3State.physics.thermal.monthly_ac_bill_net_bdt.toLocaleString()}/mo)`,
      winner: 'v3',
      note: 'V3 wins lowest AC load (5.36 TR) via biophilic green shading, folding wood shutters & flying 75mm PUF oculus canopy',
    },
    {
      metric: 'Monsoon Natural Airflow (SSE 170°)',
      v1: `${v1Base.physics.ventilation.ach_total} ACH (23.5' Atrium)`,
      v2: `${v2State.physics.ventilation.ach_total} ACH (22'-6" Lounge)`,
      v3: `${v3State.physics.ventilation.ach_total} ACH (23'-0" Biophilic Atrium)`,
      winner: 'v3',
      note: 'V3 23\'-0" open atrium + shaded sky-garden planters & South Zen water cascade accelerate SSE breeze to 8.9 ACH',
    },
    {
      metric: 'Dag 3727 Soft-Clay Net Mat Stress',
      v1: '0.23 TSF (vs 1.10 TSF)',
      v2: '0.21 TSF (5.2× SF)',
      v3: '0.22 TSF (5.0× SF)',
      winner: 'v2',
      note: 'All three models use lightweight 75mm PUF shade roofs (-38T to -42T) keeping Dag 3727 clay ultra-safe',
    },
    {
      metric: 'Sculptural Architectural Identity',
      v1: 'Sweeping Terracotta Wave & Arches',
      v2: 'Wide-Eave Modern Tropical Pavilion',
      v3: 'Curved C-Frame, Fluted Box & Tree Oculus',
      winner: 'tie',
      note: 'Three completely distinct architectural icons — all 100% 0-clash BIM, 65"/35"/38" RHD & 6.38 kW solar',
    },
  ];
}
