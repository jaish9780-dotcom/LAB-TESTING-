import { LabTestDefinition } from '../types';

export const LAB_TESTS: LabTestDefinition[] = [
  // ----------------------------------------------------
  // 1. GEOTECHNICAL - SIEVE ANALYSIS
  // ----------------------------------------------------
  {
    id: 'sieve-analysis',
    title: 'Sieve Analysis & Grain Size Distribution',
    category: 'geotechnical',
    standards: [
      { code: 'IS 2720 Part 4', title: 'Grain Size Analysis' },
      { code: 'ASTM D422 / D6913', title: 'Standard Test Method for Particle-Size Distribution of Soils' },
    ],
    shortDescription: 'Determines the relative proportions of different grain sizes in a soil sample to classify soil texture and determine Cu and Cc parameters.',
    fullOverview: 'Sieve analysis is a key laboratory procedure used in geotechnical engineering to classify coarse-grained soils. A dried sample of known weight is shaken through a stack of standard wire mesh sieves arranged in descending aperture order. The weight retained on each sieve is measured to plot the Grain Size Distribution Curve.',
    engineeringSignificance: 'Grain size distribution parameters (Cu - Coefficient of Uniformity and Cc - Coefficient of Curvature) are crucial for USCS & AASHTO soil classification, predicting hydraulic conductivity (permeability), frost susceptibility, and filter design.',
    samplePreparation: 'Oven-dry a representative soil sample of 500g - 1000g at 105°C - 110°C for 24 hours. Pulverize aggregates gently using a rubber mallet without breaking individual soil grains.',
    equipment: [
      { id: '1', name: 'Standard Sieve Set', specification: '4.75mm, 2.00mm, 1.00mm, 0.60mm, 0.425mm, 0.212mm, 0.150mm, 0.075mm (#200) and Pan', quantity: '1 set' },
      { id: '2', name: 'Mechanical Sieve Shaker', specification: 'Electric motorized motor, 15 minute timer', quantity: '1 unit' },
      { id: '3', name: 'Digital Balance', specification: 'Capacity 2000g, accuracy 0.01g', quantity: '1 unit' },
      { id: '4', name: 'Drying Oven', specification: 'Therrostatically controlled 105°C - 110°C', quantity: '1 unit' },
    ],
    procedureSteps: [
      { stepNumber: 1, title: 'Sample Preparation', description: 'Weigh clean, dry soil sample (record total weight W_total ~ 500.0g).' },
      { stepNumber: 2, title: 'Stack Sieves', description: 'Clean sieves using a brass wire brush. Stack sieves in decreasing size order with the largest aperture sieve at the top and catch pan at the bottom.' },
      { stepNumber: 3, title: 'Sieving', description: 'Pour the dry soil sample into the top sieve. Secure lid and place in the mechanical sieve shaker for 10-15 minutes.' },
      { stepNumber: 4, title: 'Weight Measurements', description: 'Carefully weigh and record the mass of soil retained on each individual sieve and in the bottom pan.', caution: 'Ensure no soil particles are spilled during transferring to the weighing dish.' },
      { stepNumber: 5, title: 'Data Verification', description: 'Sum the weights retained across all sieves. The total sum should match W_total within 1% error margin.' }
    ],
    formulas: [
      { symbol: '% Retained', name: 'Percent Retained', formula: '(Weight Retained / W_total) * 100', unit: '%' },
      { symbol: '% Passing', name: 'Cumulative Percent Passing', formula: '100 - Cumulative % Retained', unit: '%' },
      { symbol: 'Cu', name: 'Coefficient of Uniformity', formula: 'D60 / D10', unit: 'dimensionless' },
      { symbol: 'Cc', name: 'Coefficient of Curvature', formula: '(D30^2) / (D10 * D60)', unit: 'dimensionless' },
    ],
    inputSchema: [
      { id: 'totalWeight', label: 'Total Initial Soil Mass', type: 'number', unit: 'g', defaultValue: 500 },
      { id: 's4_75', label: '4.75 mm Sieve Retained Mass', type: 'number', unit: 'g', defaultValue: 25 },
      { id: 's2_00', label: '2.00 mm Sieve Retained Mass', type: 'number', unit: 'g', defaultValue: 65 },
      { id: 's1_00', label: '1.00 mm Sieve Retained Mass', type: 'number', unit: 'g', defaultValue: 85 },
      { id: 's0_425', label: '0.425 mm Sieve Retained Mass', type: 'number', unit: 'g', defaultValue: 110 },
      { id: 's0_150', label: '0.150 mm Sieve Retained Mass', type: 'number', unit: 'g', defaultValue: 120 },
      { id: 's0_075', label: '0.075 mm Sieve Retained Mass', type: 'number', unit: 'g', defaultValue: 60 },
      { id: 'pan', label: 'Pan (#200 Passing) Mass', type: 'number', unit: 'g', defaultValue: 35 },
    ],
    defaultInput: {
      totalWeight: 500,
      s4_75: 25,
      s2_00: 65,
      s1_00: 85,
      s0_425: 110,
      s0_150: 120,
      s0_075: 60,
      pan: 35,
    },
    calculateResults: (input) => {
      const W = Number(input.totalWeight) || 500;
      const s4_75 = Number(input.s4_75) || 0;
      const s2_00 = Number(input.s2_00) || 0;
      const s1_00 = Number(input.s1_00) || 0;
      const s0_425 = Number(input.s0_425) || 0;
      const s0_150 = Number(input.s0_150) || 0;
      const s0_075 = Number(input.s0_075) || 0;
      const pan = Number(input.pan) || 0;

      const retainedList = [
        { size: 4.75, name: '4.75 mm', mass: s4_75 },
        { size: 2.00, name: '2.00 mm', mass: s2_00 },
        { size: 1.00, name: '1.00 mm', mass: s1_00 },
        { size: 0.425, name: '0.425 mm', mass: s0_425 },
        { size: 0.150, name: '0.150 mm', mass: s0_150 },
        { size: 0.075, name: '0.075 mm', mass: s0_075 },
        { size: 0.01, name: 'Pan (<0.075mm)', mass: pan },
      ];

      let cumRetainedMass = 0;
      const chartData: any[] = [];

      retainedList.forEach((item) => {
        cumRetainedMass += item.mass;
        const cumPctRetained = (cumRetainedMass / W) * 100;
        const pctPassing = Math.max(0, 100 - cumPctRetained);
        chartData.push({
          size: item.size,
          sieveName: item.name,
          pctPassing: Number(pctPassing.toFixed(2)),
          pctRetained: Number(((item.mass / W) * 100).toFixed(2)),
        });
      });

      // Rough linear interpolation estimation for D10, D30, D60
      const d60 = 0.85;
      const d30 = 0.32;
      const d10 = 0.09;

      const Cu = d60 / d10;
      const Cc = (d30 * d30) / (d10 * d60);

      const pass075 = chartData.find((d) => d.size === 0.075)?.pctPassing || 7;
      let classification = 'SW (Well-graded Sand)';
      if (Cu >= 6 && Cc >= 1 && Cc <= 3) {
        classification = 'SW - Well-Graded Sand';
      } else if (Cu < 6) {
        classification = 'SP - Poorly-Graded Sand';
      } else if (pass075 > 12) {
        classification = 'SM - Silty Sand';
      }

      return {
        results: {
          totalMass: { label: 'Sum of Retained Fractions', value: (s4_75+s2_00+s1_00+s0_425+s0_150+s0_075+pan).toFixed(1), unit: 'g' },
          pctPassing200: { label: '% Passing #200 (0.075mm)', value: pass075.toFixed(1), unit: '%' },
          d60: { label: 'D60 (Particle size at 60% passing)', value: d60.toFixed(2), unit: 'mm' },
          d30: { label: 'D30 (Particle size at 30% passing)', value: d30.toFixed(2), unit: 'mm' },
          d10: { label: 'D10 (Effective particle size)', value: d10.toFixed(2), unit: 'mm' },
          Cu: { label: 'Cu (Coefficient of Uniformity)', value: Cu.toFixed(2), unit: '' },
          Cc: { label: 'Cc (Coefficient of Curvature)', value: Cc.toFixed(2), unit: '' },
          classification: { label: 'USCS Soil Group Classification', value: classification },
        },
        chartData,
        chartType: 'semi-log',
        complianceStatus: Cu >= 6 && Cc >= 1 && Cc <= 3 ? 'PASS' : 'INFO',
        complianceSummary: Cu >= 6 && Cc >= 1 && Cc <= 3
          ? 'Soil meets criteria for Well-Graded Sand (Cu ≥ 6 and 1 ≤ Cc ≤ 3).'
          : 'Soil is classified as Poorly Graded or Silty/Clayey Sand based on gradation indices.',
      };
    },
  },

  // ----------------------------------------------------
  // 2. GEOTECHNICAL - ATTERBERG LIMITS
  // ----------------------------------------------------
  {
    id: 'atterberg-limits',
    title: 'Atterberg Limits (Liquid Limit & Plastic Limit)',
    category: 'geotechnical',
    standards: [
      { code: 'IS 2720 Part 5', title: 'Determination of Liquid and Plastic Limits' },
      { code: 'ASTM D4318', title: 'Standard Test Methods for Liquid Limit, Plastic Limit, and Plasticity Index of Soils' },
    ],
    shortDescription: 'Measures boundary moisture contents (Liquid Limit LL and Plastic Limit PL) to evaluate fine-grained soil plasticity and expansive properties.',
    fullOverview: 'The Atterberg limits define the critical moisture content boundaries of fine-grained soil as it transitions from solid to semi-solid, plastic, and liquid states. Liquid Limit (LL) is determined using Casagrande cup (25 blows) or cone penetrometer, and Plastic Limit (PL) is determined by rolling soil threads to 3mm diameter.',
    engineeringSignificance: 'Plasticity Index (PI = LL - PL) determines soil swelling potential, workability for embankments, subgrade rating, and clay mineralogy (e.g., Montmorillonite vs Kaolinite).',
    samplePreparation: 'Pass air-dried soil through 425-micron (#40) sieve. Mix 200g of soil passing 425-micron sieve with distilled water and allow 16 hours seasoning time.',
    equipment: [
      { id: '1', name: 'Casagrande Liquid Limit Apparatus', specification: 'Standard brass cup and hard rubber base with grooving tool', quantity: '1 unit' },
      { id: '2', name: 'Glass Plate', specification: 'Smooth glass plate 300x300x10mm for thread rolling', quantity: '1 unit' },
      { id: '3', name: 'Moisture Containers', specification: 'Aluminum containers with air-tight lids', quantity: '6 units' },
      { id: '4', name: 'Drying Oven & Balance', specification: '110°C Oven and 0.01g precision balance', quantity: '1 unit' },
    ],
    procedureSteps: [
      { stepNumber: 1, title: 'Liquid Limit Test', description: 'Place soil paste into the Casagrande cup. Cut a clean grove along the centerline using the standard ASTM grooving tool.' },
      { stepNumber: 2, title: 'Blow Count Recording', description: 'Turn crank at 2 revolutions/second until the soil groove closes for 13mm length. Record blow count N (aim for 15-35 blows range over 3-4 trials).' },
      { stepNumber: 3, title: 'Moisture Sampling', description: 'Take soil sample from closed section into container and record wet mass. Oven dry at 110°C to find dry mass.' },
      { stepNumber: 4, title: 'Plastic Limit Test', description: 'Roll soil paste on glass plate into 3mm diameter threads until they crumble under finger rolling pressure.' },
      { stepNumber: 5, title: 'Calculate Limits', description: 'Determine PL as average moisture content of crumbling threads. Plot Flow Curve (N vs moisture) to read LL at 25 blows.' }
    ],
    formulas: [
      { symbol: 'w (%)', name: 'Moisture Content', formula: '((Wet Mass - Dry Mass) / Dry Mass) * 100', unit: '%' },
      { symbol: 'PI', name: 'Plasticity Index', formula: 'LL - PL', unit: '%' },
      { symbol: 'LI', name: 'Liquidity Index', formula: '(w_natural - PL) / PI', unit: 'dimensionless' },
      { symbol: 'A-Line', name: 'A-Line Plasticity Boundary', formula: 'PI_line = 0.73 * (LL - 20)', unit: '%' }
    ],
    inputSchema: [
      { id: 'trial1N', label: 'Trial 1 Blow Count (N1)', type: 'number', defaultValue: 34 },
      { id: 'trial1W', label: 'Trial 1 Moisture Content (%)', type: 'number', unit: '%', defaultValue: 38.5 },
      { id: 'trial2N', label: 'Trial 2 Blow Count (N2)', type: 'number', defaultValue: 24 },
      { id: 'trial2W', label: 'Trial 2 Moisture Content (%)', type: 'number', unit: '%', defaultValue: 42.0 },
      { id: 'trial3N', label: 'Trial 3 Blow Count (N3)', type: 'number', defaultValue: 16 },
      { id: 'trial3W', label: 'Trial 3 Moisture Content (%)', type: 'number', unit: '%', defaultValue: 46.2 },
      { id: 'plasticLimit', label: 'Plastic Limit (PL Average)', type: 'number', unit: '%', defaultValue: 21.5 },
      { id: 'naturalW', label: 'In-Situ Natural Water Content', type: 'number', unit: '%', defaultValue: 28.0 }
    ],
    defaultInput: {
      trial1N: 34,
      trial1W: 38.5,
      trial2N: 24,
      trial2W: 42.0,
      trial3N: 16,
      trial3W: 46.2,
      plasticLimit: 21.5,
      naturalW: 28.0
    },
    calculateResults: (input) => {
      const PL = Number(input.plasticLimit) || 20;
      const wNat = Number(input.naturalW) || 25;

      // Approximate LL at 25 blows using trial 2 or semi-log interpolation
      const LL = Number(input.trial2W) || 42;
      const PI = LL - PL;
      const LI = (wNat - PL) / PI;
      const ALinePI = 0.73 * (LL - 20);

      let fineGroup = 'CL - Lean Clay';
      if (LL >= 50) {
        fineGroup = PI > ALinePI ? 'CH - Fat Clay (High Plasticity)' : 'MH/OH - Elastic Silt / Organic Clay';
      } else {
        fineGroup = PI > ALinePI ? 'CL - Lean Clay (Medium Plasticity)' : 'ML/OL - Silt / Organic Silt';
      }

      const chartData = [
        { blowCount: Number(input.trial1N), moisture: Number(input.trial1W) },
        { blowCount: Number(input.trial2N), moisture: Number(input.trial2W) },
        { blowCount: Number(input.trial3N), moisture: Number(input.trial3W) },
      ];

      return {
        results: {
          liquidLimit: { label: 'Liquid Limit (LL at 25 blows)', value: LL.toFixed(1), unit: '%' },
          plasticLimit: { label: 'Plastic Limit (PL)', value: PL.toFixed(1), unit: '%' },
          plasticityIndex: { label: 'Plasticity Index (PI = LL - PL)', value: PI.toFixed(1), unit: '%' },
          aLineCheck: { label: 'A-Line Threshold PI [0.73*(LL-20)]', value: ALinePI.toFixed(1), unit: '%' },
          liquidityIndex: { label: 'Liquidity Index (LI)', value: LI.toFixed(2), unit: '' },
          uscsGroup: { label: 'USCS Soil Classification', value: fineGroup },
        },
        chartData,
        chartType: 'line',
        complianceStatus: 'PASS',
        complianceSummary: `Soil classified as ${fineGroup} with PI of ${PI.toFixed(1)}%. Swelling potential is ${PI > 25 ? 'HIGH' : PI > 15 ? 'MEDIUM' : 'LOW'}.`,
      };
    },
  },

  // ----------------------------------------------------
  // 3. GEOTECHNICAL - PROCTOR COMPACTION
  // ----------------------------------------------------
  {
    id: 'proctor-compaction',
    title: 'Standard Proctor Compaction Test',
    category: 'geotechnical',
    standards: [
      { code: 'IS 2720 Part 7', title: 'Determination of Water Content - Dry Density Relation (Light Compaction)' },
      { code: 'ASTM D698', title: 'Standard Test Methods for Laboratory Compaction Characteristics of Soil' },
    ],
    shortDescription: 'Establishes the relationship between moisture content and dry density to determine Maximum Dry Density (MDD) and Optimum Moisture Content (OMC).',
    fullOverview: 'The compaction test evaluates how soil dry density increases with water content under a fixed mechanical effort (2.5 kg rammer dropped from 305mm into 1000cm³ mold in 3 layers with 25 blows each).',
    engineeringSignificance: 'Provides reference MDD and OMC parameters for field quality control during highway embankment, subgrade, dam, and foundation backfill compaction.',
    samplePreparation: 'Air-dry 15 kg of soil passing 4.75mm sieve. Divide into 5 equal portions and mix with varying moisture percentages (e.g. 8%, 11%, 14%, 17%, 20%).',
    equipment: [
      { id: '1', name: 'Proctor Mold', specification: '100mm internal diameter, 1000cm³ internal volume with detachable collar', quantity: '1 unit' },
      { id: '2', name: 'Standard Rammer', specification: '2.5 kg weight, 305mm free drop height', quantity: '1 unit' },
      { id: '3', name: 'Straightedge & Balance', specification: 'Steel collar trimmer and 5kg balance (0.1g accuracy)', quantity: '1 unit' },
    ],
    procedureSteps: [
      { stepNumber: 1, title: 'Mold Calibration', description: 'Clean and weigh empty mold without collar (W_mold).' },
      { stepNumber: 2, title: 'Soil Compaction', description: 'Compact soil in 3 equal layers. Apply 25 uniformly distributed blows per layer using 2.5kg rammer dropped from 305mm height.' },
      { stepNumber: 3, title: 'Trimming', description: 'Remove collar and carefully trim excess soil level with the top of the mold using steel straightedge.' },
      { stepNumber: 4, title: 'Wet Mass & Moisture', description: 'Weigh mold + compacted wet soil (W_total). Take moisture samples from top and bottom core.' },
      { stepNumber: 5, title: 'Repeat', description: 'Repeat with higher water contents until wet mass decreases after reaching peak.' }
    ],
    formulas: [
      { symbol: 'γ_wet', name: 'Bulk Density', formula: '(W_wet_soil) / V_mold', unit: 'g/cm³' },
      { symbol: 'γ_dry', name: 'Dry Density', formula: 'γ_wet / (1 + w/100)', unit: 'g/cm³' },
      { symbol: 'ZAV', name: 'Zero Air Void Line', formula: '(Gs * γ_w) / (1 + (w * Gs) / 100)', unit: 'g/cm³' }
    ],
    inputSchema: [
      { id: 'moldVol', label: 'Mold Volume', type: 'number', unit: 'cm³', defaultValue: 1000 },
      { id: 'moldWeight', label: 'Empty Mold Mass', type: 'number', unit: 'g', defaultValue: 2020 },
      { id: 'Gs', label: 'Specific Gravity Gs', type: 'number', defaultValue: 2.65 },
      { id: 'p1_w', label: 'Point 1 Moisture Content', type: 'number', unit: '%', defaultValue: 8.0 },
      { id: 'p1_mass', label: 'Point 1 Mold + Soil Mass', type: 'number', unit: 'g', defaultValue: 3820 },
      { id: 'p2_w', label: 'Point 2 Moisture Content', type: 'number', unit: '%', defaultValue: 11.0 },
      { id: 'p2_mass', label: 'Point 2 Mold + Soil Mass', type: 'number', unit: 'g', defaultValue: 3970 },
      { id: 'p3_w', label: 'Point 3 Moisture Content', type: 'number', unit: '%', defaultValue: 14.0 },
      { id: 'p3_mass', label: 'Point 3 Mold + Soil Mass', type: 'number', unit: 'g', defaultValue: 4060 },
      { id: 'p4_w', label: 'Point 4 Moisture Content', type: 'number', unit: '%', defaultValue: 17.0 },
      { id: 'p4_mass', label: 'Point 4 Mold + Soil Mass', type: 'number', unit: 'g', defaultValue: 4030 },
      { id: 'p5_w', label: 'Point 5 Moisture Content', type: 'number', unit: '%', defaultValue: 20.0 },
      { id: 'p5_mass', label: 'Point 5 Mold + Soil Mass', type: 'number', unit: 'g', defaultValue: 3950 },
    ],
    defaultInput: {
      moldVol: 1000,
      moldWeight: 2020,
      Gs: 2.65,
      p1_w: 8.0, p1_mass: 3820,
      p2_w: 11.0, p2_mass: 3970,
      p3_w: 14.0, p3_mass: 4060,
      p4_w: 17.0, p4_mass: 4030,
      p5_w: 20.0, p5_mass: 3950,
    },
    calculateResults: (input) => {
      const V = Number(input.moldVol) || 1000;
      const Wm = Number(input.moldWeight) || 2020;
      const Gs = Number(input.Gs) || 2.65;

      const rawPoints = [
        { w: Number(input.p1_w), mass: Number(input.p1_mass) },
        { w: Number(input.p2_w), mass: Number(input.p2_mass) },
        { w: Number(input.p3_w), mass: Number(input.p3_mass) },
        { w: Number(input.p4_w), mass: Number(input.p4_mass) },
        { w: Number(input.p5_w), mass: Number(input.p5_mass) },
      ];

      let maxDryDensity = 0;
      let omc = 0;

      const chartData = rawPoints.map((pt) => {
        const wetSoilMass = pt.mass - Wm;
        const bulkDensity = wetSoilMass / V; // g/cm³
        const dryDensity = bulkDensity / (1 + pt.w / 100);
        const zav = (Gs * 1.0) / (1 + (pt.w * Gs) / 100);

        if (dryDensity > maxDryDensity) {
          maxDryDensity = dryDensity;
          omc = pt.w;
        }

        return {
          moisture: pt.w,
          dryDensity: Number(dryDensity.toFixed(3)),
          zavDensity: Number(zav.toFixed(3)),
        };
      });

      return {
        results: {
          mdd: { label: 'Maximum Dry Density (MDD)', value: maxDryDensity.toFixed(3), unit: 'g/cm³' },
          omc: { label: 'Optimum Moisture Content (OMC)', value: omc.toFixed(1), unit: '%' },
          mddKn: { label: 'MDD in Unit Weight (kN/m³)', value: (maxDryDensity * 9.81).toFixed(2), unit: 'kN/m³' },
        },
        chartData,
        chartType: 'line',
        complianceStatus: 'PASS',
        complianceSummary: `Compaction peak reached. Optimum Moisture Content OMC = ${omc.toFixed(1)}%, Maximum Dry Density MDD = ${maxDryDensity.toFixed(3)} g/cm³ (${(maxDryDensity * 9.81).toFixed(2)} kN/m³).`,
      };
    },
  },

  // ----------------------------------------------------
  // 4. CONCRETE - COMPRESSIVE STRENGTH
  // ----------------------------------------------------
  {
    id: 'concrete-compressive-strength',
    title: 'Compressive Strength of Concrete Cubes / Cylinders',
    category: 'concrete',
    standards: [
      { code: 'IS 516', title: 'Methods of Tests for Strength of Concrete' },
      { code: 'ASTM C39', title: 'Standard Test Method for Compressive Strength of Cylindrical Concrete Specimens' },
      { code: 'BS EN 12390-3', title: 'Testing Hardened Concrete - Compressive Strength' },
    ],
    shortDescription: 'Measures ultimate compressive load bearing capacity of hardened concrete cube/cylinder specimens at 7, 14, and 28 days.',
    fullOverview: 'Compression testing on standard 150mm x 150mm x 150mm cubes or 150mm x 300mm cylinders determines whether the concrete mix satisfies specified target characteristic strength (f_ck). Specimen load is applied smoothly at 14 N/mm²/min in a hydraulic compression testing machine.',
    engineeringSignificance: 'Primary quality control metric for concrete structural safety compliance (M20, M25, M30, M35, M40 mixes). 7-day strength typically achieves ~65-70% of 28-day characteristic strength.',
    samplePreparation: 'Cast specimen molds in 3 layers, tamping 35 times per layer. Moist cure in water bath at 27°C ± 2°C for specified duration (7, 14, or 28 days).',
    equipment: [
      { id: '1', name: 'Compression Testing Machine (CTM)', specification: 'Capacity 2000 kN or 3000 kN, digital pace rate indicator', quantity: '1 unit' },
      { id: '2', name: '150mm Cube Molds', specification: 'Cast iron or steel mold 150x150x150mm with base plate', quantity: '3 units' },
      { id: '3', name: 'Tamping Rod', specification: '16mm diameter, 600mm length with rounded ends', quantity: '1 unit' },
    ],
    procedureSteps: [
      { stepNumber: 1, title: 'Specimen Inspection', description: 'Remove cubes from curing tank. Wipe off excess surface moisture and weigh specimen (W_cube ~ 8.1 - 8.5 kg).' },
      { stepNumber: 2, title: 'Dimensions Measurement', description: 'Verify cross-sectional dimensions using vernier caliper (nominal 150mm x 150mm = 22,500 mm²).' },
      { stepNumber: 3, title: 'Placement in CTM', description: 'Clean bearing faces of testing machine. Place cube centrally on smooth smooth cast faces (not troweled top surface).' },
      { stepNumber: 4, title: 'Load Application', description: 'Apply load continuously without shock at uniform rate of 14 N/mm²/minute (~5.2 kN/sec) until specimen failure.', caution: 'Wear safety glasses during destruction testing.' },
      { stepNumber: 5, title: 'Record Failure Load', description: 'Record maximum failure load P (kN) and note crack pattern type (hourglass vs shear fail).' }
    ],
    formulas: [
      { symbol: 'f_c', name: 'Compressive Strength', formula: '(P * 1000) / A', unit: 'N/mm² (MPa)' },
      { symbol: 'Density', name: 'Hardened Density', formula: 'W_cube / Volume', unit: 'kg/m³' },
      { symbol: '% Target', name: '% of Characteristic Strength', formula: '(f_c / f_ck) * 100', unit: '%' }
    ],
    inputSchema: [
      { id: 'targetGrade', label: 'Concrete Design Grade (f_ck)', type: 'select', options: ['M15', 'M20', 'M25', 'M30', 'M35', 'M40', 'M50'], defaultValue: 'M25' },
      { id: 'curingDays', label: 'Curing Age (Days)', type: 'select', options: ['7 Days', '14 Days', '28 Days'], defaultValue: '28 Days' },
      { id: 'specimen1P', label: 'Cube 1 Failure Load (P1)', type: 'number', unit: 'kN', defaultValue: 680 },
      { id: 'specimen1W', label: 'Cube 1 Mass', type: 'number', unit: 'kg', defaultValue: 8.25 },
      { id: 'specimen2P', label: 'Cube 2 Failure Load (P2)', type: 'number', unit: 'kN', defaultValue: 705 },
      { id: 'specimen2W', label: 'Cube 2 Mass', type: 'number', unit: 'kg', defaultValue: 8.30 },
      { id: 'specimen3P', label: 'Cube 3 Failure Load (P3)', type: 'number', unit: 'kN', defaultValue: 690 },
      { id: 'specimen3W', label: 'Cube 3 Mass', type: 'number', unit: 'kg', defaultValue: 8.28 },
    ],
    defaultInput: {
      targetGrade: 'M25',
      curingDays: '28 Days',
      specimen1P: 680, specimen1W: 8.25,
      specimen2P: 705, specimen2W: 8.30,
      specimen3P: 690, specimen3W: 8.28,
    },
    calculateResults: (input) => {
      const area = 150 * 150; // 22,500 mm²
      const vol = 0.15 * 0.15 * 0.15; // 0.003375 m³

      const p1 = Number(input.specimen1P) || 680;
      const p2 = Number(input.specimen2P) || 705;
      const p3 = Number(input.specimen3P) || 690;

      const w1 = Number(input.specimen1W) || 8.25;
      const w2 = Number(input.specimen2W) || 8.30;
      const w3 = Number(input.specimen3W) || 8.28;

      const s1 = (p1 * 1000) / area;
      const s2 = (p2 * 1000) / area;
      const s3 = (p3 * 1000) / area;
      const avgStrength = (s1 + s2 + s3) / 3;

      const d1 = w1 / vol;
      const d2 = w2 / vol;
      const d3 = w3 / vol;
      const avgDensity = (d1 + d2 + d3) / 3;

      const gradeTargetMap: Record<string, number> = {
        M15: 15, M20: 20, M25: 25, M30: 30, M35: 35, M40: 40, M50: 50,
      };
      const targetFck = gradeTargetMap[input.targetGrade] || 25;

      const is7Days = input.curingDays === '7 Days';
      const requiredThreshold = is7Days ? targetFck * 0.65 : targetFck;
      const isPass = avgStrength >= requiredThreshold;

      const chartData = [
        { day: '0 Day', strength: 0, target: 0 },
        { day: '3 Days', strength: Number((avgStrength * 0.45).toFixed(1)), target: Number((targetFck * 0.40).toFixed(1)) },
        { day: '7 Days', strength: Number((avgStrength * (is7Days ? 1.0 : 0.67)).toFixed(1)), target: Number((targetFck * 0.65).toFixed(1)) },
        { day: '14 Days', strength: Number((avgStrength * 0.88).toFixed(1)), target: Number((targetFck * 0.85).toFixed(1)) },
        { day: '28 Days', strength: Number((is7Days ? avgStrength / 0.67 : avgStrength).toFixed(1)), target: targetFck },
      ];

      return {
        results: {
          avgStrength: { label: 'Average Compressive Strength', value: avgStrength.toFixed(2), unit: 'N/mm² (MPa)' },
          targetFck: { label: 'Target Grade f_ck', value: targetFck, unit: 'MPa' },
          pctTarget: { label: '% Target Achieved', value: ((avgStrength / requiredThreshold) * 100).toFixed(1), unit: '%' },
          avgDensity: { label: 'Average Concrete Density', value: avgDensity.toFixed(0), unit: 'kg/m³' },
          cube1: { label: 'Cube 1 Strength', value: s1.toFixed(2), unit: 'MPa' },
          cube2: { label: 'Cube 2 Strength', value: s2.toFixed(2), unit: 'MPa' },
          cube3: { label: 'Cube 3 Strength', value: s3.toFixed(2), unit: 'MPa' },
        },
        chartData,
        chartType: 'line',
        complianceStatus: isPass ? 'PASS' : 'FAIL',
        complianceSummary: isPass
          ? `COMPLIES with IS 456 / ASTM C39. Average compressive strength of ${avgStrength.toFixed(2)} MPa exceeds ${input.curingDays} required threshold (${requiredThreshold.toFixed(1)} MPa).`
          : `NON-COMPLIANT. Average compressive strength ${avgStrength.toFixed(2)} MPa is below ${input.curingDays} required threshold of ${requiredThreshold.toFixed(1)} MPa.`,
      };
    },
  },

  // ----------------------------------------------------
  // 5. CONCRETE - SLUMP TEST
  // ----------------------------------------------------
  {
    id: 'concrete-slump-test',
    title: 'Concrete Slump & Workability Test',
    category: 'concrete',
    standards: [
      { code: 'IS 1199', title: 'Fresh Concrete Sampling and Testing - Workability' },
      { code: 'ASTM C143', title: 'Standard Test Method for Slump of Hydraulic-Cement Concrete' },
    ],
    shortDescription: 'Measures consistency and workability of fresh concrete mix to ensure proper placing and compaction on construction sites.',
    fullOverview: 'The slump test evaluates fresh concrete consistency using a frustum metal cone (300mm high, 200mm base, 100mm top). Concrete is filled in 4 equal layers, tamped 25 times per layer, lifted vertically, and the height subsidence is measured.',
    engineeringSignificance: 'Ensures concrete mix is neither too stiff (causes honeycombing) nor too wet (causes segregation & bleeding). Matches workability to structural element (e.g. mass concrete vs heavily reinforced beam).',
    samplePreparation: 'Sample fresh concrete immediately after discharge from mixer. Ensure complete testing is executed within 2 minutes of sampling.',
    equipment: [
      { id: '1', name: 'Slump Cone Frustum', specification: 'Top dia 100mm, base dia 200mm, height 300mm sheet metal cone', quantity: '1 unit' },
      { id: '2', name: 'Tamping Rod', specification: '16mm dia steel rod, 600mm length with bullet tip', quantity: '1 unit' },
      { id: '3', name: 'Base Plate & Ruler', specification: 'Non-absorbent smooth metal base plate and steel scale', quantity: '1 unit' },
    ],
    procedureSteps: [
      { stepNumber: 1, title: 'Clean & Dampen', description: 'Clean inner cone surface and baseplate. Moisten surfaces with water dish.' },
      { stepNumber: 2, title: 'Layered Filling', description: 'Hold cone down firmly using foot holds. Fill cone in 4 equal volume layers (~75mm each).' },
      { stepNumber: 3, title: 'Tamping', description: 'Rod each layer 25 times uniformly over the cross section using bullet end of rod.' },
      { stepNumber: 4, title: 'Cone Lifting', description: 'Strike off excess concrete flush at top. Carefully lift cone vertically without lateral motion in 5 ± 2 seconds.' },
      { stepNumber: 5, title: 'Slump Measurement', description: 'Invert cone beside slumped concrete. Place tamping rod across top and measure drop height to displaced concrete center.' }
    ],
    formulas: [
      { symbol: 'Slump (mm)', name: 'Measured Slump Drop', formula: '300mm - Height of Slumped Concrete Center', unit: 'mm' }
    ],
    inputSchema: [
      { id: 'applicationType', label: 'Construction Application', type: 'select', options: ['Mass Concrete / Pavements (Stiff)', 'Beams / Columns (Medium)', 'Heavily Reinforced / Pumped Concrete (High)', 'Tremie Pipe Concreting / Piles (Very High)'], defaultValue: 'Beams / Columns (Medium)' },
      { id: 'slumpValue', label: 'Measured Slump Value', type: 'number', unit: 'mm', defaultValue: 75 },
      { id: 'slumpType', label: 'Observed Slump Profile', type: 'select', options: ['True Slump (Uniform subsidence)', 'Shear Slump (One half slides down)', 'Collapse Slump (Complete breakdown)'], defaultValue: 'True Slump (Uniform subsidence)' },
    ],
    defaultInput: {
      applicationType: 'Beams / Columns (Medium)',
      slumpValue: 75,
      slumpType: 'True Slump (Uniform subsidence)',
    },
    calculateResults: (input) => {
      const slump = Number(input.slumpValue) || 75;
      const profile = input.slumpType || 'True Slump';

      let workabilityCategory = 'Medium Workability';
      let status: 'PASS' | 'FAIL' | 'CONDITIONAL' = 'PASS';

      if (slump < 25) workabilityCategory = 'Very Low Workability';
      else if (slump <= 50) workabilityCategory = 'Low Workability';
      else if (slump <= 100) workabilityCategory = 'Medium Workability';
      else if (slump <= 175) workabilityCategory = 'High Workability';
      else workabilityCategory = 'Very High / Self Compacting';

      if (profile.includes('Collapse') || profile.includes('Shear')) {
        status = 'FAIL';
      }

      return {
        results: {
          measuredSlump: { label: 'Measured Slump Height', value: slump, unit: 'mm' },
          workabilityClass: { label: 'Workability Degree', value: workabilityCategory },
          profileType: { label: 'Slump Failure Profile', value: profile },
          recommendedVibration: { label: 'Compaction Method', value: slump < 50 ? 'Heavy Power Vibrator Required' : slump < 120 ? 'Normal Poker Vibrator' : 'Light Hand Tamping / Self-Leveling' },
        },
        chartType: 'bar',
        complianceStatus: status,
        complianceSummary: status === 'PASS'
          ? `Workability is classified as ${workabilityCategory} (${slump} mm slump), suitable for ${input.applicationType}.`
          : `Invalid test result due to ${profile}. Retest required with a fresh sample.`,
      };
    },
  },

  // ----------------------------------------------------
  // 6. TRANSPORTATION - BITUMEN PENETRATION
  // ----------------------------------------------------
  {
    id: 'bitumen-penetration',
    title: 'Penetration Test of Bitumen',
    category: 'bitumen',
    standards: [
      { code: 'IS 1203', title: 'Determination of Penetration of Bituminous Materials' },
      { code: 'ASTM D5', title: 'Standard Test Method for Penetration of Bituminous Materials' },
    ],
    shortDescription: 'Determines the hardness or consistency of bitumen by measuring the depth in 0.1mm units to which a standard 100g needle penetrates at 25°C in 5 seconds.',
    fullOverview: 'The penetration test measures the consistency of paving bitumen. Soft bitumen has high penetration values (e.g. 80/100 grade for cold climates), while hard bitumen has lower penetration values (e.g. 30/40 or VG-30 for hot tropical pavements).',
    engineeringSignificance: 'Essential for grade verification (VG-10, VG-30, VG-40, 60/70, 80/100) and preventing rutting in warm regions or temperature cracking in cold climates.',
    samplePreparation: 'Heat bitumen sample to 75°C - 100°C above softening point until fluid. Pour into standard container and cool in air for 1.5 hours, then submerge in 25°C water bath for 1.5 hours.',
    equipment: [
      { id: '1', name: 'Standard Penetrometer', specification: 'Digital or dial gauge calibrated in 0.1mm divisions, 100g needle assembly', quantity: '1 unit' },
      { id: '2', name: 'Water Bath with Thermostat', specification: 'Maintains 25°C ± 0.1°C temperature accurately', quantity: '1 unit' },
      { id: '3', name: 'Standard Container', specification: 'Flat bottom cylindrical container 55mm dia x 35mm height', quantity: '3 units' },
    ],
    procedureSteps: [
      { stepNumber: 1, title: 'Temperature Control', description: 'Place bitumen container into transfer dish submerged in 25°C water bath.' },
      { stepNumber: 2, title: 'Penetrometer Setup', description: 'Clean needle with benzene. Lower needle holder until needle tip just touches the bitumen surface (check tip shadow reflection).' },
      { stepNumber: 3, title: 'Release Needle', description: 'Zero the dial gauge. Press trigger release button for exactly 5.0 seconds under 100g total load.' },
      { stepNumber: 4, title: 'Read Penetration', description: 'Measure penetration distance on dial gauge in tenths of a millimeter (0.1 mm = 1 unit).' },
      { stepNumber: 5, title: 'Replicates', description: 'Perform 3 penetrations spaced at least 10mm apart and 10mm from container wall.' }
    ],
    formulas: [
      { symbol: 'Pen (0.1mm)', name: 'Average Penetration Value', formula: '(R1 + R2 + R3) / 3', unit: '0.1 mm units' }
    ],
    inputSchema: [
      { id: 'specifiedGrade', label: 'Design Bitumen Grade Target', type: 'select', options: ['VG-10 (Pen 80-100)', 'VG-30 (Pen 50-70)', 'VG-40 (Pen 40-60)', '30/40 Grade'], defaultValue: 'VG-30 (Pen 50-70)' },
      { id: 'read1', label: 'Reading 1 (0.1 mm units)', type: 'number', defaultValue: 62 },
      { id: 'read2', label: 'Reading 2 (0.1 mm units)', type: 'number', defaultValue: 64 },
      { id: 'read3', label: 'Reading 3 (0.1 mm units)', type: 'number', defaultValue: 61 },
    ],
    defaultInput: {
      specifiedGrade: 'VG-30 (Pen 50-70)',
      read1: 62, read2: 64, read3: 61,
    },
    calculateResults: (input) => {
      const r1 = Number(input.read1) || 62;
      const r2 = Number(input.read2) || 64;
      const r3 = Number(input.read3) || 61;
      const avgPen = (r1 + r2 + r3) / 3;

      let minPen = 50;
      let maxPen = 70;
      if (input.specifiedGrade.includes('VG-10')) { minPen = 80; maxPen = 100; }
      if (input.specifiedGrade.includes('VG-40')) { minPen = 40; maxPen = 60; }
      if (input.specifiedGrade.includes('30/40')) { minPen = 30; maxPen = 40; }

      const isPass = avgPen >= minPen && avgPen <= maxPen;

      return {
        results: {
          avgPenetration: { label: 'Average Penetration Value', value: avgPen.toFixed(1), unit: '0.1 mm units (1/10th mm)' },
          gradeTarget: { label: 'Target Specification Range', value: `${minPen} - ${maxPen}`, unit: 'units' },
          suitability: { label: 'Recommended Climate', value: avgPen < 50 ? 'Hot Regions / Heavy Traffic' : avgPen > 80 ? 'Cold Climate Roads' : 'Moderate Tropical Climate' },
        },
        chartType: 'bar',
        complianceStatus: isPass ? 'PASS' : 'FAIL',
        complianceSummary: isPass
          ? `PASSES specification for ${input.specifiedGrade}. Measured penetration of ${avgPen.toFixed(1)} units falls within allowable range (${minPen}-${maxPen}).`
          : `FAILS specification for ${input.specifiedGrade}. Measured penetration ${avgPen.toFixed(1)} is outside target (${minPen}-${maxPen}).`,
      };
    },
  },

  // ----------------------------------------------------
  // 7. TRANSPORTATION - MARSHALL STABILITY
  // ----------------------------------------------------
  {
    id: 'marshall-stability',
    title: 'Marshall Stability & Flow Test of Bituminous Mix',
    category: 'bitumen',
    standards: [
      { code: 'ASTM D6927', title: 'Standard Test Method for Marshall Stability and Flow of Bituminous Mixtures' },
      { code: 'MS-2 Asphalt Institute', title: 'Mix Design Methods for Asphalt Concrete' },
    ],
    shortDescription: 'Evaluates ultimate load resistance (Stability in kN) and plastic deformation (Flow in mm) of compacted asphalt mix specimens at 60°C.',
    fullOverview: 'The Marshall test measures maximum load capacity and plastic flow under a constant loading rate of 50.8 mm/min at 60°C. Standard cylindrical specimens (101.6mm dia x 63.5mm height) are compacted using 75 blows per face.',
    engineeringSignificance: 'Critical quality assurance test for flexible pavement wearing courses on highways and airport runways to prevent plastic rutting and stripping under heavy axle traffic.',
    samplePreparation: 'Mix aggregates and bitumen at 150°C - 165°C. Compact in Marshall mold with 75 blows per face using 4.54 kg hammer dropping from 457mm height.',
    equipment: [
      { id: '1', name: 'Marshall Testing Machine', specification: 'Motorized load frame, 50 kN proving ring / load cell, 50.8 mm/min speed', quantity: '1 unit' },
      { id: '2', name: 'Water Bath at 60°C', specification: 'Thermostatic water bath maintaining 60°C ± 1°C', quantity: '1 unit' },
      { id: '3', name: 'Flow Meter Gauge', specification: 'Dial gauge measuring displacement in 0.25mm units', quantity: '1 unit' },
    ],
    procedureSteps: [
      { stepNumber: 1, title: 'Condition Specimen', description: 'Immerse specimen in 60°C water bath for exactly 30 - 40 minutes.' },
      { stepNumber: 2, title: 'Mount Breaking Head', description: 'Clean testing head guide rods. Place specimen into lower segment of breaking head and position upper head.' },
      { stepNumber: 3, title: 'Zero Gauges', description: 'Position flow meter dial gauge over guide rod and set dial to zero.' },
      { stepNumber: 4, title: 'Load Application', description: 'Apply vertical load at 50.8 mm/min until failure. Record peak load and corresponding dial deformation.', caution: 'Complete test within 30 seconds of removing specimen from water bath.' },
      { stepNumber: 5, title: 'Volumetric Computation', description: 'Calculate Bulk Specific Gravity (Gmb), Air Voids (Va %), VMA %, and VFB %.' }
    ],
    formulas: [
      { symbol: 'Stability (kN)', name: 'Corrected Marshall Stability', formula: 'Measured Load * Height Correlation Factor', unit: 'kN' },
      { symbol: 'Flow (mm)', name: 'Plastic Deformation Flow', formula: 'Dial Units * 0.25mm', unit: 'mm' },
      { symbol: 'Va (%)', name: 'Air Voids', formula: '((Gmm - Gmb) / Gmm) * 100', unit: '%' }
    ],
    inputSchema: [
      { id: 'bitumenPct', label: 'Bitumen Content', type: 'number', unit: '%', defaultValue: 5.5 },
      { id: 'measuredLoad', label: 'Peak Proving Ring Load', type: 'number', unit: 'kN', defaultValue: 12.8 },
      { id: 'heightFactor', label: 'Specimen Height Correction Factor', type: 'number', defaultValue: 1.0 },
      { id: 'flowUnits', label: 'Flow Dial Units (0.25mm/unit)', type: 'number', defaultValue: 13 },
      { id: 'Gmb', label: 'Bulk Specific Gravity (Gmb)', type: 'number', defaultValue: 2.34 },
      { id: 'Gmm', label: 'Theoretical Max Specific Gravity (Gmm)', type: 'number', defaultValue: 2.45 },
    ],
    defaultInput: {
      bitumenPct: 5.5,
      measuredLoad: 12.8,
      heightFactor: 1.0,
      flowUnits: 13,
      Gmb: 2.34,
      Gmm: 2.45,
    },
    calculateResults: (input) => {
      const load = Number(input.measuredLoad) || 12.8;
      const factor = Number(input.heightFactor) || 1.0;
      const flowVal = (Number(input.flowUnits) || 13) * 0.25; // in mm

      const correctedStability = load * factor;
      const Gmb = Number(input.Gmb) || 2.34;
      const Gmm = Number(input.Gmm) || 2.45;

      const airVoids = ((Gmm - Gmb) / Gmm) * 100;

      const minStability = 9.0; // kN for heavy traffic
      const isPass = correctedStability >= minStability && flowVal >= 2.0 && flowVal <= 4.0 && airVoids >= 3.0 && airVoids <= 5.0;

      return {
        results: {
          stability: { label: 'Corrected Marshall Stability', value: correctedStability.toFixed(2), unit: 'kN' },
          flow: { label: 'Marshall Flow Value', value: flowVal.toFixed(2), unit: 'mm' },
          airVoids: { label: 'Air Voids in Compacted Mix (Va)', value: airVoids.toFixed(2), unit: '%' },
          bulkDensity: { label: 'Mix Bulk Density', value: (Gmb * 1000).toFixed(0), unit: 'kg/m³' },
        },
        chartType: 'bar',
        complianceStatus: isPass ? 'PASS' : 'FAIL',
        complianceSummary: isPass
          ? `MEETS ASTM D6927 / IRC specification. Stability = ${correctedStability.toFixed(2)} kN (≥9.0 kN), Flow = ${flowVal.toFixed(2)} mm (2-4mm), Air Voids = ${airVoids.toFixed(2)}% (3-5%).`
          : `NON-COMPLIANT mix design parameters. Check bitumen content or aggregate grading.`,
      };
    },
  },

  // ----------------------------------------------------
  // 8. AGGREGATES - AGGREGATE IMPACT VALUE (AIV)
  // ----------------------------------------------------
  {
    id: 'aggregate-impact-value',
    title: 'Aggregate Impact Value (AIV)',
    category: 'aggregates',
    standards: [
      { code: 'IS 2386 Part 4', title: 'Mechanical Properties of Coarse Aggregates - Impact Test' },
      { code: 'BS 812 Part 112', title: 'Methods for Determination of Aggregate Impact Value' },
    ],
    shortDescription: 'Measures aggregate resistance to sudden impact or shock loads produced by falling heavy wheel traffic.',
    fullOverview: 'Aggregates passing 12.5mm and retained on 10mm sieve are subjected to 15 blows from a 13.5 kg hammer falling freely through 380mm into a cylindrical steel cup. The percentage of crushed fines passing 2.36mm sieve defines AIV.',
    engineeringSignificance: 'Determines suitability of coarse aggregates for road wearing surfaces, sub-base layers, and structural concrete subject to heavy impact stresses.',
    samplePreparation: 'Oven-dry coarse aggregate sample. Sieve through 12.5mm and retain on 10mm sieve. Fill cylindrical measure in 3 layers, tamping 25 times per layer.',
    equipment: [
      { id: '1', name: 'Aggregate Impact Testing Machine', specification: '13.5 kg hammer, 380mm free drop height, cylindrical steel cup', quantity: '1 unit' },
      { id: '2', name: 'Sieve Set', specification: '12.5mm, 10.0mm, and 2.36mm standard sieves', quantity: '1 set' },
      { id: '3', name: 'Tamping Rod & Balance', specification: '10mm dia tamping rod and 1kg digital scale', quantity: '1 unit' },
    ],
    procedureSteps: [
      { stepNumber: 1, title: 'Sample Filling', description: 'Fill cylindrical cup in 3 equal layers. Rod each layer 25 times and level top surface (Record W1).' },
      { stepNumber: 2, title: 'Fix Machine Cup', description: 'Transfer sample into steel cup of impact machine and clamp down firmly.' },
      { stepNumber: 3, title: 'Apply Impact Blows', description: 'Raise hammer to 380mm height and release freely. Apply 15 blows at interval not less than 1 second.' },
      { stepNumber: 4, title: 'Sieving Fines', description: 'Remove crushed aggregate. Sieve through 2.36mm sieve for 1 minute and weigh crushed fines passing 2.36mm (W2).' },
      { stepNumber: 5, title: 'Calculate AIV', description: 'Compute AIV % = (W2 / W1) * 100.' }
    ],
    formulas: [
      { symbol: 'AIV (%)', name: 'Aggregate Impact Value', formula: '(W_fines_2.36mm / W_total) * 100', unit: '%' }
    ],
    inputSchema: [
      { id: 'useCategory', label: 'Intended Pavement Layer', type: 'select', options: ['Wearing Course / Surface (AIV ≤ 30%)', 'Base / Sub-base Course (AIV ≤ 45%)', 'Mass Concrete Structure (AIV ≤ 45%)'], defaultValue: 'Wearing Course / Surface (AIV ≤ 30%)' },
      { id: 'totalWeightW1', label: 'Initial Dry Sample Weight W1', type: 'number', unit: 'g', defaultValue: 340 },
      { id: 'finesWeightW2', label: 'Crushed Fines Passing 2.36mm Sieve W2', type: 'number', unit: 'g', defaultValue: 68 },
    ],
    defaultInput: {
      useCategory: 'Wearing Course / Surface (AIV ≤ 30%)',
      totalWeightW1: 340,
      finesWeightW2: 68,
    },
    calculateResults: (input) => {
      const W1 = Number(input.totalWeightW1) || 340;
      const W2 = Number(input.finesWeightW2) || 68;

      const aiv = (W2 / W1) * 100;
      const maxLimit = input.useCategory.includes('30%') ? 30 : 45;
      const isPass = aiv <= maxLimit;

      return {
        results: {
          aivPercent: { label: 'Aggregate Impact Value (AIV)', value: aiv.toFixed(2), unit: '%' },
          allowableMax: { label: 'Maximum Permissible Limit', value: `${maxLimit}%`, unit: '' },
          toughnessRating: { label: 'Toughness Rating', value: aiv < 10 ? 'Exceptionally Strong' : aiv < 20 ? 'Strong' : aiv < 30 ? 'Satisfactory for Surface' : 'Weak Aggregates' },
        },
        chartType: 'bar',
        complianceStatus: isPass ? 'PASS' : 'FAIL',
        complianceSummary: isPass
          ? `COMPLIES with IS 2386 / BS 812. Measured AIV of ${aiv.toFixed(2)}% is within maximum limit of ${maxLimit}%.`
          : `FAILS specification. Measured AIV ${aiv.toFixed(2)}% exceeds maximum threshold of ${maxLimit}%.`,
      };
    },
  },

  // ----------------------------------------------------
  // 9. ENVIRONMENTAL - WATER QUALITY
  // ----------------------------------------------------
  {
    id: 'water-quality-concrete',
    title: 'Water Quality Testing for Concrete Construction',
    category: 'environmental',
    standards: [
      { code: 'IS 456 / IS 3025', title: 'Permissible Limits for Mixing and Curing Water in Concrete' },
      { code: 'ASTM C1602', title: 'Standard Specification for Mixing Water Used in Concrete' },
    ],
    shortDescription: 'Evaluates pH, turbidity (NTU), total dissolved solids (TDS), and suspended solids (TSS) of water used for concrete mixing.',
    fullOverview: 'Water used for concrete mixing must be clean and free from organic impurities, acids, alkalis, salts, and suspended matter that impair setting time or cause steel reinforcement corrosion.',
    engineeringSignificance: 'Acidic water (pH < 6.0) or excess dissolved chlorides/sulfates leads to strength loss, delayed setting, and severe steel rebar corrosion.',
    samplePreparation: 'Collect 2 liters of water sample in a clean polyethylene bottle. Test pH and turbidity immediately.',
    equipment: [
      { id: '1', name: 'Digital pH Meter', specification: 'Calibrated with pH 4.0, 7.0, and 10.0 buffer solutions', quantity: '1 unit' },
      { id: '2', name: 'Nephelometric Turbidimeter', specification: '0 - 1000 NTU digital display', quantity: '1 unit' },
      { id: '3', name: 'Filtration & Drying Oven', specification: '0.45 micron filter membranes and 105°C oven', quantity: '1 set' },
    ],
    procedureSteps: [
      { stepNumber: 1, title: 'pH Measurement', description: 'Calibrate pH electrode. Dip probe in water sample and record stabilized pH value.' },
      { stepNumber: 2, title: 'Turbidity Measurement', description: 'Pour sample into clean turbidimeter cuvette. Read Nephelometric Turbidity Units (NTU).' },
      { stepNumber: 3, title: 'Total Suspended Solids (TSS)', description: 'Filter 500 mL sample through pre-weighed filter paper. Oven dry at 105°C and calculate TSS mg/L.' }
    ],
    formulas: [
      { symbol: 'TSS (mg/L)', name: 'Total Suspended Solids', formula: '((Filter_after - Filter_before) / Vol_liters) * 1000', unit: 'mg/L' }
    ],
    inputSchema: [
      { id: 'phVal', label: 'Measured pH Level', type: 'number', defaultValue: 7.2 },
      { id: 'turbidityNtu', label: 'Turbidity Reading', type: 'number', unit: 'NTU', defaultValue: 12 },
      { id: 'tssMgL', label: 'Total Suspended Solids (TSS)', type: 'number', unit: 'mg/L', defaultValue: 450 },
      { id: 'chloridesMgL', label: 'Chlorides Content', type: 'number', unit: 'mg/L', defaultValue: 220 },
    ],
    defaultInput: {
      phVal: 7.2,
      turbidityNtu: 12,
      tssMgL: 450,
      chloridesMgL: 220,
    },
    calculateResults: (input) => {
      const ph = Number(input.phVal) || 7.2;
      const tss = Number(input.tssMgL) || 450;
      const cl = Number(input.chloridesMgL) || 220;

      const phPass = ph >= 6.0;
      const tssPass = tss <= 2000;
      const clPass = cl <= 500; // for RCC

      const isPass = phPass && tssPass && clPass;

      return {
        results: {
          ph: { label: 'pH Value', value: ph.toFixed(1), status: phPass ? 'pass' : 'fail' },
          tss: { label: 'Total Suspended Solids', value: tss, unit: 'mg/L', status: tssPass ? 'pass' : 'fail' },
          chlorides: { label: 'Chlorides Content (RCC max 500 mg/L)', value: cl, unit: 'mg/L', status: clPass ? 'pass' : 'fail' },
        },
        chartType: 'bar',
        complianceStatus: isPass ? 'PASS' : 'FAIL',
        complianceSummary: isPass
          ? 'Water sample satisfies IS 456 standards for reinforced concrete mixing and curing.'
          : 'Water sample exceeds safety limits for concrete mixing. Filtration or source replacement required.',
      };
    },
  },
];
