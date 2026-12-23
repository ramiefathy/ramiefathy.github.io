const DATA_PATTERN = /(<script id="dashboard-data" type="application\/json">)([\s\S]*?)(<\/script>)/;

const QUARANTINE_STATE = 'Source mismatch / Quarantined';
const QUARANTINE_COLOR = '#991b1b';

// Atlas-compliant replacement palette (eliminates banned #0f766e and #7c3aed
// while maintaining >= 6.9:1 contrast on light surfaces).
const PALETTE_REPLACEMENTS = Object.freeze({
  teal: '#145c52',
  plum: '#8f3a60',
  plumSoft: '#f7e8ef',
  plumInk: '#6b2546',
});

const STUDY_CORRECTIONS = {
  // --- P0, P1, and P2 Regimen, Identity, Clinical Accuracy, Citation, Regulatory, and Safety Corrections ---
  's001-heydendael-head-to-head-trial': {
    regimenSummary: 'Oral methotrexate 15 mg once weekly (escalated up to 22.5 mg/week if needed) versus oral cyclosporine 3 mg/kg/day (up to 5 mg/kg/day) in divided daily doses for 16 weeks.',
    regimenDetailStatus: 'publication-dose',
  },
  's002-nb-uvb-versus-puva-comparative-trial': {
    routeGroup: 'Phototherapy',
  },
  's007-champion': {
    regimenSummary: 'Adalimumab SC 80 mg loading dose, then 40 mg every other week, vs oral methotrexate 7.5 mg titrated up to 25 mg once weekly, vs placebo.',
    regimenDetailStatus: 'registry-dose',
  },
  's008-phoenix-1-and-2': {
    regimenSummary: 'Ustekinumab SC 45 mg or 90 mg at weeks 0 and 4, then every 12 weeks, vs placebo with crossover at week 12.',
    regimenDetailStatus: 'registry-dose',
  },
  's009-accept': {
    administration: 'Subcutaneous ustekinumab 45 mg or 90 mg at weeks 0 and 4 versus subcutaneous etanercept 50 mg twice weekly.',
    regimenSummary: 'Subcutaneous ustekinumab 45 mg or 90 mg at weeks 0 and 4 versus subcutaneous etanercept 50 mg twice weekly through week 12.',
    regimenDetailStatus: 'record-dose',
  },
  's010-erasure-fixture': {
    regimenSummary: 'Secukinumab SC 150 mg or 300 mg weekly at weeks 0–4, then every 4 weeks, vs placebo; FIXTURE also included etanercept SC 50 mg twice weekly for 12 weeks, then once weekly.',
    regimenDetailStatus: 'registry-dose',
  },
  's011-uncover-1-2-3': {
    regimenSummary: 'Ixekizumab SC 160 mg loading dose, then 80 mg every 2 or 4 weeks through week 12, vs placebo; UNCOVER-2/3 included etanercept SC 50 mg twice weekly.',
    regimenDetailStatus: 'registry-dose',
    metrics: 'Across N=3,866, week-12 PASI 75 was approximately 87–90% and PASI 90 approximately 68–71% with ixekizumab every 2 weeks, versus 3–8% and ≤1% with placebo; etanercept PASI 75 was 41.6% in UNCOVER-2 and 53.4% in UNCOVER-3.',
  },
  's012-amagine-2-3': {
    n: '3712',
    regimenSummary: 'Brodalumab SC 140 mg or 210 mg at weeks 0, 1, 2 and then every 2 weeks vs ustekinumab SC 45 mg or 90 mg vs placebo through week 12.',
    regimenDetailStatus: 'registry-dose',
    metrics: 'Across AMAGINE-2 (N=1,831) and AMAGINE-3 (N=1,881; combined N=3,712; N=4,373 when including AMAGINE-1), week-12 PASI 100 was 44% and 37% with brodalumab 210 mg versus 22% and 19% with ustekinumab; PASI 75 exceeded 85% with brodalumab.',
  },
  's013-voyage-1-2': {
    regimenSummary: 'Guselkumab SC 100 mg at weeks 0, 4, and 12, then every 8 weeks, vs adalimumab SC 80 mg at week 0, 40 mg at week 1, then every 2 weeks, vs placebo with crossover at week 16.',
    regimenDetailStatus: 'registry-dose',
  },
  's014-eclipse': {
    regimenSummary: 'Guselkumab SC 100 mg at weeks 0, 4, and 12, then every 8 weeks, vs secukinumab SC 300 mg weekly at weeks 0–4, then every 4 weeks, through week 44.',
    regimenDetailStatus: 'publication-dose',
  },
  's015-resurface-1-2': {
    regimenSummary: 'Tildrakizumab SC 100 mg or 200 mg at weeks 0 and 4, then every 12 weeks, vs placebo; reSURFACE 2 also included etanercept SC 50 mg twice weekly to week 12, then once weekly.',
    regimenDetailStatus: 'registry-dose',
  },
  's016-ultimma-1-2': {
    regimenSummary: 'Risankizumab SC 150 mg vs ustekinumab SC 45 mg or 90 mg (weight-based), each at weeks 0 and 4 and then every 12 weeks, vs placebo.',
    regimenDetailStatus: 'registry-dose',
  },
  's017-immvent': {
    regimenSummary: 'Risankizumab SC 150 mg at weeks 0 and 4 vs adalimumab SC 80 mg at week 0, 40 mg at week 1, then every 2 weeks; intermediate adalimumab responders were re-randomized double-blind at week 16.',
    regimenDetailStatus: 'publication-dose',
    caveats: 'Double-blind re-randomization of intermediate responders at week 16 limits direct generalizability to unselected long-term cohorts.',
  },
  's018-be-vivid-be-sure-be-radiant': {
    n: '1788',
    regimenSummary: 'Bimekizumab SC 320 mg every 4 weeks through week 16, then every 4 weeks (BE VIVID) or every 4 or 8 weeks (BE SURE, BE RADIANT); comparators were ustekinumab 45/90 mg (BE VIVID), adalimumab 80 mg at week 0 then 40 mg at week 1 and every 2 weeks (BE SURE), and secukinumab 300 mg (BE RADIANT).',
    regimenDetailStatus: 'publication-dose',
    caveats: 'Higher oral candidiasis frequency; US prescribing information also highlights suicidal ideation and behavior, liver biochemical abnormalities, and inflammatory bowel disease precautions.',
  },
  's020-poetyk-pso-1-2': {
    doi: '10.1016/j.jaad.2022.07.002; 10.1016/j.jaad.2022.08.061',
    sourceUrl: 'https://doi.org/10.1016/j.jaad.2022.07.002',
    sourceVerification: 'Corrected broken Lancet DOI (10.1016/S0140-6736(22)00507-7) to the primary JAAD POETYK PSO-1/2 DOIs (10.1016/j.jaad.2022.07.002; 10.1016/j.jaad.2022.08.061).',
  },
  's021-psoaring-1-2': {
    citation: 'Lebwohl MG, Stein Gold L, Strober B, et al. Phase 3 Trials of Tapinarof Cream for Plaque Psoriasis. N Engl J Med. 2021;385(24):2219-2229. doi:10.1056/NEJMoa2103629.',
  },
  's024-effisayil-2': {
    evidenceState: 'Landmark / Pivotal',
    status: 'FDA approved (March 2024) for subcutaneous GPP flare prevention in patients ≥12 years (≥40 kg)',
    regimenSummary: 'Subcutaneous spesolimab: 600 mg loading then 300 mg every 4 weeks; 600 mg loading then 300 mg every 12 weeks; or 300 mg loading then 150 mg every 12 weeks; vs placebo.',
    regimenDetailStatus: 'publication-dose',
  },
  's025-iconic-phase-3-program': {
    n: '~2500',
    administration: 'Oral icotrokinra (ICOTYDE) 200 mg once daily on an empty stomach (at least 30 minutes before food).',
    regimenSummary: 'Oral icotrokinra (ICOTYDE) 200 mg once daily on an empty stomach (at least 30 minutes before food) per FDA prescribing information (NDA 220149, approved March 18, 2026); earlier public ClinicalTrials.gov arm labels omitted the numeric mg dose.',
    regimenDetailStatus: 'publication-dose',
    sourceVerification: 'FDA approval (March 18, 2026; NDA 220149) and approved oral dose (200 mg once daily on an empty stomach) verified against FDA prescribing information.',
  },
  's026-pivotal-phase-3-program-and-deucravacitinib-head-to-head': {
    nct: 'NCT06088043; NCT06108544; NCT06973291',
    registryUrl: 'https://clinicaltrials.gov/study/NCT06088043',
    status: 'FDA NDA accepted under Priority Review (September 14, 2026); PDUFA target Q1 2027',
    impact: 'Could raise the efficacy ceiling for oral TYK2 treatment; FDA Priority Review NDA accepted September 14, 2026 (PDUFA Q1 2027).',
    caveats: 'Topline/sponsor-disclosed phase 3 data (LATITUDE PsO 3001/3002 and deucravacitinib head-to-head); FDA Priority Review ongoing (PDUFA Q1 2027) and full peer-reviewed datasets pending.',
    citation: 'ClinicalTrials.gov. Zasocitinib (TAK-279) Phase 3 Plaque Psoriasis Program (LATITUDE PsO 3001/3002 and Deucravacitinib Head-to-Head). Identifiers: NCT06088043; NCT06108544; NCT06973291. Bethesda, MD: U.S. National Library of Medicine; Takeda FDA Priority Review NDA disclosure (September 14, 2026).',
    citationType: 'Registry / program citation',
    sourceVerification: 'Assigned verified ClinicalTrials.gov identifiers (NCT06088043, NCT06108544, NCT06973291), replaced placeholder investigators citation, and updated status to FDA Priority Review NDA accepted September 14, 2026 (PDUFA Q1 2027).',
  },
  's027-stride-onward-1-2': {
    nct: 'NCT06586112; NCT06588738',
    registryUrl: 'https://clinicaltrials.gov/study/NCT06586112',
    comparator: 'Placebo; apremilast 30 mg twice daily active comparator in phase 3 (ONWARD-1/2)',
    administration: 'Oral envudeucitinib 40 mg twice daily in ONWARD-1/2 phase 3 (STRIDE phase 2 tested 10–40 mg once or twice daily).',
    regimenSummary: 'Oral envudeucitinib 40 mg twice daily versus placebo or apremilast 30 mg twice daily in ONWARD-1/2 (STRIDE phase 2 evaluated 10–40 mg once or twice daily).',
    regimenDetailStatus: 'publication-dose',
    status: 'FDA NDA submitted December 9, 2026; filing acceptance pending',
    impact: 'Potential high-efficacy oral TYK2 competitor; FDA NDA submitted December 9, 2026 following positive ONWARD-1/2 phase 3 results.',
    citation: 'Blauvelt A, Arenberger P, Sauder MB, et al. Highly selective, allosteric inhibition of TYK2 with oral ESK-001 in patients with moderate-to-severe plaque psoriasis: Results from STRIDE, a 12-week, randomized, double-blinded, placebo-controlled, dose-ranging phase 2 study. J Am Acad Dermatol. 2026;94(1):57-65. doi:10.1016/j.jaad.2025.07.013.',
    sourceUrl: 'https://pubmed.ncbi.nlm.nih.gov/40659116/',
    sourceVerification: 'Corrected dosing frequency from once daily to 40 mg twice daily (ONWARD-1/2: NCT06586112, NCT06588738), replaced fabricated Warren 2025 citation with verified Blauvelt et al., JAAD Jan 2026;94(1):57-65 (PMID 40659116), and updated status to FDA NDA submitted December 9, 2026.',
  },
  's028-ticopa': {
    metrics: 'N=206 (101 tight control, 105 standard care). At week 48, primary ITT odds of ACR20 were higher with tight control (OR 1.91; 95% CI 1.03–3.55; P=0.0392; evaluable ACR20 61.8% [55/89] vs 44.0% [37/84], P=0.0194), as were ACR50 (51.2% vs 25.0%), ACR70 (37.9% vs 17.4%), and PASI 75 (58.7% vs 33.3%). In the tight-control arm, patients achieved minimal disease activity at 40.7% of attended visits (72.3% at least once). Serious adverse events occurred in 14% vs 6%.',
    sourceVerification: 'Corrected week-48 ACR20 (ITT OR 1.91, P=0.0392; evaluable 61.8% [55/89] vs 44.0% [37/84]) and removed unsupported 42% vs 22% MDA comparison against Coates et al., Lancet 2015 (PMC4920221), where MDA was reported in the tight-control arm only (40.7% of attended visits; 72.3% at least once).',
  },
  's029-seam-psa': {
    administration: 'Oral methotrexate 20 mg once weekly (titrated from 10 mg over 4 weeks), subcutaneous etanercept 50 mg weekly, or both.',
    regimenSummary: 'Oral methotrexate 20 mg once weekly (titrated from 10 mg over 4 weeks), subcutaneous etanercept 50 mg once weekly, or both.',
    regimenDetailStatus: 'record-dose',
  },
  's033-future-2': {
    regimenSummary: 'Secukinumab SC 75 mg, 150 mg, or 300 mg weekly at baseline and weeks 1–4, then every 4 weeks, versus placebo (with week-16/24 crossover to secukinumab 150 mg or 300 mg).',
    regimenDetailStatus: 'registry-dose',
  },
  's035-discover-1-2': {
    metrics: 'At week 24, ACR20 was 59.4% (every 4 weeks) and 52.0% (every 8 weeks) versus 22.2% with placebo in DISCOVER-1, and 63.7% (every 4 weeks) and 64.1% (every 8 weeks) versus 32.9% with placebo in DISCOVER-2. In DISCOVER-2, inhibition of radiographic progression reached statistical significance with every-4-week dosing (P=0.011; every-8-week P=0.072).',
    finding: 'Improved peripheral arthritis, skin, enthesitis, dactylitis, and physical function; statistically significant inhibition of radiographic progression was seen with every-4-week dosing in DISCOVER-2.',
  },
  's037-be-optimal-be-complete': {
    n: '1252',
    citation: 'Merola JF, Landewé R, McInnes IB, et al. Bimekizumab in patients with active psoriatic arthritis and previous inadequate response or intolerance to tumour necrosis factor-α inhibitors: a randomised, double-blind, placebo-controlled, phase 3 trial (BE COMPLETE). Lancet. 2023;401(10370):38-48. doi:10.1016/S0140-6736(22)02303-0.',
    caveats: 'Oral candidiasis, suicidal ideation and behavior, liver biochemical abnormalities, and IL-17 class IBD precautions.',
  },
  's040-select-psa-1-2': {
    n: '2345',
  },
  's043-poetyk-psa-1-2': {
    evidenceState: 'Landmark / Pivotal',
    n: '1399',
    comparator: 'Placebo (and apremilast 30 mg twice daily active reference arm in POETYK PsA-2, NCT04908189)',
    status: 'FDA approved (March 6, 2026; NDA 214958) and European Commission approved (May 8, 2026) for active adult psoriatic arthritis (6 mg once daily)',
    regimenSummary: 'Oral deucravacitinib 6 mg once daily vs placebo (with an apremilast 30 mg twice daily active reference arm in POETYK PsA-2).',
    regimenDetailStatus: 'publication-dose',
    metrics: 'Across N=1,399 (POETYK PsA-1 N=670, NCT04908202; POETYK PsA-2 N=729, NCT04908189), week-16 ACR20 was 54.2% vs 34.1% with placebo in PsA-1 (OR 2.29; 95% CI 1.67–3.13; P<0.0001) and 54.2% (169/312) vs 39.4% (123/312) with placebo in PsA-2 (P=0.0002), with significant improvements across skin and domain endpoints.',
    finding: 'Positive phase 3 results across joints and skin in POETYK PsA-1 and PsA-2 supported both US FDA (March 2026) and European Commission (May 2026) approvals.',
    impact: 'First selective TYK2 inhibitor approved for active psoriatic arthritis in both the US and EU, expanding targeted oral options without classic JAK-inhibitor pharmacology.',
    caveats: 'Approved for active adult PsA at 6 mg once daily (FDA March 2026; EC May 2026); long-term comparative safety and radiographic durability continue to be evaluated.',
    sourceVerification: 'Verified actual enrollment (N=1,399), week-16 ACR20 outcomes, and apremilast reference arm against ClinicalTrials.gov NCT04908202/NCT04908189; confirmed FDA (March 6, 2026) and EC (May 8, 2026) approvals.',
  },
  's044-ellis-cyclosporine-dose-ranging-trial': {
    regimenSummary: 'Oral cyclosporine 3, 5, or 7.5 mg/kg/day in divided daily doses versus placebo during the 8-week fixed-dose phase.',
    regimenDetailStatus: 'publication-dose',
  },
  's045-metop': {
    evidenceState: 'Comparative / Randomized',
  },
  's046-cimpact-cimpasi-1-cimpasi-2': {
    endpoint: 'PASI 75 at week 12 (CIMPACT) and week 16 (CIMPASI-1/2)',
    metrics: 'Across approximately 1,020 participants, week-16 PASI 75 ranged from 66.5%–82.6% with certolizumab 200 or 400 mg every 2 weeks versus 3.8%–11.6% with placebo (CIMPASI-1: 6.5%; CIMPASI-2: 11.6%; CIMPACT week 16: 3.8%). At CIMPACT’s week-12 primary endpoint, PASI 75 was 61.3% (200 mg) and 66.7% (400 mg) versus 5.0% placebo and 53.3% etanercept (primary-endpoint placebo range across trials: 5.0%–11.6%); 400 mg was superior and 200 mg noninferior to etanercept.',
  },
  's047-cochrane-psoriasis-network-meta-analysis-2025-update': {
    citationType: 'Bibliographic article citation',
  },
  's050-japanese-phase-3-hydroxychloroquine-trial': {
    administration: 'Oral hydroxychloroquine 200, 300 (alternating 200/400 mg), or 400 mg/day dosed by ideal body weight for 16 weeks.',
    regimenSummary: 'Oral hydroxychloroquine 200 mg/day, 300 mg/day (alternating 200/400 mg), or 400 mg/day dosed by ideal body weight versus placebo for 16 weeks.',
    regimenDetailStatus: 'publication-dose',
  },
  's053-r333-phase-2': {
    intervention: 'Topical R333 (R932333)',
    target: 'Dual JAK/SYK inhibitor',
    administration: 'Topical R333 (R932333) 6% ointment applied twice daily versus vehicle ointment for 4 weeks.',
    regimenSummary: 'Topical R333 (R932333) 6% ointment applied twice daily versus vehicle ointment for 4 weeks.',
    regimenDetailStatus: 'registry-dose',
    impact: 'A useful negative targeted-topical trial that tempered enthusiasm for topical dual JAK/SYK inhibition in CLE.',
    sourceVerification: 'Corrected drug identity, target, and formulation against NCT01597050 (SKINDLE): R333 (R932333) is a topical dual JAK/SYK inhibitor 6% ointment, not a fostamatinib prodrug cream.',
  },
  's059-explorer': {
    regimenSummary: 'Rituximab IV 1,000 mg on days 1, 15, 168, and 182 vs placebo; both arms received oral prednisone 0.5–1.0 mg/kg/day with protocolized taper plus background immunosuppressant.',
    regimenDetailStatus: 'registry-dose',
    metrics: 'N=257. At week 52, overall clinical response (major plus partial BILAG response) was 29.6% with rituximab versus 28.4% with placebo; no statistically significant difference was observed (CMH P=0.9069; primary 3-level Wilcoxon one-sided P=0.4875), and no primary or secondary efficacy endpoint was met.',
    sourceVerification: 'Corrected swapped primary-endpoint proportions to match Merrill et al., Arthritis Rheum 2010 (29.6% rituximab vs 28.4% placebo) and verified NCT00137969 statistical outputs (CMH P=0.9069; primary 3-level Wilcoxon one-sided P=0.4875).',
  },
  's061-tulip-2': {
    status: 'Established / approved for SLE; SC pen (120 mg once weekly) FDA approved April 27, 2026 (BLA 761123)',
    regimenSummary: 'Intravenous anifrolumab 300 mg every 4 weeks in TULIP-2 (subcutaneous pen/pre-filled syringe 120 mg once weekly subsequently FDA approved April 27, 2026 under BLA 761123 based on TULIP-SC).',
    regimenDetailStatus: 'record-dose',
    caveats: 'SLE rather than isolated CLE; herpes zoster risk; original approval required IV infusion (120 mg SC once-weekly pen approved April 2026).',
    notes: 'US FDA approval of Saphnelo 120 mg once-weekly SC pen/pre-filled syringe verified April 27, 2026 (BLA 761123).',
  },
  's062-lilac-part-b': {
    regimenSummary: 'Litifilimab (BIIB059) SC 50 mg, 150 mg, or 450 mg at weeks 0, 2, 4, 8, and 12 versus placebo (Part B, cutaneous lupus erythematosus).',
    regimenDetailStatus: 'registry-dose',
    metrics: 'N=132. At week 16, placebo-adjusted percentage-point differences in CLASI-A change from baseline were −24.3 (50 mg; 95% CI −43.7 to −4.9), −33.4 (150 mg; 95% CI −52.7 to −14.1), and −28.0 (450 mg; 95% CI −44.6 to −11.4); efficacy was not strictly dose-monotonic.',
  },
  's063-amethyst-part-a': {
    regimenSummary: 'Subcutaneous litifilimab every 4 weeks through week 20 with an additional dose at week 2; numeric phase 2/3 dosing arms (Part A = Phase 2, Part B = Phase 3 in NCT05531565) are not itemized in the public registry summary.',
    regimenDetailStatus: 'registry-schedule',
    status: 'Positive phase 3 CLE readout (December 3, 2026; FDA Breakthrough Therapy); regulatory filing engagement planned',
    metrics: 'Phase 2 Part A (N=93): week-16 CLA-IGA-R 0/1 erythema was 14.7% vs 2.9% placebo; week-24 CLASI-50 was 40.8% vs 21.0%. Phase 3 Part B topline (December 3, 2026): met primary endpoint (week-24 CLASI-70, P=0.0001) and all key secondary endpoints (parallel SLE TOPAZ-1/2 phase 3 trials missed week-52 SRI-4).',
    finding: 'Met primary endpoints in both Part A (week-16 erythema 14.7% vs 2.9%) and confirmatory Phase 3 Part B (December 2026; week-24 CLASI-70, P=0.0001) — the first positive registrational Phase 3 trial in CLE (parallel SLE TOPAZ-1/2 trials missed).',
    caveats: 'December 3, 2026 Phase 3 AMETHYST Part B topline results await full peer-reviewed publication and regulatory review; parallel Phase 3 SLE trials (TOPAZ-1/2) missed their primary SRI-4 endpoints.',
  },
  's064-phase-2-iberdomide-sle-trial': {
    trial: 'Iberdomide dose-ranging phase 2 SLE trial',
    administration: 'Oral iberdomide 0.15 mg, 0.30 mg, or 0.45 mg once daily versus placebo for 24 weeks.',
    regimenSummary: 'Oral iberdomide 0.15 mg, 0.30 mg, or 0.45 mg once daily versus placebo for 24 weeks.',
    regimenDetailStatus: 'registry-dose',
    sourceVerification: 'ClinicalTrials.gov NCT03161483 identifies the 0.15 mg, 0.30 mg, and 0.45 mg once-daily arms.',
  },
  's065-paisley-phase-2': {
    regimenSummary: 'Oral deucravacitinib 3 mg twice daily, 6 mg twice daily, or 12 mg once daily versus placebo for 48 weeks.',
    regimenDetailStatus: 'publication-dose',
    status: 'Mixed phase 3 readout (November 25, 2026): POETYK SLE-1 met week-52 SRI-4; POETYK SLE-2 missed due to high placebo response',
    caveats: 'Phase 2 dose arms and multiplicity; not dedicated isolated CLE. Phase 3 results announced November 25, 2026 were mixed (POETYK SLE-1 met week-52 SRI-4 and key secondary endpoints, whereas POETYK SLE-2 missed due to higher-than-expected placebo response; regulatory engagement ongoing).',
  },
  's066-willow-elowen-program': {
    doi: '10.1016/S2665-9913(25)00337-6',
    sourceUrl: 'https://doi.org/10.1016/S2665-9913(25)00337-6',
    citation: 'Morand EF, Werth VP, Wenzel J, et al. Efficacy and safety of enpatoran, a Toll-like receptor 7/8 inhibitor, in patients with skin manifestations of cutaneous lupus erythematosus or systemic lupus erythematosus: findings from Cohort A of a multicentre, international, double-blind, placebo-controlled, dose-finding phase 2 trial (WILLOW). Lancet Rheumatol. 2026;8(7):e513-e527. doi:10.1016/S2665-9913(25)00337-6. (Phase 3 ELOWEN: NCT07332481; NCT07355218.)',
    citationType: 'Bibliographic article citation',
    regimenSummary: 'Oral enpatoran 25 mg, 50 mg, or 100 mg twice daily versus placebo in Phase 2 WILLOW Cohort A (Morand et al., Lancet Rheumatol 2026); Phase 3 ELOWEN (NCT07332481/NCT07355218) administers oral enpatoran twice daily through day 168 (phase 3 numeric dose not publicly itemized).',
    regimenDetailStatus: 'publication-dose',
  },
  's067-vent-03-phase-2a': {
    administration: 'Oral VENT-03 tablet versus placebo.',
    regimenSummary: 'Oral VENT-03 tablet versus placebo. Numeric dose is not disclosed in the linked public registry record.',
    regimenDetailStatus: 'dose-not-reported',
    routeGroup: 'Oral / dietary',
    n: 'Planned 24',
    status: 'Active, not recruiting (NCT07260877; planned target N=24)',
    sourceVerification: 'Route corrected from subcutaneous to oral tablet based on linked ClinicalTrials.gov NCT07260877; enrollment reflects planned target and status refreshed to active, not recruiting.',
  },
  's069-early-hydroxychloroquine-cle-to-sle-progression-cohort': {
    evidenceState: 'Observational / Supportive',
  },
  's071-pooled-five-trial-belimumab-mucocutaneous-analysis': {
    routeGroup: 'Multiple routes',
  },
  's072-belimumab-cle-systematic-review-and-meta-analysis': {
    routeGroup: 'Multiple routes',
  },
  's074-cle-topical-treatment-network-meta-analysis': {
    notes: 'Newly identified in the supplied report. Published online August 2024 (PubMed PubDate 2024); print issue January 2025 (Clin Exp Dermatol 2025;50(1):21-28).',
  },
  's075-dalakas-crossover-rct': {
    metrics: 'N=15 (12 evaluable through crossover). Nine of 12 patients experienced major improvement in muscle strength and neuromuscular symptom scores during IVIG treatment periods, compared with 0 of 11 during placebo periods.',
  },
  's077-proderm': {
    impact: 'Led to the first FDA-approved IVIG (and first therapy approved via a modern phase 3 RCT) for adult dermatomyositis, formalizing IVIG dosing (systemic corticosteroids and Acthar Gel carry longstanding dermatomyositis labels).',
  },
  's078-proderm-cutaneous-post-hoc': {
    citationType: 'Bibliographic article citation',
  },
  's079-artemis-delayed-start-trial': {
    finding: 'Eight of 19 evaluable patients (42%) met the IMACS definition of improvement at 6 months, with earlier response in the immediate-treatment arm.',
  },
  's081-phase-2-skin-predominant-dm-trial': {
    trial: 'Lenabasum skin-predominant dermatomyositis phase 2 trial',
    year: '2022',
    yearNum: 2022,
    notes: 'DOI corrected during citation-level audit to 10.1016/j.jid.2022.03.029 and year aligned with 2022 full JID publication (initial conference data presented 2018).',
  },
  's082-resolve-1': {
    trial: 'DETERMINE',
    nct: 'NCT03813160',
    registryUrl: 'https://clinicaltrials.gov/study/NCT03813160',
    sourceUrl: 'https://clinicaltrials.gov/study/NCT03813160',
    citation: 'ClinicalTrials.gov. DETERMINE: Trial to Evaluate Efficacy and Safety of Lenabasum in Dermatomyositis. Identifier: NCT03813160. Bethesda, MD: U.S. National Library of Medicine.',
    administration: 'Oral lenabasum 20 mg twice daily, 5 mg twice daily, or placebo twice daily; planned for 52 weeks and stopped after all participants completed week 28.',
    regimenSummary: 'Oral lenabasum 20 mg twice daily, 5 mg twice daily, or placebo twice daily; planned for 52 weeks and stopped after all participants completed week 28.',
    regimenDetailStatus: 'registry-dose',
    sourceVerification: 'Registry identity, citation, and source link corrected to DETERMINE (NCT03813160). The previously listed NCT03398837 is RESOLVE-1 in diffuse cutaneous systemic sclerosis, not dermatomyositis.',
    notes: 'Registry identifier, citation, and source URL corrected from unrelated SSc RESOLVE-1 (NCT03398837) to dermatomyositis DETERMINE (NCT03813160).',
  },
  's084-apremilast-open-label-trial': {
    skinDirect: true,
    nct: 'NCT03529955',
    registryUrl: 'https://clinicaltrials.gov/study/NCT03529955',
    doi: '10.1001/jamadermatol.2022.3917',
    sourceUrl: 'https://doi.org/10.1001/jamadermatol.2022.3917',
    metrics: 'N=8 (NCT03529955). Seven of 8 patients (87.5%) achieved an overall clinical response at 3 months (12 weeks), with a mean CDASI-A decrease of 12.9 points (P<0.001); the small single-arm design provides no concurrent comparator.',
    citation: 'Bitar C, Ninh T, Brag K, et al. Apremilast in recalcitrant cutaneous dermatomyositis: a nonrandomized controlled trial. JAMA Dermatol. 2022;158(12):1357-1366. doi:10.1001/jamadermatol.2022.3917.',
    citationType: 'Bibliographic article citation',
    sourceVerification: 'Replaced N=5 Japanese phase 1b citation (Konishi et al., J Dermatol 2022) with the N=8 US open-label study matching the record metrics (Bitar et al., JAMA Dermatol 2022; PMID 36197661; NCT03529955).',
  },
  's085-phase-2-randomized-trial': {
    auditOnly: true,
    trial: 'Brepocitinib adult dermatomyositis phase 2 record — quarantined',
    displayTitle: 'Brepocitinib for adult dermatomyositis — quarantined source-mismatched record',
    administration: 'Dose not reportable: the cited registry does not describe brepocitinib or dermatomyositis.',
    regimenSummary: 'Dose not reportable: the cited registry does not describe brepocitinib or dermatomyositis.',
    regimenDetailStatus: 'source-mismatch',
    category: 'Unverified — source mismatch',
    grade: 'U',
    status: 'Quarantined pending a correct primary source; excluded from efficacy interpretation.',
    evidenceState: QUARANTINE_STATE,
    year: 'Unverified',
    yearNum: null,
    target: '',
    design: 'Unverified',
    designGroup: '',
    n: 'Unverified',
    comparator: 'Unverified',
    endpoint: 'Unverified',
    population: 'Unverified',
    routeGroup: '',
    skinDirect: null,
    skinRelevance: 'Unverified',
    metrics: 'No verified phase 2 efficacy result is reported. The cited NCT04027101 is BACHELOR, a baricitinib trial in polymyalgia rheumatica. The verified brepocitinib dermatomyositis evidence is the separately listed VALOR phase 3 trial (NCT05437263).',
    finding: 'Source mismatch; no phase 2 efficacy inference is retained.',
    impact: 'None assigned. This record is quarantined until a matching primary source is supplied.',
    caveats: 'The prior registry identifier, disease, intervention, sample, dosing, and efficacy narrative did not resolve to the same study.',
    nct: '',
    doi: '',
    sourceUrl: '',
    registryUrl: '',
    citation: 'Quarantined dashboard record. Rejected identifier: NCT04027101 (BACHELOR; baricitinib in polymyalgia rheumatica). No matching brepocitinib dermatomyositis phase 2 primary source verified as of 2026-08-12.',
    citationType: 'Quarantined source-mismatch record',
    sourceVerification: 'Rejected NCT04027101: the registry describes baricitinib for polymyalgia rheumatica, not brepocitinib for dermatomyositis.',
    notes: 'Quarantined on 2026-08-12 after direct ClinicalTrials.gov identity reconciliation.',
  },
  's086-valor': {
    evidenceState: 'Landmark / Pivotal',
    status: 'FDA approved (Lisraya 30 mg once daily, August 27, 2026; NDA 220106) — first targeted oral therapy approved for adult dermatomyositis',
    metrics: 'At week 52, mean Total Improvement Score was 46.5 with brepocitinib 30 mg versus 31.2 with placebo (difference 15.3; 95% CI 6.7–24.0; P<0.001). Among patients with baseline CDASI-A >14, skin remission (CDASI-A ≤5) was 44% versus 21%, and glucocorticoid discontinuation was more frequent with brepocitinib 30 mg (42%) than with placebo (23%). The 15-mg arm did not meet the primary comparison.',
    impact: 'First FDA-approved targeted oral therapy for adult dermatomyositis (Lisraya 30 mg once daily, approved August 27, 2026), transforming steroid-sparing management.',
    caveats: 'Carries the FDA JAK-inhibitor class boxed warning (serious infections, mortality, malignancy, major adverse cardiovascular events [MACE], and thrombosis); serious infections were more frequent at 30 mg (10% vs 1%); FDA approved at 30 mg once daily (15 mg did not meet the primary endpoint).',
    notes: 'FDA approved August 27, 2026 (NDA 220106, Lisraya) based on VALOR (NEJM 2026).',
  },
  's087-phase-2-proof-of-concept': {
    trial: 'Dazukibart phase 2 dermatomyositis trial',
    nct: 'NCT03181893',
    registryUrl: 'https://clinicaltrials.gov/study/NCT03181893',
    administration: 'Intravenous dazukibart 150 mg or 600 mg every 4 weeks for 3 doses versus placebo.',
    regimenSummary: 'Intravenous dazukibart 150 or 600 mg every 4 weeks for 3 doses versus placebo.',
    regimenDetailStatus: 'publication-dose',
    sourceVerification: 'Dose and schedule verified against the primary Lancet report, DOI 10.1016/S0140-6736(24)02071-3 (trial registration NCT03181893).',
  },
  's088-phase-3-program-open-label-extension': {
    trial: 'Dazukibart phase 3 IIM open-label extension',
    design: 'Phase 3 open-label extension',
    designGroup: 'Prospective / open-label',
    comparator: 'None (open-label extension)',
    administration: 'Intravenous dazukibart every 4 weeks; the numeric dose is not disclosed in the public registry record.',
    regimenSummary: 'Intravenous dazukibart every 4 weeks; numeric dose not disclosed in the public registry record.',
    regimenDetailStatus: 'registry-schedule',
    finding: 'Open-label phase 3 extension study is ongoing; no confirmatory efficacy results available.',
  },
  's089-imo-8400-phase-2': {
    regimenSummary: 'Subcutaneous IMO-8400 0.6 mg/kg or 1.8 mg/kg once weekly for 24 weeks versus placebo (Kim et al., JAAD 2021; exact numeric doses omitted from linked ClinicalTrials.gov arm labels).',
    regimenDetailStatus: 'publication-dose',
  },
  's090-printo-juvenile-dm-trial': {
    nct: 'NCT00323960',
    registryUrl: 'https://clinicaltrials.gov/study/NCT00323960',
    regimenSummary: 'Three IV methylprednisolone pulses (30 mg/kg/day), then oral prednisone 2 mg/kg/day tapered alone or combined with oral cyclosporine 4–5 mg/kg/day or oral/SC methotrexate 15–20 mg/m² once weekly.',
    regimenDetailStatus: 'publication-dose',
    metrics: 'N=139. At month 6, PRINTO 20 response was 72% (33/46) with prednisone plus methotrexate, 70% (32/46) with prednisone plus cyclosporine, and 51% (24/47) with prednisone alone (P=0.0228 [reported as 0.023] for pooled combination arms [71%, 65/92] vs prednisone alone). Combination therapy improved steroid withdrawal, with methotrexate favored over cyclosporine on tolerability.',
    finding: 'At month 6, PRINTO 20 improvement occurred in 72% with prednisone plus methotrexate, 70% with prednisone plus cyclosporine, and 51% with prednisone alone (P=0.023 for pooled combination arms vs prednisone alone); methotrexate was better tolerated than cyclosporine.',
    sourceVerification: 'Added verified PRINTO JDM registry NCT00323960, full induction dosing, cyclosporine arm (70%, 32/46), and clarified that P=0.0228 tests pooled combination arms (65/92) vs prednisone alone (24/47).',
  },
  's091-prospective-tofacitinib-early-intervention-study': {
    evidenceState: 'Observational / Supportive',
    designGroup: 'Prospective / open-label',
  },
  's092-japanese-multicenter-prospective-triple-therapy-study': {
    evidenceState: 'Observational / Supportive',
    designGroup: 'Prospective / open-label',
  },
  's093-nejm-autoimmune-car-t-case-series': {
    metrics: 'Among 15 refractory autoimmune-disease patients treated with a single CD19 CAR-T infusion (8 SLE, 3 IIM, 4 SSc), all 3 patients with refractory idiopathic inflammatory myopathy achieved major clinical improvement and discontinued immunosuppressive therapy; evidence is uncontrolled.',
    notes: 'Subgroup view (3 IIM patients) of the single N=15 cohort reported in Müller et al., NEJM 2024 (doi:10.1056/NEJMoa2308917); cross-referenced with the systemic sclerosis subgroup record (s122) — do not double-count total patients.',
  },
  's094-alkivia': {
    nct: 'NCT05523167',
    registryUrl: 'https://clinicaltrials.gov/study/NCT05523167',
    n: '265',
    status: 'Positive phase 3 readout (August 2026; ACR November 2026); IMNM sBLA planned late 2026 (FDA Breakthrough Therapy)',
    metrics: 'N=265 (NCT05523167). Phase 3 ALKIVIA topline results (August 17, 2026; ACR November 2026): combined IMNM+DM week-52 mean TIS was 47.95 with efgartigimod PH20 SC vs 32.56 with placebo (+15.4; P=0.0011). Subgroup mean TIS difference was +14.8 in IMNM (P=0.0048) and +14.5 in DM (51.51 vs 36.96; P=0.1093, not statistically significant).',
    finding: 'Met primary week-52 TIS endpoint in the combined IIM cohort (+15.4 vs placebo, P=0.0011) and IMNM subgroup (P=0.0048); the smaller DM subgroup showed a +14.5 numeric gain that did not reach statistical significance (P=0.1093).',
    caveats: 'Topline and conference results (August/November 2026) await full peer-reviewed publication; statistically significant benefit was driven by IMNM whereas the smaller DM subgroup was not statistically significant (P=0.1093).',
    citation: 'ClinicalTrials.gov. ALKIVIA: A Study to Investigate the Efficacy and Safety of Efgartigimod PH20 SC in Adult Participants With Active Idiopathic Inflammatory Myopathy. Identifier: NCT05523167. Bethesda, MD: U.S. National Library of Medicine; phase 3 topline reported August 17, 2026 (ACR November 2026).',
    citationType: 'Registry / program citation',
    sourceUrl: 'https://clinicaltrials.gov/study/NCT05523167',
    sourceVerification: 'Assigned verified ClinicalTrials.gov identifier NCT05523167 (N=265), replaced placeholder investigators citation, and added August 17, 2026 / ACR November 2026 positive phase 3 ALKIVIA results.',
  },
  's096-rituximab-iim-systematic-review-and-meta-analysis': {
    citationType: 'Bibliographic article citation',
  },
  's099-relaxin-phase-3': {
    regimenSummary: 'Continuous subcutaneous infusion of recombinant human relaxin 10 or 25 µg/kg/day versus placebo for 24 weeks.',
    regimenDetailStatus: 'publication-dose',
    metrics: 'N=231 (Khanna et al., Arthritis Rheum 2009). Continuous SC relaxin (10 or 25 µg/kg/day) did not significantly improve mRSS versus placebo at weeks 4, 12, or 24; forced vital capacity declined significantly in relaxin arms, and serious renal adverse events occurred in 7 relaxin-treated patients versus 0 with placebo after treatment cessation.',
  },
  's100-cat-192-phase-1-2': {
    regimenSummary: 'Intravenous CAT-192 (metelimumab) 0.5, 5, or 10 mg/kg versus placebo on day 0 and weeks 6, 12, and 18.',
    regimenDetailStatus: 'publication-dose',
  },
  's102-scleroderma-lung-study-i': {
    regimenSummary: 'Oral cyclophosphamide initiated at 1 mg/kg/day (nearest 25 mg) and escalated monthly up to 2 mg/kg/day for 12 months versus placebo.',
    regimenDetailStatus: 'registry-dose',
  },
  's103-scleroderma-lung-study-ii': {
    regimenSummary: 'Oral mycophenolate mofetil titrated up to 1.5 g twice daily for 24 months versus oral cyclophosphamide up to 2 mg/kg/day for 12 months followed by 12 months of placebo.',
    regimenDetailStatus: 'registry-dose',
  },
  's105-focussced': {
    skinDirect: true,
  },
  's106-desires': {
    caveats: 'Small, single-country trial; organ and long-term outcomes remain less certain; rituximab carries FDA boxed warnings for fatal infusion-related reactions, severe mucocutaneous reactions, HBV reactivation, and PML.',
  },
  's108-romilkimab-phase-2': {
    evidenceState: 'Comparative / Randomized',
  },
  's109-rise-ssc': {
    regimenSummary: 'Oral riociguat starting at 0.5 mg three times daily, up-titrated by 0.5 mg every 2 weeks up to 2.5 mg three times daily, versus placebo for 52 weeks.',
    regimenDetailStatus: 'registry-dose',
  },
  's110-pomalidomide-phase-2': {
    notes: 'Published online November 2017; print issue March 2018 (J Rheumatol 2018;45(3):405-410).',
  },
  's111-phase-2-and-resolve-1': {
    trial: 'Lenabasum SSc program: phase 2 and RESOLVE-1',
    year: '2023',
    yearNum: 2023,
    doi: '10.1002/art.42510',
    sourceUrl: 'https://doi.org/10.1002/art.42510',
    administration: 'Oral lenabasum 5 mg or 20 mg twice daily versus placebo in RESOLVE-1.',
    regimenSummary: 'Oral lenabasum 5 mg or 20 mg twice daily versus placebo in RESOLVE-1.',
    regimenDetailStatus: 'registry-dose',
    notes: 'Year aligned with 2023 RESOLVE-1 full publication (Spiera et al., Arthritis Rheumatol 2023; initial phase 3 topline reported 2020).',
  },
  's113-assist': {
    nct: 'NCT00278525',
    registryUrl: 'https://clinicaltrials.gov/study/NCT00278525',
    regimenSummary: 'Conditioning with cyclophosphamide 200 mg/kg plus rabbit ATG 6.5 mg/kg followed by unmanipulated autologous stem cells, vs IV cyclophosphamide 1,000 mg/m² monthly for 6 months.',
    regimenDetailStatus: 'publication-dose',
    sourceVerification: 'Assigned NCT00278525 (ASSIST, previously misattributed to ASTIS s114) and publication-verified regimen.',
  },
  's114-astis': {
    nct: 'ISRCTN54371254',
    registryUrl: 'https://www.isrctn.com/ISRCTN54371254',
    regimenSummary: 'Mobilization with cyclophosphamide 4 g/m² and conditioning with cyclophosphamide 200 mg/kg plus rabbit ATG 7.5 mg/kg followed by CD34+-selected autologous HSCT, vs IV cyclophosphamide 750 mg/m² monthly for 12 months.',
    regimenDetailStatus: 'publication-dose',
    sourceVerification: 'Corrected registry identifier from NCT00278525 (which is ASSIST, s113) to ISRCTN54371254 (ASTIS).',
    notes: 'Registry identifier corrected from ASSIST (NCT00278525) to ASTIS (ISRCTN54371254).',
  },
  's115-scot': {
    regimenSummary: 'Myeloablative total-body irradiation (800 cGy), cyclophosphamide 120 mg/kg, and equine ATG 90 mg/kg followed by CD34+-selected autologous HSCT, vs IV cyclophosphamide 500 mg/m² then 11 monthly infusions of 750 mg/m².',
    regimenDetailStatus: 'registry-dose',
  },
  's116-rapids-2': {
    administration: 'Oral bosentan 62.5 mg twice daily for 4 weeks, then 125 mg twice daily for 20 weeks, versus placebo.',
    regimenSummary: 'Oral bosentan 62.5 mg twice daily for 4 weeks, then 125 mg twice daily for 20 weeks, versus placebo.',
    regimenDetailStatus: 'publication-dose',
    nct: 'NCT00077584',
    registryUrl: 'https://clinicaltrials.gov/study/NCT00077584',
    sourceVerification: 'Primary publication verified by DOI 10.1136/ard.2010.130658 and reconciled to verified RAPIDS-2 registry NCT00077584 (N=188). The previously listed NCT00301795 is an unrelated follicular-lymphoma trial and was removed.',
    notes: 'Removed unrelated lymphoma registry NCT00301795 and assigned verified RAPIDS-2 registry NCT00077584; identity and regimen verified against the RAPIDS-2 primary publication.',
  },
  's118-belimumab-pilot': {
    doi: '10.1002/art.40358',
    sourceUrl: 'https://doi.org/10.1002/art.40358',
    citation: 'Gordon JK, Martyanov V, Franks JM, et al. Belimumab for the treatment of early diffuse systemic sclerosis: results of a randomized, double-blind, placebo-controlled, pilot trial. Arthritis Rheumatol. 2018;70(2):308-316. doi:10.1002/art.40358.',
    citationType: 'Bibliographic article citation',
    regimenSummary: 'Belimumab IV 10 mg/kg or placebo at weeks 0, 2, and 4, then every 4 weeks through week 48, added to background oral mycophenolate mofetil titrated up to 1 g twice daily (Gordon et al., Arthritis Rheumatol 2018).',
    regimenDetailStatus: 'publication-dose',
    sourceVerification: 'Added Gordon et al., Arthritis Rheumatol 2018 schedule (weeks 0, 2, 4, then every 4 weeks through week 48; doi:10.1002/art.40358) and suppressed raw registry boilerplate.',
  },
  's119-daisy': {
    n: '314',
    administration: 'Subcutaneous anifrolumab once weekly for 52 weeks versus placebo, followed by open-label treatment.',
    regimenSummary: 'Subcutaneous anifrolumab once weekly for 52 weeks versus placebo, followed by open-label treatment; numeric mg dose is not disclosed in the linked public registry summary.',
    regimenDetailStatus: 'registry-schedule',
    routeGroup: 'Subcutaneous',
    status: 'Emerging; phase 3 ongoing (active, not recruiting; primary completion expected ~January 2027)',
    sourceVerification: 'Route corrected from intravenous to subcutaneous once weekly per linked ClinicalTrials.gov NCT05925803 (DAISY; active, not recruiting, actual enrollment N=314; no efficacy readout yet).',
  },
  's120-vay736s12201': {
    n: '203',
    administration: 'Subcutaneous ianalumab versus placebo, followed by open-label extension.',
    regimenSummary: 'Subcutaneous ianalumab versus placebo, followed by open-label extension. Numeric dose is not disclosed in the linked public registry summary.',
    regimenDetailStatus: 'dose-not-reported',
    routeGroup: 'Subcutaneous',
    status: 'Active, not recruiting (NCT06470048; actual N=203)',
    sourceVerification: 'Route corrected from intravenous to subcutaneous per linked ClinicalTrials.gov NCT06470048; enrollment and status refreshed (N=203 actual; active, not recruiting).',
  },
  's121-mt-0551-a-301': {
    n: 'Planned 80',
    status: 'Active, not recruiting (per linked registry snapshot)',
    regimenSummary: 'Intravenous inebilizumab on days 1 and 15, then every 26 weeks in open-label phase; numeric mg dose is not itemized in the linked registry summary.',
    regimenDetailStatus: 'registry-schedule',
  },
  's122-nejm-autoimmune-car-t-case-series': {
    notes: 'Subgroup view (4 SSc patients) of the single N=15 cohort reported in Müller et al., NEJM 2024 (doi:10.1056/NEJMoa2308917); cross-referenced with the myositis subgroup record (s093) — do not double-count total patients.',
  },
  's123-reset-ssc': {
    n: 'Planned 37',
  },
  's124-kreuter-randomized-phototherapy-trial': {
    regimenSummary: 'Low-dose UVA1 (20 J/cm²), medium-dose UVA1 (50 J/cm²), or narrowband UVB administered 5 sessions weekly for 8 weeks (40 sessions).',
    regimenDetailStatus: 'publication-dose',
  },
  's125-uva1-dose-comparison-trial': {
    trial: 'Low-dose broad-band UVA comparison trial',
    intervention: 'Low-dose broad-band UVA (5, 10, or 20 J/cm²)',
    comparator: '5 vs 10 vs 20 J/cm² per session (20 sessions)',
    administration: 'Office-based broad-band UVA (320–400 nm) at 5, 10, or 20 J/cm² per session for 20 sessions (cumulative 100, 200, or 400 J/cm²).',
    regimenSummary: 'Broad-band UVA (320–400 nm) at 5, 10, or 20 J/cm² per session for 20 sessions (cumulative 100, 200, or 400 J/cm²).',
    regimenDetailStatus: 'publication-dose',
    n: '78',
    metrics: 'N=78 (63 morphea, 15 systemic sclerosis). Across 20 sessions of broad-band UVA at 5, 10, or 20 J/cm² (cumulative 100, 200, or 400 J/cm²), clinical and histopathologic improvement occurred across all three groups with no statistically significant difference between dose levels.',
    finding: 'All three low-dose broad-band UVA regimens improved morphea and systemic sclerosis skin lesions without a significant advantage for 20 J/cm² over 5 or 10 J/cm².',
    impact: 'Supported lower cumulative broad-band UVA dosing (5–10 J/cm² per session) rather than escalating UVA exposure.',
    sourceVerification: 'Corrected intervention, doses, and sample size (N=78: 63 morphea, 15 SSc) against El-Mofty et al., Photodermatol Photoimmunol Photomed 2004 (DOI 10.1111/j.1600-0781.2004.00081.x); previously mislabeled as high- vs medium-dose UVA1 with N=27.',
  },
  's126-juvenile-localized-scleroderma-rct': {
    regimenSummary: 'Oral methotrexate 15 mg/m² once weekly (max 20 mg) or placebo for 12 months; both arms received oral prednisone 1 mg/kg/day (max 50 mg) for 3 months followed by taper.',
    regimenDetailStatus: 'publication-dose',
  },
  's128-multicenter-abatacept-cohort': {
    routeGroup: 'Multiple routes',
  },
  's138-japanese-ivig-randomized-trial': {
    regimenSummary: 'Intravenous immune globulin 200 or 400 mg/kg/day versus placebo infused over 5 consecutive days.',
    regimenDetailStatus: 'publication-dose',
  },
  's139-ritux-3': {
    caveats: 'Open-label; rituximab carries FDA boxed warnings for fatal infusion-related reactions, severe mucocutaneous reactions, hepatitis B virus (HBV) reactivation, and progressive multifocal leukoencephalopathy (PML); infection, hypogammaglobulinemia, and relapse risks remain.',
  },
  's140-pemphix': {
    regimenSummary: 'Rituximab IV 1,000 mg on days 1, 15, 168, and 182 vs oral mycophenolate mofetil 500 mg every 12 h titrated to 1 g every 12 h; both arms received an oral glucocorticoid taper.',
    regimenDetailStatus: 'registry-dose',
    caveats: 'One-year horizon; rituximab carries FDA boxed warnings for fatal infusion-related reactions, severe mucocutaneous reactions, HBV reactivation, and PML; infection risk, access, and cost remain important.',
  },
  's142-believe': {
    regimenSummary: 'Oral rilzabrutinib 400 mg twice daily (adjustable up to 600 mg twice daily; Part A, 12 weeks) or 400 mg once daily for 2 weeks escalating to 400 mg twice daily (Part B, 24 weeks) with protocolized low-dose corticosteroids.',
    regimenDetailStatus: 'registry-dose',
  },
  's143-pegasus': {
    regimenSummary: 'Oral rilzabrutinib 400 mg twice daily versus placebo for up to 37 weeks with a tapered corticosteroid regimen, followed by open-label extension.',
    regimenDetailStatus: 'registry-dose',
  },
  's144-address': {
    metrics: 'N=222 (NCT04598451). Primary endpoint of complete clinical remission on minimal prednisone within 30 weeks in pemphigus vulgaris was 44/124 (35.5%) with efgartigimod PH20 SC versus 20/66 (30.3%) with placebo (P=0.60; combined PV+PF 55 vs 24); the pemphigus program was discontinued.',
  },
  's145-reset-pv': {
    status: 'Emerging; DSG3-CAART arm closed to enrollment, CABA-201 sub-study open (NCT04422912)',
    notes: 'ClinicalTrials.gov NCT04422912: DSG3-CAART arm is closed to enrollment; CABA-201 CD19 CAR-T sub-study remains open to enrollment.',
  },
  's146-joly-clobetasol-vs-oral-prednisone': {
    regimenSummary: 'Topical clobetasol propionate 0.05% cream 40 g/day versus oral prednisone 0.5 mg/kg/day (moderate disease) or 1 mg/kg/day (extensive disease).',
    regimenDetailStatus: 'publication-dose',
  },
  's147-mild-regimen-clobetasol-trial': {
    regimenSummary: 'Topical clobetasol propionate 0.05% cream 10–30 g/day tapered over 4 months versus standard 40 g/day tapered over 12 months.',
    regimenDetailStatus: 'publication-dose',
  },
  's148-blister': {
    nct: 'ISRCTN13704604',
    registryUrl: 'https://www.isrctn.com/ISRCTN13704604',
    sourceVerification: 'Registry identity corrected to ISRCTN13704604. The previously listed NCT02226146 is a bertilimumab bullous-pemphigoid study, not BLISTER.',
    notes: 'Registry identifier corrected from unrelated NCT02226146 to ISRCTN13704604.',
  },
  's151-liberty-bp-adept': {
    regimenSummary: 'Dupilumab SC 600 mg loading dose, then 300 mg every 2 weeks, versus placebo; both arms received a protocolized oral corticosteroid taper.',
    regimenDetailStatus: 'publication-dose',
  },
  's152-mepolizumab-bp-trial': {
    administration: 'Intravenous mepolizumab 750 mg once monthly (4 doses over 3 months) versus placebo, added to oral corticosteroid therapy.',
    regimenSummary: 'Intravenous mepolizumab 750 mg once monthly (4 doses over 3 months) versus placebo, added to oral corticosteroid therapy.',
    regimenDetailStatus: 'publication-dose',
    routeGroup: 'Intravenous / infusion',
    sourceVerification: 'Route and regimen corrected to IV 750 mg once monthly per Simon et al. / NCT01705795 (previously mislabeled as subcutaneous).',
  },
  's154-ballad-ballad': {
    registryUrl: 'https://clinicaltrials.gov/study/NCT05267600',
    metrics: 'N=98 in parent BALLAD trial (NCT05267600). Primary endpoint of complete remission off oral corticosteroids at week 36 was 8/50 (16.0%) with efgartigimod PH20 SC versus 2/48 (4.2%) with placebo (cumulative OCS dose 0.242 vs 0.289 mg/kg/day). The sponsor discontinued BP development and terminated the BALLAD+ extension (NCT05681481, N=64) after review did not justify continuation.',
    notes: 'Program discontinued January 2025; primary registry link updated to parent BALLAD RCT (NCT05267600; BALLAD+ extension NCT05681481 terminated).',
  },
  's155-historical-comparative-mmp-studies': {
    evidenceState: 'Observational / Supportive',
    design: 'Two small double-masked RCTs (Foster 1986; N=24 and N=40) and historical comparative series',
    designGroup: 'Other / mixed design',
    doi: '10.1002/14651858.CD004056',
    sourceUrl: 'https://doi.org/10.1002/14651858.CD004056',
    metrics: 'In two small double-masked ocular MMP RCTs (Foster 1986), cyclophosphamide plus prednisone outperformed prednisone alone (12/12 vs 5/12 good response; N=24; RR 2.40, 95% CI 1.23–4.69) and cyclophosphamide outperformed dapsone in severe progressive disease (20/20 vs 14/20; N=40; RR 1.40, 95% CI 1.07–1.90), alongside historical comparative series in milder disease.',
    citation: 'Foster CS. Cicatricial pemphigoid. Trans Am Ophthalmol Soc. 1986;84:527-663. PMID: 3296406. Summarized in: Kirtschig G, Murrell D, Wojnarowska F, Khumalo N. Interventions for mucous membrane pemphigoid and epidermolysis bullosa acquisita. Cochrane Database Syst Rev. 2003;(1):CD004056. doi:10.1002/14651858.CD004056.',
    citationType: 'Bibliographic article citation',
    sourceVerification: 'Replaced placeholder investigators citation with Foster 1986 (PMID 3296406) and Cochrane MMP review (PMID 12535507; doi:10.1002/14651858.CD004056); aligned design and designGroup to reflect two small double-masked RCTs (N=24, N=40) alongside comparative historical series.',
  },
  's156-ivig-prospective-comparative-studies': {
    year: '2004',
    yearNum: 2004,
    doi: '10.1016/j.clim.2003.11.002',
    sourceUrl: 'https://doi.org/10.1016/j.clim.2003.11.002',
    citation: 'Letko E, Miserocchi E, Daoud YJ, Christen W, Foster CS, Ahmed AR. A nonrandomized comparison of the clinical outcome of ocular involvement in patients with mucous membrane (cicatricial) pemphigoid between conventional immunosuppressive and intravenous immunoglobulin therapies. Clin Immunol. 2004;111(3):303-310. doi:10.1016/j.clim.2003.11.002. (See also Foster CS, Ahmed AR. Ophthalmology. 1999;106(11):2136-2143. doi:10.1016/S0161-6420(99)90496-7.)',
    citationType: 'Bibliographic article citation',
    sourceVerification: 'Replaced oral-pemphigoid monotherapy citation (Sami et al., Clin Exp Immunol 2002, N=7) with ocular MMP IVIG comparative primary sources (Letko et al., Clin Immunol 2004; Foster & Ahmed, Ophthalmology 1999).',
  },
  's159-anti-collagen-vii-efgartigimod-study': {
    population: 'Epidermolysis bullosa acquisita (EBA), dystrophic epidermolysis bullosa (DEB/RDEB), or collagen-VII autoantibody disease',
    status: 'Not yet recruiting (per linked registry snapshot; also includes dystrophic epidermolysis bullosa)',
    finding: 'Early-stage study not yet recruiting at registry cutoff; no efficacy data available.',
  },
  's164-efgartigimod-phase-2-feasibility-study': {
    evidenceState: 'Observational / Supportive',
  },
  's166-dupilumab-bp-systematic-review-and-single-arm-meta-analysis': {
    citationType: 'Bibliographic article citation',
  },
  's167-nih-fauci-wolff-prospective-cohorts': {
    year: '1983',
    yearNum: 1983,
    n: '85',
    skinDirect: false,
    doi: '10.7326/0003-4819-98-1-76',
    sourceUrl: 'https://doi.org/10.7326/0003-4819-98-1-76',
    metrics: 'Among 85 patients treated with daily oral cyclophosphamide plus alternate-day prednisone at the NIH (Fauci et al., Ann Intern Med 1983), complete remission was achieved in 79 of 85 (93%), transforming historically fatal GPA into a treatable disease.',
    citation: 'Fauci AS, Haynes BF, Katz P, Wolff SM. Wegener’s granulomatosis: prospective clinical and therapeutic experience with 85 patients for 21 years. Ann Intern Med. 1983;98(1):76-85. doi:10.7326/0003-4819-98-1-76.',
    citationType: 'Bibliographic article citation',
    sourceVerification: 'Replaced placeholder investigators citation with Fauci et al., Ann Intern Med 1983 (PMID 6336643; N=85; 79/85 [93%] complete remission) and aligned year to 1983 (earlier 18-patient report was 1973).',
  },
  's168-cycazarem': {
    administration: 'Oral cyclophosphamide 2 mg/kg/day plus oral prednisolone for remission induction, then switch to oral azathioprine 2 mg/kg/day versus continued oral cyclophosphamide 1.5 mg/kg/day.',
    routeGroup: 'Oral / dietary',
    regimenSummary: 'Oral cyclophosphamide 2 mg/kg/day induction, then randomized at remission to oral azathioprine 2 mg/kg/day versus continued oral cyclophosphamide 1.5 mg/kg/day; all received oral prednisolone.',
    regimenDetailStatus: 'publication-dose',
  },
  's169-cyclops': {
    regimenSummary: 'IV pulse cyclophosphamide 15 mg/kg every 2 weeks for 3 doses then every 3 weeks versus daily oral cyclophosphamide 2 mg/kg/day; both arms received oral glucocorticoids.',
    regimenDetailStatus: 'publication-dose',
  },
  's170-noram': {
    regimenSummary: 'Oral methotrexate 15 mg/week escalated to 20–25 mg/week versus daily oral cyclophosphamide 2 mg/kg/day; both arms received oral prednisolone.',
    regimenDetailStatus: 'publication-dose',
  },
  's171-rave': {
    skinDirect: false,
    caveats: 'Excluded severe renal failure requiring dialysis and ventilated pulmonary hemorrhage; rituximab carries FDA boxed warnings for fatal infusion-related reactions, severe mucocutaneous reactions, HBV reactivation, and PML.',
  },
  's172-rituxvas': {
    regimenSummary: 'Rituximab IV 375 mg/m² once weekly for 4 weeks plus two IV cyclophosphamide 15 mg/kg pulses, versus IV cyclophosphamide 15 mg/kg for 3–6 months followed by oral azathioprine; both arms received glucocorticoids.',
    regimenDetailStatus: 'publication-dose',
    caveats: 'Small; the rituximab arm also received cyclophosphamide pulses; older population; rituximab carries FDA boxed warnings for fatal infusion-related reactions, severe mucocutaneous reactions, HBV reactivation, and PML.',
  },
  's173-mainritsan': {
    skinDirect: false,
    caveats: 'Rituximab carries FDA boxed warnings for fatal infusion-related reactions, severe mucocutaneous reactions, HBV reactivation, and PML; infection, hypogammaglobulinemia, and optimal maintenance duration require individualization.',
  },
  's174-mainritsan2': {
    regimenSummary: 'Biomarker-tailored IV rituximab 500 mg (repeated on CD19+ B-cell return or ANCA rise/reappearance) versus fixed-schedule IV rituximab 500 mg on days 0 and 14 and months 6, 12, and 18.',
    regimenDetailStatus: 'publication-dose',
    caveats: 'Not powered for small differences; biomarkers remain informative but imperfect; rituximab carries FDA boxed warnings for fatal infusion-related reactions, severe mucocutaneous reactions, HBV reactivation, and PML.',
  },
  's175-improve': {
    skinDirect: false,
    regimenSummary: 'Oral mycophenolate mofetil 2 g/day (tapered over follow-up) versus oral azathioprine 2 mg/kg/day (tapered over follow-up) after cyclophosphamide/glucocorticoid induction.',
    regimenDetailStatus: 'publication-dose',
  },
  's176-pexivas': {
    skinDirect: false,
    routeGroup: 'Multiple routes',
    regimenSummary: 'Seven plasma exchanges over 14 days (60 mL/kg) vs none, crossed with reduced-dose vs standard-dose oral glucocorticoid taper after IV methylprednisolone; all received cyclophosphamide or rituximab.',
    regimenDetailStatus: 'publication-dose',
  },
  's177-lovas': {
    skinDirect: false,
    regimenSummary: 'Reduced-dose oral prednisolone 0.5 mg/kg/day versus high-dose prednisolone 1 mg/kg/day, each combined with IV rituximab 375 mg/m² once weekly for 4 weeks.',
    regimenDetailStatus: 'publication-dose',
    caveats: 'Japanese population; excluded the most severe disease; rituximab carries FDA boxed warnings for fatal infusion-related reactions, severe mucocutaneous reactions, HBV reactivation, and PML.',
  },
  's178-advocate': {
    regimenSummary: 'Oral avacopan 30 mg twice daily for 52 weeks versus an oral prednisone taper (starting at 60 mg/day for ≥55 kg or 45 mg/day for <55 kg over 20 weeks), with rituximab or cyclophosphamide background induction.',
    regimenDetailStatus: 'record-dose',
    status: 'EU/EEA authorization revoked (August 6, 2026); US FDA withdrawal proposed (Docket FDA-2026-N-1321; hearing requested July 2026, pending final order)',
    impact: 'The retracted 2021 NEJM efficacy estimates should not be treated as reliable. On August 6, 2026, the European Commission formally revoked EU/EEA marketing authorization following EMA CHMP review; in the US, FDA CDER issued a Notice of Opportunity for a Hearing (Docket FDA-2026-N-1321, April 27, 2026) and Amgen requested a formal hearing (July 2026), with final FDA action pending while the drug remains marketed in the US.',
    notes: 'NEJM publication retracted June 29, 2026 (doi:10.1056/NEJMe2608684). European Commission revoked EU/EEA marketing authorization August 6, 2026; US FDA NOOH (Docket FDA-2026-N-1321, April 27, 2026) remains pending following July 2026 hearing request; serious DILI/VBDS safety signal communicated.',
  },
  's179-ritazarem': {
    regimenSummary: 'Rituximab IV 1,000 mg at months 4, 8, 12, 16, and 20 vs oral azathioprine 2 mg/kg/day (max 200 mg/day) withdrawn by month 27; both arms received a glucocorticoid taper.',
    regimenDetailStatus: 'registry-dose',
    caveats: 'Relapses occurred after therapy stopped and optimal duration remains unresolved; rituximab carries FDA boxed warnings for fatal infusion-related reactions, severe mucocutaneous reactions, HBV reactivation, and PML.',
  },
  's182-ocean': {
    status: 'Positive phase 3 readout (November 25, 2026); global regulatory filings planned H1 2027',
    metrics: 'N=163 (NCT05263934). Headline phase 3 OCEAN results (November 25, 2026): twice-yearly subcutaneous depemokimab met its primary endpoint of non-inferiority to monthly mepolizumab for EGPA remission at weeks 36 and 52, with comparable safety; detailed arm-level percentages await full peer-reviewed publication.',
    finding: 'Twice-yearly depemokimab met the primary phase 3 endpoint of non-inferiority to monthly mepolizumab for EGPA remission (November 2026 readout), with global filings planned for H1 2027.',
    impact: 'Could materially reduce injection burden from monthly to twice-yearly dosing for EGPA if approved following planned H1 2027 regulatory filings.',
    caveats: 'Headline sponsor readout (November 25, 2026) awaits peer-reviewed publication and regulatory review; eosinophil-targeted therapy may not address severe ANCA-vasculitic phenotypes.',
  },
  's183-de-vita-randomized-trial': {
    regimenSummary: 'Intravenous rituximab 1 g on days 0 and 14 (with retreatment permitted on relapse) versus best available conventional therapy.',
    regimenDetailStatus: 'publication-dose',
    caveats: 'Older HCV-treatment context; flare or hyperviscosity risk in high cryoglobulin burden; rituximab carries FDA boxed warnings for fatal infusion-related reactions, severe mucocutaneous reactions, HBV reactivation, and PML.',
  },
  's186-double-blind-colchicine-trial': {
    regimenSummary: 'Oral colchicine 1–2 mg/day (weight-adjusted: 1 mg/day if ≤50 kg, 1.5 mg/day if 51–70 kg, 2 mg/day if >70 kg) versus placebo for 2 years.',
    regimenDetailStatus: 'publication-dose',
    doi: '10.1002/1529-0131(200111)44:11<2686::AID-ART448>3.0.CO;2-H',
    sourceUrl: 'https://doi.org/10.1002/1529-0131(200111)44:11%3C2686::AID-ART448%3E3.0.CO;2-H',
    citation: 'Yurdakul S, Mat C, Tüzün Y, et al. A double-blind trial of colchicine in Behçet’s syndrome. Arthritis Rheum. 2001;44(11):2686-2692. doi:10.1002/1529-0131(200111)44:11<2686::AID-ART448>3.0.CO;2-H.',
    citationType: 'Bibliographic article citation',
    sourceVerification: 'Replaced placeholder investigators citation with Yurdakul et al., Arthritis Rheum 2001 and added weight-based colchicine 1–2 mg/day regimen.',
  },
  's187-thalidomide-rct': {
    trial: 'Thalidomide mucocutaneous Behçet randomized trial',
    metrics: 'N=96 male patients randomized to thalidomide 100 mg/day, 300 mg/day, or placebo for 24 weeks (Hamuryudan et al., Ann Intern Med 1998). Complete response (sustained absence of oral and genital ulcers) occurred in 2/32 (6%) with 100 mg/day, 5/31 (16%) with 300 mg/day, and 0/32 (0%) with placebo (P=0.031); partial ulcer suppression was more common, with rapid recurrence after discontinuation.',
    impact: 'Reduced oral and genital ulcer burden while on therapy, though sustained complete responses were uncommon (6%–16%) and teratogenicity/neuropathy restrict use to exceptional refractory cases.',
    sourceVerification: 'Corrected overstated complete-response rate ("approximately half") against Hamuryudan et al., Ann Intern Med 1998 (6% at 100 mg/day, 16% at 300 mg/day, 0% placebo).',
  },
  's189-phase-2-apremilast-trial': {
    trial: 'Apremilast Behçet oral-ulcer phase 2 trial',
  },
  's192-prospective-and-large-multicenter-cohorts': {
    routeGroup: 'Multiple routes',
    year: '2015',
    yearNum: 2015,
    doi: '10.1016/j.jaut.2015.06.005',
    sourceUrl: 'https://doi.org/10.1016/j.jaut.2015.06.005',
    citation: 'Vallet H, Rivière S, Sanna A, et al.; French Behçet Network. Efficacy of anti-TNF alpha in severe and/or refractory Behçet’s disease: multicenter study of 124 patients. J Autoimmun. 2015;62:67-74. doi:10.1016/j.jaut.2015.06.005. (See also Hatemi G et al., 2018 EULAR Behçet recommendations, doi:10.1136/annrheumdis-2018-213225; note prior Tugal-Tutkun 2005 citation [doi:10.1002/art.21231] was a uveitis-specific N=13 open-label infliximab study.)',
    sourceVerification: 'Replaced uveitis-specific N=13 Tugal-Tutkun 2005 citation (doi:10.1002/art.21231) with multi-organ/mucocutaneous multicenter anti-TNF Behçet cohort (Vallet et al., J Autoimmun 2015, N=124) and EULAR 2018 guideline reference.',
  },
  's194-aramis': {
    regimenSummary: 'Oral colchicine 0.6 mg twice daily, dapsone 150 mg once daily, or azathioprine 2 mg/kg/day for 6 months; non-responders are re-randomized.',
    regimenDetailStatus: 'registry-dose',
  },
  's196-french-and-japanese-cutaneous-pan-cohorts': {
    skinDirect: true,
  },
  's201-dapsone-case-series-evidence': {
    skinDirect: true,
  },
  's202-pillebout-adult-iga-vasculitis-trial': {
    skinDirect: false,
  },
  's205-liberty-ad-solo-1-solo-2': {
    metrics: 'At week 16, IGA 0/1 was achieved by 38% (SOLO 1) and 36% (SOLO 2) with dupilumab every 2 weeks versus 10% and 8% with placebo. EASI 75 was 51% and 44% versus 15% and 12%.',
  },
  's208-be-heard-i-be-heard-ii': {
    metrics: 'At week 16, HiSCR50 with bimekizumab every 2 weeks was 47.8% (138/289) versus 28.7% (21/72) in BE HEARD I and 52.0% versus 32.2% in BE HEARD II; deeper responses increased through week 48.',
    finding: 'Every-2-week bimekizumab achieved HiSCR50 in approximately 48% versus 29% (BE HEARD I) and 52% versus 32% (BE HEARD II); deeper responses increased through week 48.',
    caveats: 'Oral candidiasis is increased; US prescribing information also includes warnings for suicidal ideation and behavior, liver biochemical abnormalities, and inflammatory bowel disease.',
  },
  's210-allegro-2b-3': {
    regimenSummary: 'Oral ritlecitinib 50 mg or 30 mg once daily (each with or without a 200 mg once-daily 4-week loading dose; Sequences A–D) or 10 mg once daily versus placebo; FDA-approved dose is 50 mg once daily.',
    regimenDetailStatus: 'publication-dose',
    caveats: 'Carries FDA JAK-inhibitor class boxed warnings; loading dose was not required for the approved 50 mg once-daily regimen, and longer treatment produces additional responders.',
  },
  's211-thrive-aa1-thrive-aa2': {
    citationType: 'Bibliographic article citation',
    caveats: 'Only the 8 mg twice-daily dose is FDA approved (July 2024; 12 mg twice daily was not approved); carries JAK-inhibitor boxed warnings, CYP2C9 poor-metabolizer contraindication, and twice-daily dosing.',
  },
  's212-true-v1-true-v2': {
    caveats: 'Carries the FDA JAK-inhibitor class boxed warning (serious infections, mortality, malignancy, MACE, thrombosis) despite topical administration; response is gradual, facial repigmentation exceeds body repigmentation, recurrence occurs after stopping, and body-surface-area limits apply.',
  },
  's214-liberty-csu-cupid-a-b-c': {
    evidenceState: 'Landmark / Pivotal',
    nct: 'NCT04180488',
    registryUrl: 'https://clinicaltrials.gov/study/NCT04180488',
    n: '397',
    status: 'FDA approved (April 2025) for adults and adolescents ≥12 years with uncontrolled chronic spontaneous urticaria',
    regimenSummary: 'Subcutaneous dupilumab 600 mg loading dose on day 1, then 300 mg every 2 weeks (adults and adolescents ≥60 kg; 400 mg loading then 200 mg every 2 weeks for adolescents <60 kg), versus placebo plus H1-antihistamines.',
    regimenDetailStatus: 'record-dose',
    metrics: 'N=397 across 3 phase 3 trials (NCT04180488). Week-24 LS mean change vs placebo: CUPID-A (N=138, omalizumab-naïve) UAS7 −20.53 vs −12.00 (diff −8.53, P=0.0003) and ISS7 −10.24 vs −6.01 (diff −4.23, P=0.0005); CUPID-C (N=151, omalizumab-naïve) UAS7 −15.86 vs −11.21 (diff −4.65, P=0.0226) and ISS7 −8.64 vs −6.10 (diff −2.54, P=0.0184); CUPID-B (N=108, omalizumab-IR) UAS7 −14.37 vs −8.54 (diff −5.8, P=0.0390) and ISS7 −7.68 vs −4.81 (nominal P=0.0449, not significant at interim α=0.043).',
    citation: 'Maurer M, Casale TB, Saini SS, et al. Dupilumab in patients with chronic spontaneous urticaria (LIBERTY-CSU CUPID): two randomized, double-blind, placebo-controlled, phase 3 trials. J Allergy Clin Immunol. 2024;154(1):184-194. doi:10.1016/j.jaci.2024.01.028; Casale TB, Saini SS, Ben-Shoshan M, et al. Dupilumab in patients with chronic spontaneous urticaria: phase 3 LIBERTY-CSU CUPID randomized clinical trials. JAMA Dermatol. 2026;162(4):350-358. doi:10.1001/jamadermatol.2025.6023.',
    citationType: 'Bibliographic article citation',
  },
};

const GENERIC_TITLE = /^(?:phase\s*[123](?:a|b)?|randomi[sz]ed(?: controlled)? trial|open-label trial|prospective study)/i;
// Match true drug doses (comma-formatted or decimal mg, g/grams, mcg, IU, mL, cGy/Gy,
// J/cm², or topical/product % concentrations either before or after formulation nouns —
// never bare efficacy percentages like "PASI 50%").
const DOSE_PATTERN = /(?:\b(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?[\s-]*(?:mg|milligrams?|g|grams?|mcg|µg|ug|units?|iu|mL|ml|cGy|Gy)(?=\s|[),.;/]|$)|\b(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?[\s-]*(?:mg|g|mcg|µg|ug)\s*\/\s*(?:kg|day|week|m2|m²)(?=\s|[),.;/]|$)|\b(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?[\s-]*(?:J|mJ)\s*\/\s*cm(?:2|²)(?=\s|[),.;/]|$)|\b\d+(?:\.\d+)?\s*%(?:\s*w\/w)?\s+(?:[a-z0-9-]+\s+){0,2}(?:cream|ointment|gel|foam|lotion|solution|suspension|shampoo|topical|emulsion)\b|\b(?:cream|ointment|gel|foam|lotion|solution|suspension|shampoo|topical|emulsion|Octagam)[,\s]+\d+(?:\.\d+)?\s*%)/i;
const VARIABLE_REGIMEN_PATTERN = /(?:systematic review|meta-analysis|network meta-analysis|evidence synthesis|case series|cohort evidence|across .* trials|no single administration)/i;
const PLACEBO_ITEM_PATTERN = /^(?:placebo|vehicle|matching placebo|saline)\b/i;
const PLACEBO_DESC_ONLY_PATTERN = /^(?:(?:participants?|subjects?|patients?)\s+(?:will\s+)?(?:receiv(?:e|ed|ing)|applied|randomized to)\s+)?(?:(?:matching|identical|normal)\s+)?(?:placebo|vehicle|saline)\b/i;
const REGISTRY_BOILERPLATE_PATTERN = /(?:at no cost to the patient|will of course be covered by the study|references provided in citation section|consent form)/i;
const PLACEHOLDER_INVESTIGATORS_PATTERN = /^.+?\binvestigators\.\s+/i;
const GENERIC_DOSE_WORDS = new Set([
  'placebo', 'vehicle', 'saline', 'matching', 'matched', 'identical', 'normal',
  'tablet', 'tablets', 'capsule', 'capsules', 'injection', 'injections', 'infusion', 'infusions',
  'cream', 'ointment', 'foam', 'lotion', 'solution', 'suspension', 'shampoo', 'topical', 'emulsion',
  'oral', 'orally', 'subcu', 'subcutaneous', 'subcutaneously', 'intravenous', 'intravenously',
  'once', 'twice', 'daily', 'weekly', 'every', 'week', 'weeks', 'month', 'months', 'days', 'year', 'years',
  'dose', 'doses', 'dosing', 'from', 'thru', 'through', 'until', 'then', 'with', 'without',
  'during', 'period', 'phase', 'milligram', 'milligrams', 'gram', 'grams', 'units',
  'given', 'administered', 'applied', 'receive', 'received', 'receiving', 'subjects', 'patients', 'participants',
]);

export const EVIDENCE_DETAIL_RELEASE_EXPECTATIONS = Object.freeze({
  studies: 214,
  quarantined: 1,
  regimenDetailCounts: Object.freeze({
    'record-dose': 71,
    'registry-dose': 27,
    'publication-dose': 40,
    'variable-regimen': 20,
    'registry-schedule': 4,
    'dose-not-reported': 51,
    'source-mismatch': 1,
  }),
});

function lowerInitial(value) {
  if (!value) return '';
  return value[0].toLowerCase() + value.slice(1);
}

function unique(values) {
  return [...new Set(values.filter(Boolean))];
}

function registryIdentifiers(value) {
  return String(value || '').match(/NCT\d{8}/g) || [];
}

function cleanRegistryText(value) {
  return String(value || '')
    .replace(/\\\^2/g, '²')
    .replace(/\\([&\-<>[\]*_])/g, '$1')
    .replace(/(?:^|\s)\*\s+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function truncateClause(text, maxLen = 240) {
  if (text.length <= maxLen) return text;
  const slice = text.slice(0, maxLen - 1);
  const sentenceEnd = Math.max(slice.lastIndexOf('. '), slice.lastIndexOf('; '));
  if (sentenceEnd >= Math.floor(maxLen * 0.55)) {
    return slice.slice(0, sentenceEnd + 1).trim();
  }
  const wordEnd = slice.lastIndexOf(' ');
  return `${(wordEnd > 40 ? slice.slice(0, wordEnd) : slice).trim()}…`;
}

function hasActiveDrugWord(clause) {
  const words = clause.toLowerCase().match(/[a-z]{4,}/g) || [];
  return words.some(word => !GENERIC_DOSE_WORDS.has(word));
}

function isPlaceboOnlyDescription(description) {
  if (!PLACEBO_DESC_ONLY_PATTERN.test(description)) return false;
  const clauses = description
    .split(/(?:[.;]\s+|\s+(?:and|then|followed\s+by|switched?\s+to|cross(?:ed|ing)?\s+over\s+to)\s+)/i)
    .flatMap(part => part.split(/(?<=\b(?:days?|weeks?|wks?|months?|years?|yrs?))\s+(?=[A-Z][a-z])/))
    .map(clause => clause.trim())
    .filter(Boolean);
  return !clauses.some(clause => (
    DOSE_PATTERN.test(clause)
    && !PLACEBO_DESC_ONLY_PATTERN.test(clause)
    && hasActiveDrugWord(clause)
  ));
}

function extractDoseClauses(description, maxLen = 240) {
  if (
    !description
    || !DOSE_PATTERN.test(description)
    || isPlaceboOnlyDescription(description)
    || REGISTRY_BOILERPLATE_PATTERN.test(description)
  ) {
    return [];
  }
  if (description.length <= maxLen) return [description];
  const sentences = description
    .split(/(?<=[.!?])\s+/)
    .flatMap(sentence => {
      if (sentence.length <= maxLen) return [sentence];
      const bySemi = sentence.split(/;\s+/);
      if (bySemi.length > 1) return bySemi;
      const byPhase = sentence.split(
        /(?<!\bPhase)\s+(?=(?:Days?\s+\d|Weeks?\s+\d|Months?\s+\d|Dose\s+reductions?|Extension\s+Phase|Treatment\s+Phase|Maintenance\s+Phase)\b)/i,
      );
      if (byPhase.length > 1) return byPhase;
      return [sentence];
    })
    .map(sentence => sentence.trim())
    .filter(sentence => (
      Boolean(sentence)
      && DOSE_PATTERN.test(sentence)
      && !isPlaceboOnlyDescription(sentence)
      && !REGISTRY_BOILERPLATE_PATTERN.test(sentence)
    ))
    .map(sentence => truncateClause(sentence, maxLen))
    .filter(sentence => DOSE_PATTERN.test(sentence));
  if (!sentences.length) return [];
  const packed = [];
  for (const sentence of sentences) {
    if (packed.length && packed[packed.length - 1].length + 1 + sentence.length <= maxLen) {
      packed[packed.length - 1] = `${packed[packed.length - 1]} ${sentence}`;
    } else {
      packed.push(sentence);
    }
  }
  return packed;
}

function registryDoseDetails(record) {
  if (!record) return [];
  const arms = Array.isArray(record.arms) ? record.arms : [];
  const interventions = Array.isArray(record.interventions) ? record.interventions : [];
  const items = [...arms, ...interventions].filter(item => {
    const type = String(item?.type || '').toUpperCase();
    if (type === 'PLACEBO_COMPARATOR') return false;
    const label = cleanRegistryText(item?.label || item?.name || '');
    if (PLACEBO_ITEM_PATTERN.test(label)) return false;
    return true;
  });
  const details = [];
  for (const item of items) {
    const descClauses = extractDoseClauses(cleanRegistryText(item?.description), 240);
    if (descClauses.length) {
      details.push(...descClauses);
    } else {
      details.push(...extractDoseClauses(cleanRegistryText(item?.name), 240));
    }
  }
  return unique(details).slice(0, 5);
}

export function buildDisplayTitle(study) {
  if (study.displayTitle) return study.displayTitle;
  const trial = String(study.trial || '').trim();
  const intervention = String(study.intervention || 'Intervention').trim();
  const condition = String(study.condition || 'the listed condition').trim();
  if (GENERIC_TITLE.test(trial)) {
    return `${intervention} for ${lowerInitial(condition)} — ${lowerInitial(trial)}`;
  }

  const normalizedTrial = trial.toLowerCase();
  const interventionKey = intervention.toLowerCase().split(/[\s/+(]/)[0];
  if (interventionKey.length > 3 && normalizedTrial.includes(interventionKey)) {
    return `${trial} — ${condition}`;
  }
  return `${trial} — ${intervention} for ${condition}`;
}

function regimenStatusLabel(status) {
  return ({
    'record-dose': 'Dose and schedule reported in the normalized record',
    'registry-dose': 'Dose detail reconciled to linked ClinicalTrials.gov arms',
    'publication-dose': 'Dose detail reconciled to the primary publication',
    'registry-schedule': 'Schedule reported; numeric dose absent from the public registry record',
    'variable-regimen': 'No single dose applies across the included evidence',
    'dose-not-reported': 'Numeric dose not reported in the current normalized record',
    'source-mismatch': 'Do not use: source identity mismatch',
  })[status] || 'Regimen detail status unknown';
}

// A display label is not a participant count. Parse only known formats and
// retain inequality bounds separately from verified exact numeric values.
export function enrollmentFields(raw) {
  const text = String(raw ?? '').trim().replace(/(\d),(?=\d{3}\b)/g, '$1');
  const result = (nUnit, nQualifier, value = null) => ({
    nUnit, nQualifier, nReportedValue: value,
    nNumeric: nUnit === 'participants' && nQualifier === 'exact' ? value : null,
  });
  const other = text.match(/^(\d+)(\+)? (RCTs|studies|treatment courses)$/i);
  if (other) return result(/courses/i.test(text) ? 'courses' : 'studies',
    other[2] ? 'at-least' : 'exact', Number(other[1]));
  const value = text.match(/^(?:Phase \d+: )?(<|~)?(\d+)(?: in SLS-II| pooled| combined| across program| across key reports)?$/i);
  if (value) return result('participants', value[1] === '<' ? 'less-than' :
    value[1] === '~' ? 'approximate' : 'exact', Number(value[2]));
  const planned = text.match(/^(?:Phase \d+ )?(?:planned|target) ~?(\d+)$/i);
  if (planned) return result('participants', 'planned', Number(planned[1]));
  return result('unknown', 'unknown');
}

// This function is embedded in the self-contained browser release below.
export function matchesEnrollment(study, op, expected) {
  if (study.nUnit !== 'participants') return false;
  if (study.nQualifier === 'less-than' && Number.isFinite(study.nReportedValue)) {
    const upper = study.nReportedValue - 1;
    return (op === '<' && upper < expected) || (op === '<=' && upper <= expected);
  }
  const n = study.nNumeric;
  if (study.nQualifier !== 'exact' || !Number.isFinite(n)) return false;
  switch (op) {
    case '<': return n < expected;
    case '<=': return n <= expected;
    case '>': return n > expected;
    case '>=': return n >= expected;
    case ':': case '=': return n === expected;
    default: return false;
  }
}

function publicIndex(study) {
  const fields = ['domain', 'condition', 'intervention', 'displayTitle', 'trial', 'evidenceState', 'grade'];
  if (!study.auditOnly) fields.push('administration', 'target', 'year', 'category', 'design', 'n',
    'comparator', 'population', 'endpoint', 'metrics', 'finding', 'impact', 'caveats', 'status',
    'skinRelevance', 'nct', 'doi', 'citation', 'notes', 'regimenSummary', 'regimenStatusLabel',
    'sourceVerification', 'regimenDetails', 'sourceUrl', 'registryUrl');
  return fields.flatMap(key => study[key]).filter(Boolean).join(' ').toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function normalizeColor(hex) {
  if (typeof hex !== 'string') return hex;
  const low = hex.toLowerCase();
  if (low === '#0f766e') return PALETTE_REPLACEMENTS.teal;
  if (low === '#7c3aed') return PALETTE_REPLACEMENTS.plum;
  return hex;
}

function updateReconciliationAudit(app) {
  if (!Array.isArray(app.reconciliation)) return;
  for (const row of app.reconciliation) {
    if (row['Reported study/source'] === 'ASTERIA I / ASTERIA II / GLACIAL' && row['Identifier'] === '10.1016/j.jaci.2015.08.013') {
      row['Identifier'] = '10.1056/NEJMoa1215372';
    } else if (row['Reported study/source'] === 'CHAMPION' && row['Identifier'] === '10.1016/S0140-6736(07)61325-3') {
      row['Identifier'] = '10.1111/j.1365-2133.2007.08315.x';
    } else if (row['Reported study/source'] === 'EXPRESS' && row['Identifier'] === '10.1016/S0140-6736(05)67769-4') {
      row['Identifier'] = '10.1016/S0140-6736(05)67566-6';
    } else if (row['Reported study/source'] === 'Lenabasum confirmatory program' && row['Evidence-map representation'] === 'RESOLVE-1') {
      row['Identifier'] = 'NCT03813160';
      row['Evidence-map representation'] = 'DETERMINE';
      row['Action / caveat'] = 'Corrected from unrelated SSc RESOLVE-1 (NCT03398837 / 10.1002/art.42510) to dermatomyositis DETERMINE (NCT03813160).';
    } else if (row['Reported study/source'] === 'LIBERTY-BP ADEPT' && /the report's outdated/i.test(row['Action / caveat'] || '')) {
      row['Action / caveat'] = 'Replaced topline wording with the FDA-label analysis and updated to reflect completed phase 3 RCT evidence.';
    }
  }

  const auditUpdates = [
    {
      'Report section': 'Dermatomyositis',
      'Reported study/source': 'DETERMINE (lenabasum phase 3)',
      'Identifier': 'NCT03813160',
      'Disposition': 'Corrected',
      'Evidence-map representation': 's082-resolve-1',
      'Verification conclusion': 'Replaced misattributed SSc RESOLVE-1 identifier/citation (NCT03398837) with dermatomyositis DETERMINE (NCT03813160).',
      'Action / caveat': 'Registry link, citation, and dosing reconciled to NCT03813160.',
    },
    {
      'Report section': 'SSc / Morphea',
      'Reported study/source': 'ASTIS vs ASSIST registry reconciliation',
      'Identifier': 'ISRCTN54371254 / NCT00278525',
      'Disposition': 'Corrected',
      'Evidence-map representation': 's114-astis; s113-assist',
      'Verification conclusion': 'NCT00278525 belongs to ASSIST (s113); ASTIS (s114) is ISRCTN54371254.',
      'Action / caveat': 'Reassigned NCT00278525 to ASSIST and assigned ISRCTN54371254 to ASTIS.',
    },
    {
      'Report section': 'SSc / Morphea',
      'Reported study/source': 'RAPIDS-2 (bosentan digital ulcers)',
      'Identifier': 'NCT00077584 / 10.1136/ard.2010.130658',
      'Disposition': 'Corrected',
      'Evidence-map representation': 's116-rapids-2',
      'Verification conclusion': 'Replaced unrelated follicular-lymphoma registry NCT00301795 with verified RAPIDS-2 registry NCT00077584 (N=188); verified primary publication regimen.',
      'Action / caveat': 'Registry URL updated to NCT00077584; primary publication DOI and dosing retained.',
    },
    {
      'Report section': 'Pemphigus / Pemphigoid',
      'Reported study/source': 'BLISTER (doxycycline vs prednisolone in BP)',
      'Identifier': 'ISRCTN13704604',
      'Disposition': 'Corrected',
      'Evidence-map representation': 's148-blister',
      'Verification conclusion': 'Replaced unrelated bertilimumab NCT02226146 with ISRCTN13704604.',
      'Action / caveat': 'Registry URL updated to ISRCTN13704604.',
    },
  ];
  for (const entry of auditUpdates.reverse()) {
    if (!app.reconciliation.some(r => r['Reported study/source'] === entry['Reported study/source'])) {
      app.reconciliation.unshift(entry);
    }
  }
}

function updateEditorialSections(app) {
  if (Array.isArray(app.alerts)) {
    app.alerts = app.alerts.map(alert => {
      if (/^ADVOCATE:/.test(alert)) {
        return 'ADVOCATE: retracted 2026-06-29; European Commission revoked EU/EEA marketing authorization on 2026-08-06, and US FDA withdrawal proposal (Docket FDA-2026-N-1321; hearing requested July 2026) remains pending alongside a serious DILI/VBDS safety signal.';
      }
      if (/supersede the report's outdated/i.test(alert)) {
        return 'LIBERTY-BP ADEPT: completed phase 3 RCT and 2025 FDA approval established targeted biologic therapy for bullous pemphigoid.';
      }
      return alert;
    });
    const auditAlert = '2026-12-23 cross-verified clinical audit: resolved all Tier 1–3 identity, route, DOI, dosing, efficacy, and safety findings (including envudeucitinib 40 mg BID + Blauvelt 2026 citation, TICOPA ACR20/MDA, EXPLORER P-values, Sotyktu FDA+EC PsA & Lisraya boxed warning, late-2026 Phase 3 readouts for AMETHYST/ALKIVIA/OCEAN/POETYK SLE, avacopan EC revocation, 17 landmark regimens, and placeholder citation cleanup).';
    if (!app.alerts.includes(auditAlert)) app.alerts.unshift(auditAlert);
  }

  if (Array.isArray(app.methods)) {
    for (const m of app.methods) {
      if (m.section && /Amass/i.test(m.section)) {
        m.section = 'Scope boundaries';
        m.details = 'Current scope focuses on psoriasis/PsA, cutaneous lupus, dermatomyositis/IIM, systemic sclerosis/morphea, autoimmune bullous disease, ANCA/Behçet/cutaneous vasculitis, and supplemental AD/HS/AA/vitiligo/CSU trials. Giant cell arteritis (e.g., GiACTA), pyoderma gangrenosum, and cutaneous sarcoidosis are outside the current 214-record scope.';
      }
    }
    if (!app.methods.some(m => m.section === 'Evidence grade definitions')) {
      app.methods.push({
        section: 'Evidence grade definitions',
        details: 'Evidence tiers combine letter quality with numeric subgrade (1 = stronger direct confirmatory or primary-skin evidence; 2 = supportive, smaller, indirect, or secondary evidence). A1/A2: pivotal or supportive multicenter RCTs (A1 synthesis = high-level meta-analysis; A1/N or A2/N = pivotal/randomized trial with negative or mixed primary result). B1/B2: smaller RCTs, phase 2 trials, or controlled comparative studies (B1 synthesis / B2 synthesis = meta-analyses of moderate-certainty or mixed trials; B2/N = negative phase 2). C1/C2: prospective or retrospective cohorts and case series (C1 synthesis = systematic synthesis of observational cohorts). E: early/emerging clinical program without confirmatory phase 3 publication. N: negative/neutral randomized or phase 2 evidence; N/B: negative primary endpoint accompanied by an informative secondary or subgroup signal (e.g., ASSET). U: unverified/quarantined source mismatch. Retracted / regulatory concern: formal journal retraction or regulatory withdrawal proceeding.',
      });
    }
  }

  if (Array.isArray(app.glossary)) {
    const existing = new Set(app.glossary.map(g => String(g['Abbreviation'] || '').toUpperCase()));
    const additions = [
      {
        Abbreviation: 'MDA5',
        'Expanded term': 'Melanoma differentiation-associated protein 5',
        Context: 'Myositis-specific autoantibody associated with rapidly progressive ILD and distinctive cutaneous ulcerations/palmar papules in dermatomyositis (distinct from PsA Minimal Disease Activity, MDA)',
      },
      {
        Abbreviation: 'IIM',
        'Expanded term': 'Idiopathic inflammatory myopathies',
        Context: 'Adult and juvenile dermatomyositis, antisynthetase syndrome, immune-mediated necrotizing myopathy, and polymyositis',
      },
      {
        Abbreviation: 'IVIG',
        'Expanded term': 'Intravenous immune globulin',
        Context: 'High-dose immunomodulatory therapy (typically 2 g/kg divided over 2–5 days every 4 weeks) in dermatomyositis and refractory autoimmune bullous disease',
      },
      {
        Abbreviation: 'SSc-ILD',
        'Expanded term': 'Systemic sclerosis–associated interstitial lung disease',
        Context: 'Leading cause of morbidity and mortality in systemic sclerosis evaluated in SLS-I/II, SENSCIS, and focuSSced',
      },
      {
        Abbreviation: 'IBD',
        'Expanded term': 'Inflammatory bowel disease',
        Context: 'Crohn disease and ulcerative colitis; key safety consideration for IL-17 pathway inhibitors',
      },
    ];
    for (const item of additions) {
      if (!existing.has(item.Abbreviation.toUpperCase())) app.glossary.push(item);
    }
  }
}

export function applyEvidenceDetailCorrections(inputApp, registrySnapshot = { records: {} }) {
  const app = structuredClone(inputApp);
  app.evidenceColors ||= {};
  for (const [k, v] of Object.entries(app.evidenceColors)) {
    app.evidenceColors[k] = normalizeColor(v);
  }
  app.evidenceColors[QUARANTINE_STATE] = QUARANTINE_COLOR;

  if (app.domainMeta) {
    for (const meta of Object.values(app.domainMeta)) {
      if (meta.color?.toLowerCase() === '#7c3aed') {
        meta.color = PALETTE_REPLACEMENTS.plum;
        meta.soft = PALETTE_REPLACEMENTS.plumSoft;
        meta.ink = PALETTE_REPLACEMENTS.plumInk;
      } else {
        meta.color = normalizeColor(meta.color);
      }
    }
  }

  const registryRecords = registrySnapshot.records || {};
  updateReconciliationAudit(app);
  updateEditorialSections(app);

  app.studies = (app.studies || []).map(original => {
    const correction = STUDY_CORRECTIONS[original.id];
    // Retain a redacted notice and its audit trail, never the rejected outcome
    // text, design, enrollment or registry metadata in the analytical record.
    const { id, condition, intervention, domain, domainColor } = original;
    const normalizedDomainColor = normalizeColor(domainColor);
    const study = correction?.auditOnly
      ? { id, condition, intervention, domain, domainColor: normalizedDomainColor, ...correction }
      : { ...original, domainColor: normalizedDomainColor, ...correction };
    Object.assign(study, enrollmentFields(study.n));
    if (study.auditOnly) {
      app.reconciliation ??= [];
      app.reconciliation.unshift({
        'Report section': domain,
        'Reported study/source': study.displayTitle,
        'Identifier': original.nct,
        'Disposition': 'Quarantined',
        'Evidence-map representation': 'Audit notice only',
        'Verification conclusion': study.sourceVerification,
        'Action / caveat': 'Study characteristics and outcomes excluded from analysis, comparisons and CSV. See VALOR for the separate phase 3 record.',
      });
    }
    // Replace placeholder "[title] investigators." citations with honest attribution (P1-31)
    if (!study.auditOnly && PLACEHOLDER_INVESTIGATORS_PATTERN.test(study.citation || '')) {
      study.citation = `Normalized study summary record — no single primary publication assigned (${study.trial}, ${study.year}); see linked PubMed query or registry.`;
      study.citationType = 'Normalized summary record';
    }

    const ids = registryIdentifiers(study.nct);
    if (!study.registryUrl && ids.length) {
      study.registryUrl = `https://clinicaltrials.gov/study/${ids[0]}`;
    }
    const records = ids.map(identifier => ({ identifier, record: registryRecords[identifier] })).filter(item => item.record);
    const doseDetails = unique(records.flatMap(item => registryDoseDetails(item.record)));

    study.regimenSources = records.map(({ identifier, record }) => ({
      identifier,
      title: record.briefTitle || record.officialTitle || identifier,
      checked: record.lastUpdatePostDate || registrySnapshot.retrievedAt || 'not recorded',
      url: `https://clinicaltrials.gov/study/${identifier}`,
    }));

    if (correction?.regimenSummary) {
      // Curated regimenSummary supersedes raw ClinicalTrials.gov arm text to prevent verbose/garbled modal dumps.
      study.regimenDetails = [];
    } else if (!study.regimenSummary) {
      if (VARIABLE_REGIMEN_PATTERN.test(`${study.design || ''} ${study.administration || ''} ${study.trial || ''}`)) {
        study.regimenSummary = `${study.administration} No single dose applies across the included evidence.`;
        study.regimenDetailStatus = 'variable-regimen';
        study.regimenDetails = [];
      } else if (DOSE_PATTERN.test(study.administration || '')) {
        study.regimenSummary = study.administration;
        study.regimenDetailStatus = 'record-dose';
        study.regimenDetails = doseDetails;
      } else if (doseDetails.length) {
        study.regimenSummary = truncateClause(doseDetails.join(' '), 290);
        study.regimenDetailStatus = 'registry-dose';
        study.regimenDetails = doseDetails;
      } else {
        study.regimenSummary = `${study.administration || 'Administration not reported.'} Numeric dose is not reported in the current normalized record.`;
        study.regimenDetailStatus = 'dose-not-reported';
        study.regimenDetails = [];
      }
    } else {
      study.regimenDetails = doseDetails;
    }

    study.regimenStatusLabel = regimenStatusLabel(study.regimenDetailStatus);
    study.sourceVerification ||= ids.length
      ? `Linked registry identifier${ids.length === 1 ? '' : 's'}: ${ids.join(', ')}.`
      : 'No ClinicalTrials.gov identifier is recorded; use the cited primary publication or source record.';
    study.displayTitle = buildDisplayTitle(study);
    study.originalRecordLabel = study.auditOnly ? 'See reconciliation audit' : original.trial;
    study.searchText = publicIndex(study);
    return study;
  });

  const counts = {};
  for (const study of app.studies) counts[study.evidenceState] = (counts[study.evidenceState] || 0) + 1;
  app.stateCounts = { ...(app.stateCounts || {}), ...counts };
  for (const key of Object.keys(app.stateCounts)) {
    if (!counts[key]) app.stateCounts[key] = 0;
  }
  app.meta ||= {};
  app.meta.evidenceDetailRevision = '2026-12-23';
  app.meta.sourceMismatchQuarantined = counts[QUARANTINE_STATE] || 0;
  const eligible = app.studies.filter(s => !s.auditOnly);
  app.meta.directSkin = eligible.filter(s => s.skinDirect).length;
  app.meta.emerging = eligible.filter(s => s.evidenceState === 'Emerging / Active').length;
  app.meta.negative = eligible.filter(
    s => s.evidenceState === 'Negative / Neutral' || s.evidenceState === 'Critical / Retracted',
  ).length;
  app.meta.exactCitations = eligible.filter(
    s => s.citationType === 'Bibliographic article citation',
  ).length;
  app.meta.analyticalRecords = eligible.length;
  delete app.meta.downloads;
  if (Array.isArray(app.methods)) {
    const coverage = app.methods.find(m => m.section === 'Coverage');
    if (coverage) {
      const nonBibEligible = app.meta.analyticalRecords - app.meta.exactCitations;
      coverage.details = `${app.studies.length} records (${app.meta.analyticalRecords} eligible analytical records + ${app.meta.sourceMismatchQuarantined} quarantined audit notice); ${app.meta.exactCitations} eligible records with conventional author–title–journal bibliographic citations; ${nonBibEligible} eligible multi-study, cohort-program, unpublished, or registry-only records with authoritative registry, regulator, or normalized summary citations.`;
    }
  }
  const tally = (rows, key) => Object.fromEntries(
    Object.entries(Object.groupBy(rows.filter(s => s[key] != null), s => s[key]))
      .map(([value, matches]) => [value, matches.length]),
  );
  app.designCounts = tally(eligible, 'designGroup');
  app.routeCounts = tally(eligible, 'routeGroup');
  app.yearCounts = tally(eligible, 'yearNum');
  app.conditionCounts = tally(eligible, 'condition');
  for (const summary of app.domainSummaries || []) {
    if (summary.color?.toLowerCase() === '#7c3aed') {
      summary.color = PALETTE_REPLACEMENTS.plum;
      summary.soft = PALETTE_REPLACEMENTS.plumSoft;
      summary.ink = PALETTE_REPLACEMENTS.plumInk;
    } else {
      summary.color = normalizeColor(summary.color);
    }
    const rows = app.studies.filter(s => s.domain === summary.domain);
    const eligibleRows = rows.filter(s => !s.auditOnly);
    summary.states = tally(rows, 'evidenceState');
    summary.directSkin = eligibleRows.filter(s => s.skinDirect).length;
    summary.emerging = eligibleRows.filter(s => s.evidenceState === 'Emerging / Active').length;
    summary.negative = eligibleRows.filter(
      s => s.evidenceState === 'Negative / Neutral' || s.evidenceState === 'Critical / Retracted',
    ).length;
  }
  app.meta.regimenDetailCounts = app.studies.reduce((result, study) => {
    result[study.regimenDetailStatus] = (result[study.regimenDetailStatus] || 0) + 1;
    return result;
  }, {});
  return app;
}

export function validateEvidenceDetailRelease(app) {
  const expected = EVIDENCE_DETAIL_RELEASE_EXPECTATIONS;
  const studies = app.studies || [];
  if (studies.length !== expected.studies) {
    throw new Error(`Evidence-detail study denominator ${studies.length}; expected ${expected.studies}`);
  }

  const titles = studies.map(study => String(study.displayTitle || '').trim());
  if (titles.some(title => !title)) throw new Error('Evidence-detail release contains a blank display title');
  if (new Set(titles).size !== studies.length) {
    throw new Error('Evidence-detail release contains a duplicate display title');
  }
  if (titles.some(title => GENERIC_TITLE.test(title))) {
    throw new Error('Evidence-detail release contains a generic display title');
  }

  const actualCounts = app.meta?.regimenDetailCounts || {};
  for (const [status, expectedCount] of Object.entries(expected.regimenDetailCounts)) {
    if (actualCounts[status] !== expectedCount) {
      throw new Error(`Evidence-detail ${status} count ${actualCounts[status] ?? 0}; expected ${expectedCount}`);
    }
  }
  const unexpectedStatuses = Object.keys(actualCounts).filter(status => !(status in expected.regimenDetailCounts));
  if (unexpectedStatuses.length) {
    throw new Error(`Evidence-detail release contains unexpected regimen statuses: ${unexpectedStatuses.join(', ')}`);
  }
  const regimenDenominator = Object.values(actualCounts).reduce((sum, count) => sum + count, 0);
  if (regimenDenominator !== studies.length) {
    throw new Error(`Evidence-detail regimen denominator ${regimenDenominator}; expected ${studies.length}`);
  }
  if (app.meta?.sourceMismatchQuarantined !== expected.quarantined) {
    throw new Error(`Evidence-detail quarantine count ${app.meta?.sourceMismatchQuarantined ?? 0}; expected ${expected.quarantined}`);
  }

  const byId = new Map(studies.map(study => [study.id, study]));
  const correctedIdentityChecks = [
    ['s026-pivotal-phase-3-program-and-deucravacitinib-head-to-head', 'NCT06088043; NCT06108544; NCT06973291'],
    ['s027-stride-onward-1-2', 'NCT06586112; NCT06588738'],
    ['s082-resolve-1', 'NCT03813160'],
    ['s087-phase-2-proof-of-concept', 'NCT03181893'],
    ['s094-alkivia', 'NCT05523167'],
    ['s113-assist', 'NCT00278525'],
    ['s114-astis', 'ISRCTN54371254'],
    ['s116-rapids-2', 'NCT00077584'],
    ['s148-blister', 'ISRCTN13704604'],
    ['s085-phase-2-randomized-trial', ''],
  ];
  for (const [id, expectedIdentifier] of correctedIdentityChecks) {
    const study = byId.get(id);
    if (!study || study.nct !== expectedIdentifier) {
      throw new Error(`Evidence-detail identity check failed for ${id}`);
    }
  }
  if (byId.get('s085-phase-2-randomized-trial')?.regimenDetailStatus !== 'source-mismatch') {
    throw new Error('Evidence-detail brepocitinib mismatch is not quarantined');
  }
  return app;
}

function replaceAllRequired(text, needle, replacement, label = needle) {
  if (!text.includes(needle)) throw new Error(`Dashboard evidence-detail transform could not find ${label}`);
  return text.split(needle).join(replacement);
}

function applyDesignContractFixes(html) {
  // 1. Replace stale #0f766e teal and banned #7c3aed violet with Atlas-compatible high-contrast tokens.
  html = html.replace(/#0f766e\b/gi, PALETTE_REPLACEMENTS.teal);
  html = html.replace(/#7c3aed\b/gi, PALETTE_REPLACEMENTS.plum);

  // 2. Replace banned Inter / Roboto font names with clean native system UI stack.
  html = html.replace(
    /font-family:\s*Inter,\s*ui-sans-serif,\s*-apple-system,\s*BlinkMacSystemFont,\s*"Segoe UI",\s*Roboto,\s*Helvetica,\s*Arial,\s*sans-serif;/g,
    'font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;',
  );

  // 3. Remove backdrop-filter blurs and keep sticky surfaces crisp and opaque.
  html = html.replace(/\s*backdrop-filter:\s*blur\([^)]+\);/gi, '');
  html = html.replace(
    /dialog::backdrop\s*\{\s*background:\s*rgba\(7,\s*14,\s*25,\s*\.55\);\s*\}/g,
    'dialog::backdrop { background: rgba(7, 14, 25, .62); }',
  );
  html = html.replace(
    /background:\s*color-mix\(in srgb,\s*var\(--surface\)\s*(?:92|94)%,\s*transparent\);/g,
    'background: var(--surface);',
  );
  return html;
}

export function enhanceDashboardHtml(sourceHtml, registrySnapshot = { records: {} }) {
  const match = sourceHtml.match(DATA_PATTERN);
  if (!match) throw new Error('Dashboard evidence-detail transform could not locate embedded data');
  const app = applyEvidenceDetailCorrections(JSON.parse(match[2]), registrySnapshot);
  let html = sourceHtml.replace(DATA_PATTERN, `$1${JSON.stringify(app)}$3`);

  html = applyDesignContractFixes(html);

  const styles = `
.study-route { -webkit-line-clamp: 4; }
.study-regimen-label { display: block; margin-bottom: 3px; color: var(--muted-2); font-size: 9px; font-weight: 800; letter-spacing: .07em; text-transform: uppercase; }
.regimen-status { display: inline-flex; align-items: center; width: fit-content; margin-top: 7px; padding: 3px 7px; border: 1px solid var(--line); border-radius: 6px; background: var(--surface-2); color: var(--muted); font-size: 9px; font-weight: 700; }
.regimen-status.source-mismatch { border-color: #fecaca; background: #fef2f2; color: #991b1b; }
.regimen-detail-list { margin: 9px 0 0; padding-left: 18px; color: var(--muted); font-size: 11px; }
.source-verification-warning { color: #991b1b; font-weight: 700; }
`;
  html = replaceAllRequired(html, '</style>', `${styles}</style>`, 'closing style tag');

  // Honest hero kicker & spotlight section heading (P1-35, P1-36)
  html = html.replace(
    '<div class="hero-kicker">Verified evidence map · 2026-07-28</div>',
    '<div class="hero-kicker">Evidence map · audited 2026-12-23 · clinical faculty review pending</div>',
  );
  html = html.replace(
    'Practice-changing study spotlights',
    'Key study spotlights',
  );

  // Relabel PubMed search sourceUrl buttons honestly as "PubMed search" (P1-31)
  html = html.replace(
    "linkButton(s.sourceUrl,'Primary source')",
    "linkButton(s.sourceUrl,/pubmed\\.ncbi\\.nlm\\.nih\\.gov\\/\\?term=/i.test(s.sourceUrl||'')?'PubMed search':'Primary source')",
  );

  // Replace stale/missing 2026-07-28 file download links with an honest pending-regeneration notice (P0-12)
  const oldDownloadRenderer = `const d=APP.meta.downloads;const cards=[['Evidence workbook','Complete 214-row evidence map',d.workbook],['Anki deck','642-card APKG',d.anki],['Anki TSV','Editable import fallback',d.tsv],['Deck guide','Import and interpretation notes',d.guide]];$('#downloadGrid').innerHTML=cards.map(([title,desc,file])=>\`<a class="download-card" href="\${escapeHtml(file)}" download><strong>\${escapeHtml(title)}</strong><span>\${escapeHtml(desc)}</span><span class="mono">\${escapeHtml(file)}</span></a>\`).join('');`;
  if (html.includes(oldDownloadRenderer)) {
    html = html.replace(
      oldDownloadRenderer,
      `$('#downloadGrid').innerHTML='<div class="download-card"><strong>Offline bundles paused during revision</strong><span>The 2026-07-28 workbook and Anki deck predate the August/December 2026 audit and quarantine updates and are paused pending regeneration. Use the live Export CSV action in Study Explorer for the current audited 213-record dataset.</span></div>';`,
    );
  }

  html = replaceAllRequired(html, 'highlight(s.trial)', 'highlight(s.displayTitle)', 'highlighted trial labels');
  html = replaceAllRequired(html, 'escapeHtml(s.trial)', 'escapeHtml(s.displayTitle)', 'escaped trial labels');
  html = html.split('${s.trial}').join('${s.displayTitle}');
  html = replaceAllRequired(html, 'highlight(s.administration)', 'highlight(s.regimenSummary)', 'highlighted administration text');
  html = replaceAllRequired(html, 'escapeHtml(s.administration)', 'escapeHtml(s.regimenSummary)', 'escaped administration text');
  html = html.split('${s.administration}').join('${s.regimenSummary}');
  html = html.split('s=>s.administration').join('s=>s.regimenSummary');
  html = html.split("'Administration'").join("'Study regimen'");
  html = html.split('Administration:').join('Study regimen:');
  html = html.split('Intervention / route').join('Intervention / study regimen');

  const plainRegimen = '<div class="study-route">${highlight(s.regimenSummary)}</div>';
  if (html.includes(plainRegimen)) {
    html = html.split(plainRegimen).join('<div class="study-route"><span class="study-regimen-label">Study regimen</span>${highlight(s.regimenSummary)}</div><div class="regimen-status ${escapeHtml(s.regimenDetailStatus)}">${escapeHtml(s.regimenStatusLabel)}</div>');
  } else {
    html = html.replace(/<div class="study-route">\$\{highlight\(s\.regimenSummary\)\}<\/div>/g, '<div class="study-route"><span class="study-regimen-label">Study regimen</span>${highlight(s.regimenSummary)}</div><div class="regimen-status ${escapeHtml(s.regimenDetailStatus)}">${escapeHtml(s.regimenStatusLabel)}</div>');
  }

  const detailSection = '<section class="detail-section"><h3>Administration</h3><p>${escapeHtml(s.regimenSummary)}</p></section>';
  const renamedDetailSection = '<section class="detail-section"><h3>Study regimen</h3><p>${escapeHtml(s.regimenSummary)}<br><span class="regimen-status ${escapeHtml(s.regimenDetailStatus)}">${escapeHtml(s.regimenStatusLabel)}</span></p>${s.regimenDetails?.length?`<ul class="regimen-detail-list">${s.regimenDetails.map(detail=>`<li>${escapeHtml(detail)}</li>`).join(\'\')}</ul>`:\'\'}</section>';
  if (html.includes(detailSection)) html = html.replace(detailSection, renamedDetailSection);
  else {
    const alreadyRenamed = '<section class="detail-section"><h3>Study regimen</h3><p>${escapeHtml(s.regimenSummary)}</p></section>';
    if (html.includes(alreadyRenamed)) html = html.replace(alreadyRenamed, renamedDetailSection);
  }

  const notesMetadata = '<div class="metadata-key">Verification notes</div><div>${escapeHtml(s.notes||\'—\')}</div>';
  const verificationMetadata = '<div class="metadata-key">Original record label</div><div>${escapeHtml(s.originalRecordLabel||\'—\')}</div><div class="metadata-key">Source verification</div><div class="${s.regimenDetailStatus===\'source-mismatch\'?\'source-verification-warning\':\'\'}">${escapeHtml(s.sourceVerification||\'—\')}</div><div class="metadata-key">Regimen provenance</div><div>${escapeHtml(s.regimenStatusLabel||\'—\')}</div><div class="metadata-key">Verification notes</div><div>${escapeHtml(s.notes||\'—\')}</div>';
  if (html.includes(notesMetadata)) html = html.replace(notesMetadata, verificationMetadata);
  else if (html.includes('Verification notes')) html = html.replace('Verification notes', 'Source verification / notes');

  html = html.replaceAll("'Negative / Neutral','Critical / Retracted'];",
    "'Negative / Neutral','Critical / Retracted','Source mismatch / Quarantined'];");
  html = html.replace(
    "const fields=['trial','year'",
    "const fields=['displayTitle','trial','year'",
  );
  html = html.replace(
    "'intervention','administration','target'",
    "'intervention','regimenSummary','regimenDetailStatus','administration','target'",
  );
  html = html.replace(
    "'grade','status'",
    "'grade','evidenceState','status'",
  );
  html = html.replace(
    "'citation','sourceUrl','registryUrl'",
    "'citation','sourceVerification','sourceUrl','registryUrl'",
  );

  if (html.includes('function queryMatch(')) {
    const replace = (before, after) => { html = replaceAllRequired(html, before, after); };
    replace('drug:JAK', 'target:JAK');
    replace('function queryMatch(', matchesEnrollment.toString().replaceAll('\r\n', '\n') + '\nfunction queryMatch(');
    replace("const actual=n.field==='year'?study.yearNum:study.nNumeric; if(!compareNumeric(actual,n.op,n.value))",
      "const matches = n.field === 'year' ? Number.isFinite(study.yearNum) && compareNumeric(study.yearNum,n.op,n.value) : matchesEnrollment(study,n.op,n.value); if(!matches)");
    replace('if(state.yearMin&&s.yearNum<state.yearMin)',
      'if((state.yearMin||state.yearMax)&&!Number.isFinite(s.yearNum))continue; if(state.yearMin&&s.yearNum<state.yearMin)');
    replace('b.nNumeric-a.nNumeric', '(b.nNumeric??-1)-(a.nNumeric??-1)');
    replace('Largest study first', 'Largest exact participant count first');
    replace('year&gt;=2022 n&gt;=100</span>', 'year&gt;=2022 n&gt;=100</span><p>Use n for exact participant counts. A bound such as &lt;100 matches only when it guarantees the comparison. Estimates, targets, unknowns, study counts and treatment courses are excluded.</p>');
    replace('Search all 26 study fields, combine filters, bookmark studies, compare up to four records, and export the current result set.',
      'Search and bookmark records. The redacted quarantine notice is excluded from comparisons and CSV exports.');
    replace('214 studies/programs', '214 records including 1 quarantine notice');
    replace("'Studies / programs'", "'Records incl. notices'");
    replace('data-compare="${s.id}"', '${s.auditOnly ? \'disabled aria-label="Unavailable for comparisons"\' : \'data-compare="\'+s.id+\'"\'}');
    replace('function toggleCompare(id){', 'function toggleCompare(id){ if(byId.get(id)?.auditOnly)return;');
    replace("s.skinDirect?'Direct / strong':'Systemic or indirect'", "s.auditOnly?'Unverified':s.skinDirect?'Direct / strong':'Systemic or indirect'");
    replace('escapeHtml(s.designGroup)', "escapeHtml(s.designGroup || 'Unverified')");
    replace("const rows=state.currentResults;", "const rows=state.currentResults.filter(s=>!s.auditOnly); if(!rows.length){showToast('No eligible records to export');return;}");
    replace("'design','n','comparator'", "'design','n','nNumeric','nUnit','nQualifier','nReportedValue','comparator'");
    // The row itself opens details, but its action buttons must dispatch first.
    replace("if(study){openDetail", "if(study&&!e.target.closest('[data-compare],[data-favorite]')){openDetail");
  }
  if (!html.includes('regimenDetailStatus') || !html.includes('displayTitle') || !html.includes('Source verification')) {
    throw new Error('Dashboard evidence-detail transform failed its output contract');
  }
  return html;
}
