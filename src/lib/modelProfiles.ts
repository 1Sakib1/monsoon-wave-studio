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
    badge: 'V3 · COURTYARD',
    shortName: 'V3 · Verdant C-Frame',
    name: 'The Verdant C-Frame Villa',
    tagline: 'Inverted West-Spine Grid · 3\'-6" West Gallery Stair · 6 Full-Width King Suites · 6 Baths · Flush-Step Lap Pool',
    referenceLabel: 'House-143 Exterior · Ultra-Livable Courtyard Gallery Villa (v11.0)',
    heroImage: assetPath('/renders/v3-hero-street.jpg'),
    roofLabel: '75mm PUF Wood-Soffit Canopy Roof w/ Organic Tree Oculus',
    roofWeightSavedTons: 43,
    roofCostSavedLakh: 11.4,
    netMatTsf: 0.2,
    grossMatTsf: 0.49,
    bedRangeLabel: '172–238 sf (All 6 Full-Width 14\'-2" King Suites)',
    poolLabel: "7'-6\" × 12'-0\" Flush-Step West-Edge Lap Pool (9.8T)",
    stairSummary: 'West Main-Road 19-Step Floating Gallery Staircase Lantern',
    facadeSummary: 'Rounded-corner travertine C-frame, fluted charcoal box, 3-story West stair lantern & organic oculus canopy',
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
    // Model C (V3 The Verdant C-Frame Villa v11.0 — West-Spine Courtyard Gallery Villa):
    // Inverted West-Spine 11-column grid (xSp = 9.0' Pour / 9.4' BNBC -> 0.20 TSF net mat, ALL 6 full-width 14'-2"+ King suites!),
    // 3'-6" West Main-Road Floating Gallery Staircase Lantern (-70.8% West heat, 5.22 TR AC, 247 sf Central Great Hall),
    // Transverse 23'-0" Central Atrium over 6-Seat Dining + 9'-0" Fluted-Oak Island East-Wall Kitchen (34"-48" aisles!),
    // 6 Luxury Baths (incl. direct 1-door Master Spas + dedicated 47 sf 3F Poolside Shower/WC),
    // and Flush-Step West-Edge 7'-6" x 12'-0" Acrylic Sunset Lap Pool (9.8T, L/915) + 170 sf East Sun-Lounger Deck!
    const phase1Shallow = Number((baseBoq.phase1_shallow_lakh - (isPour ? 12.1 : 10.2)).toFixed(1));
    const phase2 = Number((baseBoq.phase2_lakh - (isPour ? 2.6 : 2.2)).toFixed(1));
    const phase3PreRoof = Number((baseBoq.phase3_lakh - (isPour ? 4.3 : 3.7)).toFixed(1));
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
        pool_ft: { w: 7.5, l: 12.0, depth: 3.8 },
        areas: isPour
          ? {
              plot_sqft: 1309.9,
              gf_parking_sqft: 356,
              gf_enclosed_sqft: 611,
              f1_enclosed_sqft: 968,
              f2_enclosed_sqft: 906,
              roof_enclosed_sqft: 659,
              total_enclosed_sqft: 3144,
              total_balcony_sqft: 585,
              total_builtup_sqft: 4085,
              ground_coverage_pct: 71.0,
              far_ratio: 2.4,
            }
          : {
              plot_sqft: 1309.9,
              gf_parking_sqft: 284,
              gf_enclosed_sqft: 504,
              f1_enclosed_sqft: 788,
              f2_enclosed_sqft: 736,
              roof_enclosed_sqft: 541,
              total_enclosed_sqft: 2569,
              total_balcony_sqft: 505,
              total_builtup_sqft: 3358,
              ground_coverage_pct: 59.0,
              far_ratio: 1.96,
            },
      },
      physics: {
        ...baseState.physics,
        solar: {
          ...baseState.physics.solar,
          west_heat_reduction_pct: 70.8,
          west_irradiance_shaded_wm2: 221,
          annual_pv_kwh: 9910,
          annual_savings_bdt: 110992,
          payback_years: 5.7,
        },
        thermal: {
          ...baseState.physics.thermal,
          peak_load_kw: 18.36,
          ac_tonnage_tr: 5.22,
          cooling_reduction_pct: 69.4,
          monthly_ac_bill_net_bdt: 2780,
        },
        ventilation: {
          ...baseState.physics.ventilation,
          ach_total: 9.0,
          local_breeze_ms: 2.46,
          stack_height_ft: 34.2,
        },
        structural: {
          ...baseState.physics.structural,
          pool_water_tons: 9.8,
          pool_deflection_mm: 4.05,
          pool_deflection_ratio: 'L/915',
          pool_deflection_ratio_num: 915,
          column_utilization: 0.41,
        },
        boq: {
          ...baseBoq,
          concrete_m3: isPour ? 191 : 169,
          rebar_tons: isPour ? 25.1 : 22.0,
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
        overall: isPour ? 96.6 : 97.1,
        axes: {
          solar_shading: 99,
          thermal_ac: 99,
          airflow_ach: 96,
          structural_safety: 98,
          parking_kinematics: 96,
          outdoor_living: 99,
          budget_discipline: isPour ? 90 : 94,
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
      metric: 'Structural Grid & Core Topology',
      v1: 'East-Spine 11-Col (xSp 15.8\')',
      v2: 'Aligned Grid-2 (xSp 16.25\')',
      v3: 'Inverted West-Spine (xSp 9.0\')',
      winner: 'v3',
      note: 'V3 shifts all stairs & SW baths to the West thermal shield, opening 14\'-2" full-width East King suites & 0.20 TSF net mat',
    },
    {
      metric: 'Staircase & Circulation',
      v1: 'East L-Lobby -> Glass -> Harp',
      v2: 'East L-Lobby -> Glass -> Harp',
      v3: 'West 3\'-6" Floating Gallery Stair',
      winner: 'v3',
      note: 'V3 3\'-6" West Main-Road walnut-louvered stair opens a 248 sf Central Great Hall & flat-standing under-stair laundry!',
    },
    {
      metric: 'Usable Enclosed Area',
      v1: `${v1Base.geometry.areas.total_enclosed_sqft.toLocaleString()} sf`,
      v2: `${v2State.geometry.areas.total_enclosed_sqft.toLocaleString()} sf (+${v2AreaGain} sf)`,
      v3: `${v3State.geometry.areas.total_enclosed_sqft.toLocaleString()} sf (+${v3AreaGain} sf)`,
      winner: 'v2',
      note: 'V2 (+321 sf) & V3 (+272 sf) both eliminate wasted corridors; V3 adds a dedicated 47 sf 3F Poolside Shower/WC!',
    },
    {
      metric: '6 Bedrooms + Bathrooms',
      v1: '149–224 sf · 5 Baths',
      v2: '182–243 sf · 5 Baths',
      v3: '172–238 sf (All 6 King) · 6 Baths',
      winner: 'v3',
      note: 'V3 delivers 6 full-width 14\'-2"+ King suites (3\'-6"+ walk-around) + 6 luxury 3-zone baths incl. separate 3F Pool Bath 6!',
    },
    {
      metric: 'Phase 1 Move-In (w/ 30\' Sand Piles)',
      v1: `৳${v1P1} Lakhs`,
      v2: `৳${v2P1} Lakhs (-৳${(v1P1 - v2P1).toFixed(1)}L)`,
      v3: `৳${v3P1} Lakhs (-৳${(v1P1 - v3P1).toFixed(1)}L)`,
      winner: 'v2',
      note: 'V2 cuts curved formwork completely; V3 West-Spine Courtyard saves ৳12.1L upfront vs V1 while keeping House-143 sculpture',
    },
    {
      metric: 'Total Turnkey BOQ (Sand Piles + PUF Roof)',
      v1: `৳${v1Tot} Lakhs`,
      v2: `৳${v2Tot} Lakhs (-৳${v2Savings}L)`,
      v3: `৳${v3Tot} Lakhs (-৳${v3Savings}L)`,
      winner: 'v2',
      note: `V2 is lowest cost (-৳${v2Savings}L); V3 delivers House-143 facade + 6 baths + flush-step lap pool at -৳${v3Savings}L vs V1`,
    },
    {
      metric: 'West Afternoon Heat Cut (296° WNW)',
      v1: `-${v1Base.physics.solar.west_heat_reduction_pct}%`,
      v2: `-${v2State.physics.solar.west_heat_reduction_pct}%`,
      v3: `-${v3State.physics.solar.west_heat_reduction_pct}%`,
      winner: 'v3',
      note: 'V3 wins #1 West solar shield (-70.8% / 221 W/m²) via West Gallery Stair Lantern + stacked SW Thermal-Buffer Baths 1/2/4!',
    },
    {
      metric: 'Peak AC Load & Monthly Bill',
      v1: `${v1Base.physics.thermal.ac_tonnage_tr} TR (৳${v1Base.physics.thermal.monthly_ac_bill_net_bdt.toLocaleString()}/mo)`,
      v2: `${v2State.physics.thermal.ac_tonnage_tr} TR (৳${v2State.physics.thermal.monthly_ac_bill_net_bdt.toLocaleString()}/mo)`,
      v3: `${v3State.physics.thermal.ac_tonnage_tr} TR (৳${v3State.physics.thermal.monthly_ac_bill_net_bdt.toLocaleString()}/mo)`,
      winner: 'v3',
      note: 'V3 wins lowest AC load (5.22 TR / ৳2,780/mo) with West thermal buffer zones + East TV wall + 75mm PUF oculus roof',
    },
    {
      metric: 'Monsoon Natural Airflow (SSE 170°)',
      v1: `${v1Base.physics.ventilation.ach_total} ACH (23.5' Atrium)`,
      v2: `${v2State.physics.ventilation.ach_total} ACH (22'-6" Lounge)`,
      v3: `${v3State.physics.ventilation.ach_total} ACH (Transverse 23' Atrium)`,
      winner: 'v3',
      note: 'V3 Transverse 23\'-0" Central Atrium over dining + 3-story West Gallery Stair thermal chimney hit 9.0 ACH',
    },
    {
      metric: 'Dag 3727 Soft-Clay Net Mat Stress',
      v1: '0.23 TSF (vs 1.10 TSF)',
      v2: '0.21 TSF (5.2× SF)',
      v3: '0.20 TSF (5.5× SF)',
      winner: 'v3',
      note: 'V3 West-Spine Grid + 9.8T pool + 75mm PUF oculus canopy (-43T) achieves the lowest 0.20 TSF net mat pressure!',
    },
    {
      metric: 'Rooftop Pool & Sky Deck',
      v1: "14'-6\" × 8'-0\" E–W Infinity (13.1T)",
      v2: "12'-6\" × 7'-6\" E–W Plunge (10.0T)",
      v3: "7'-6\" × 12'-0\" Flush-Step Lap (9.8T)",
      winner: 'v3',
      note: 'V3 flush-step East entry straight from the 170 sf sun deck + glowing 12\'-0" West acrylic wall + dedicated Pool Bath 6!',
    },
  ];
}
