/**
 * ACTUAL GEOTECHNICAL INVESTIGATION DATA FOR SAKIB'S PLOT
 * Source: South Home Engineering — File No. 47 (December 2026)
 * Signed By: Engr. Md. Mohsin Jaman, B.Sc. Engineer, Civil (BUET), Fellow Member IEB F/09429
 * Owner: Abul Khair · Mouza: Ghouh Laxmipur (Guhalakshmipur), J.L. No. 120,
 * Khatian No. 3346, 847, B.S. Dag No. 3727, Upazila: Faridpur Sadar, District: Faridpur.
 */

export interface SptRow {
  depthFt: number;
  depthM: number;
  bh1N: number;
  bh2N: number;
  strata: string;
  qaBh1SqTsf?: number;
  qaBh2SqTsf?: number;
  precast12AllowTons: number;
}

export const REAL_SOIL_REPORT = {
  owner: 'Abul Khair',
  mouza: 'Ghouh Laxmipur (Guhalakshmipur)',
  jlNo: '120',
  khatianNo: '3346, 847',
  bsDagNo: '3727',
  upazila: 'Faridpur Sadar, District: Faridpur',
  firm: 'South Home Engineering (File No. 47)',
  engineer: 'Engr. Md. Mohsin Jaman, B.Sc. Civil (BUET), IEB F/09429',
  date: 'December 2026',
  reportScopeNote: 'Report header covers 3-Storied (G+2) residential; borings BH-01 & BH-02 drilled to 60 ft (18.0 m).',
  gwlM: 0.62, // 0.625m (BH-01) / 0.621m (BH-02) = ~2'-0" below EGL!
  uscs: 'CL (Silty Clay · LL 36.7%, PL 22.2%, PI 14.5% @ 3.0m)',
  unimprovedMinQaTsf: 0.39, // BH-01 @ 5 ft (N=2)
  improvedQaTsf: 1.10, // @ 5'-6" depth after 8"Ø x 30' sand compaction piles @ 1'-6" c/c
  sandPileSpec: {
    diaIn: 8,
    depthFt: 30,
    spacingFt: 1.5,
    padAreaSqft: 1104, // 23' x 48'
    pileCount: 491,    // 1104 / (1.5 * 1.5)
    totalRft: 14730,   // 491 * 30
    estSandPileLakh: 15.5,
    estMatRaftLakh: 14.5,
    totalFoundationLakh: 30.0,
  },
  matBearingCheck: {
    matAreaSqft: 1058, // 22.5' x 47.0' compensated raft @ 5'-6"
    gPlus2ServiceTons: 465,
    gPlus2GrossTsf: 0.44,
    gPlus3AacPoolServiceTons: 595, // AAC lightweight masonry saves ~145 tons dead load!
    gPlus3GrossTsf: 0.56,
    excavationReliefTsf: 0.30, // 5'-6" compensated excavation
    gPlus3NetTsf: 0.26,
    allowableImprovedTsf: 1.10,
  },
  deepPileWarning: {
    precast60ftAllowTons: 6.25,     // Page 8: 3.49 T skin + 2.76 T end bearing @ 60 ft!
    castInSitu18in60ftAllowTons: 14.3, // Page 7: ~12.6 T (BH-02) to 16.0 T (BH-01) @ FS=2.5
    requiredDeepBoreFt: 95,
    note: 'Both BH-01 & BH-02 ended at 60 ft STILL inside N=2 very soft black clay. 60 ft piles yield only 6.25T (12" precast) to 14.3T (18" bored). Use EITHER 30\' Sand Compaction Piles + Compensated RCC Mat (1.10 TSF + Plate Load Test) OR drill 1 confirmatory 90–100 ft borehole to dense Padma sand before committing to deep RCC piling.',
  },
  sptLog: [
    { depthFt: 5, depthM: 1.5, bh1N: 2, bh2N: 4, strata: 'Black very soft / soft CLAY with silt', qaBh1SqTsf: 0.39, qaBh2SqTsf: 0.74, precast12AllowTons: 2.91 },
    { depthFt: 10, depthM: 3.0, bh1N: 5, bh2N: 7, strata: 'Black medium stiff CLAY crust (CL, PI 14.5%)', qaBh1SqTsf: 0.95, qaBh2SqTsf: 1.31, precast12AllowTons: 7.55 },
    { depthFt: 15, depthM: 4.5, bh1N: 2, bh2N: 3, strata: 'Black very soft / soft CLAY with silt', qaBh1SqTsf: 0.45, qaBh2SqTsf: 0.63, precast12AllowTons: 3.92 },
    { depthFt: 20, depthM: 6.0, bh1N: 2, bh2N: 1, strata: 'Black very soft CLAY with some silt', qaBh1SqTsf: 0.49, qaBh2SqTsf: 0.31, precast12AllowTons: 3.49 },
    { depthFt: 30, depthM: 9.0, bh1N: 2, bh2N: 1, strata: 'Black very soft CLAY (Sand Pile Toe @ 30\')', precast12AllowTons: 3.78 },
    { depthFt: 40, depthM: 12.0, bh1N: 1, bh2N: 1, strata: 'Black very soft CLAY with some silt', precast12AllowTons: 3.92 },
    { depthFt: 50, depthM: 15.0, bh1N: 2, bh2N: 1, strata: 'Black very soft CLAY with some silt', precast12AllowTons: 4.36 },
    { depthFt: 60, depthM: 18.0, bh1N: 2, bh2N: 2, strata: 'Black very soft CLAY (End of Boring — no sand)', precast12AllowTons: 6.25 },
  ] as SptRow[],
};
