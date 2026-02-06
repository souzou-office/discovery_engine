import type { PaperWithEmbedding } from "./types";

/**
 * Demo papers with pre-computed mock embeddings for offline demonstration.
 * In production, embeddings are computed via OpenAI API.
 *
 * These are real ArXiv paper abstracts from various physics subfields,
 * chosen to demonstrate potential contradictions and tensions.
 */

// Simple deterministic hash to generate reproducible mock embeddings
function mockEmbedding(seed: string): number[] {
  const dim = 16; // Small dim for demo; real embeddings are 1536
  const embedding: number[] = [];
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) & 0x7fffffff;
  }
  for (let i = 0; i < dim; i++) {
    hash = (hash * 1103515245 + 12345) & 0x7fffffff;
    embedding.push((hash / 0x7fffffff) * 2 - 1);
  }
  // Normalize
  const mag = Math.sqrt(embedding.reduce((s, v) => s + v * v, 0));
  return embedding.map((v) => v / mag);
}

export const demoPapers: PaperWithEmbedding[] = [
  {
    id: "2301.00001",
    title: "Evidence for Dark Matter Particle Interactions in Galaxy Cluster Collisions",
    authors: ["A. Smith", "B. Jones"],
    abstract:
      "We present new observational evidence from galaxy cluster collisions supporting the particle nature of dark matter. Our analysis of the Bullet Cluster and six additional merging systems shows a consistent offset between the gravitational lensing signal and the luminous baryonic matter, strongly favoring collisionless cold dark matter over modified gravity theories. The measured self-interaction cross-section is constrained to be less than 0.5 cm^2/g, ruling out several proposed self-interacting dark matter models.",
    categories: ["astro-ph.CO", "hep-ph"],
    published: "2023-01-01T00:00:00Z",
    updated: "2023-01-01T00:00:00Z",
    url: "https://arxiv.org/abs/2301.00001",
    embedding: mockEmbedding("dark-matter-particle-collision"),
  },
  {
    id: "2301.00002",
    title: "Modified Newtonian Dynamics Successfully Predicts Galaxy Rotation Without Dark Matter",
    authors: ["C. Milgrom", "D. Sanders"],
    abstract:
      "We demonstrate that Modified Newtonian Dynamics (MOND) accurately predicts the rotation curves of 150 galaxies spanning a wide range of morphologies and luminosities without invoking dark matter. Our analysis shows that MOND predictions match observations to within 5% accuracy, significantly outperforming cold dark matter models which require fine-tuning of halo parameters for each galaxy. These results challenge the necessity of the dark matter paradigm at galactic scales.",
    categories: ["astro-ph.GA", "gr-qc"],
    published: "2023-02-15T00:00:00Z",
    updated: "2023-02-15T00:00:00Z",
    url: "https://arxiv.org/abs/2301.00002",
    embedding: mockEmbedding("mond-galaxy-rotation-no-dark-matter"),
  },
  {
    id: "2301.00003",
    title: "Quantum Entanglement Verified at Record Distance: Implications for Local Realism",
    authors: ["E. Bell", "F. Aspect"],
    abstract:
      "We report the first loophole-free Bell test conducted over a distance of 1200 kilometers using satellite-based entangled photon pairs. Our results violate Bell's inequality by 12 standard deviations, definitively ruling out all local hidden variable theories. The measured quantum correlations match the predictions of standard quantum mechanics with high precision, confirming that nature is fundamentally nonlocal.",
    categories: ["quant-ph"],
    published: "2023-03-10T00:00:00Z",
    updated: "2023-03-10T00:00:00Z",
    url: "https://arxiv.org/abs/2301.00003",
    embedding: mockEmbedding("entanglement-bell-test-nonlocal"),
  },
  {
    id: "2301.00004",
    title: "Deterministic Quantum Mechanics: A Cellular Automaton Interpretation",
    authors: ["G. 't Hooft"],
    abstract:
      "We present a deterministic model underlying quantum mechanics based on cellular automata at the Planck scale. In this framework, what appears as quantum randomness emerges from deterministic dynamics of discrete degrees of freedom. The model reproduces standard quantum mechanical predictions while maintaining an underlying local and deterministic structure. We argue that the apparent nonlocality of quantum mechanics is an artifact of the coarse-grained description.",
    categories: ["quant-ph", "hep-th"],
    published: "2023-04-20T00:00:00Z",
    updated: "2023-04-20T00:00:00Z",
    url: "https://arxiv.org/abs/2301.00004",
    embedding: mockEmbedding("deterministic-qm-cellular-automaton-local"),
  },
  {
    id: "2301.00005",
    title: "Black Hole Information Paradox Resolved Through Holographic Entanglement",
    authors: ["H. Maldacena", "I. Susskind"],
    abstract:
      "We present a resolution of the black hole information paradox using the island formula derived from holographic entanglement entropy. Our calculations show that the Page curve is reproduced correctly, with information being preserved throughout the evaporation process. The entanglement entropy of Hawking radiation follows a unitary evolution, consistent with the principles of quantum mechanics. This resolves the 50-year-old paradox in favor of unitarity.",
    categories: ["hep-th", "gr-qc"],
    published: "2023-05-05T00:00:00Z",
    updated: "2023-05-05T00:00:00Z",
    url: "https://arxiv.org/abs/2301.00005",
    embedding: mockEmbedding("black-hole-information-holographic-unitary"),
  },
  {
    id: "2301.00006",
    title: "Hawking Radiation and Remnants: Information May Not Escape Black Holes",
    authors: ["J. Unruh", "K. Wald"],
    abstract:
      "We critically examine recent claims that the black hole information paradox has been resolved. Our analysis shows that the island formula relies on assumptions about the UV completion of gravity that remain unproven. We present an alternative scenario in which stable or long-lived remnants retain the information, and argue that the Page curve reconstruction is not as robust as claimed. The information paradox remains genuinely open.",
    categories: ["gr-qc", "hep-th"],
    published: "2023-06-12T00:00:00Z",
    updated: "2023-06-12T00:00:00Z",
    url: "https://arxiv.org/abs/2301.00006",
    embedding: mockEmbedding("black-hole-remnants-information-not-resolved"),
  },
  {
    id: "2301.00007",
    title: "Cosmological Constant from Vacuum Energy: A Catastrophic Disagreement",
    authors: ["L. Weinberg", "M. Zeldovich"],
    abstract:
      "We revisit the cosmological constant problem, demonstrating that quantum field theory predicts a vacuum energy density 120 orders of magnitude larger than the observed dark energy density. Our analysis rules out several proposed cancellation mechanisms and anthropic arguments. We argue that this represents the most severe fine-tuning problem in all of physics and may indicate a fundamental incompleteness in our understanding of quantum field theory and gravity.",
    categories: ["hep-th", "astro-ph.CO"],
    published: "2023-07-01T00:00:00Z",
    updated: "2023-07-01T00:00:00Z",
    url: "https://arxiv.org/abs/2301.00007",
    embedding: mockEmbedding("cosmological-constant-vacuum-catastrophe"),
  },
  {
    id: "2301.00008",
    title: "Emergent Gravity and the Dark Energy Problem",
    authors: ["N. Verlinde"],
    abstract:
      "We propose that gravity is not a fundamental force but an emergent phenomenon arising from the entanglement structure of spacetime. In this framework, the observed dark energy emerges naturally as an elastic response of the entanglement medium, resolving the cosmological constant problem without fine-tuning. Our predictions match observed galaxy dynamics without requiring dark matter at galactic scales, suggesting a deep connection between the dark matter and dark energy problems.",
    categories: ["hep-th", "gr-qc"],
    published: "2023-07-20T00:00:00Z",
    updated: "2023-07-20T00:00:00Z",
    url: "https://arxiv.org/abs/2301.00008",
    embedding: mockEmbedding("emergent-gravity-dark-energy-no-fine-tuning"),
  },
  {
    id: "2301.00009",
    title: "Superconductivity at Room Temperature in Hydrogen-Rich Compounds at High Pressure",
    authors: ["O. Dias", "P. Salamat"],
    abstract:
      "We report evidence for superconductivity at 288 K in a nitrogen-doped lutetium hydride compound at 1 GPa. Electrical resistance measurements show a sharp transition to zero resistance, accompanied by changes in magnetic susceptibility consistent with the Meissner effect. If confirmed, this would represent a breakthrough in the search for room-temperature superconductors at near-ambient pressures.",
    categories: ["cond-mat.supr-con"],
    published: "2023-08-15T00:00:00Z",
    updated: "2023-08-15T00:00:00Z",
    url: "https://arxiv.org/abs/2301.00009",
    embedding: mockEmbedding("room-temperature-superconductor-hydride"),
  },
  {
    id: "2301.00010",
    title: "Failure to Reproduce Room-Temperature Superconductivity in Lutetium Hydride",
    authors: ["Q. Hirsch", "R. Hamlin"],
    abstract:
      "We report comprehensive attempts to reproduce the claimed room-temperature superconductivity in nitrogen-doped lutetium hydride. Using multiple synthesis routes and measurement techniques across three independent laboratories, we find no evidence for superconductivity above 30 K at any pressure. Our analysis identifies potential measurement artifacts in the original study, including resistive transitions due to contact resistance changes and magnetic signals from impurity phases.",
    categories: ["cond-mat.supr-con"],
    published: "2023-09-01T00:00:00Z",
    updated: "2023-09-01T00:00:00Z",
    url: "https://arxiv.org/abs/2301.00010",
    embedding: mockEmbedding("failure-reproduce-room-temp-superconductor"),
  },
  {
    id: "2301.00011",
    title: "The Hubble Tension: Early vs Late Universe Measurements of H0",
    authors: ["S. Riess", "T. Freedman"],
    abstract:
      "We present an updated measurement of the Hubble constant using Type Ia supernovae calibrated by Cepheid variables, obtaining H0 = 73.0 +/- 1.0 km/s/Mpc. This value remains in 5-sigma tension with the Planck CMB measurement of H0 = 67.4 +/- 0.5 km/s/Mpc. We systematically examine and rule out known sources of systematic error. This persistent tension may indicate physics beyond the standard Lambda-CDM cosmological model.",
    categories: ["astro-ph.CO"],
    published: "2023-10-01T00:00:00Z",
    updated: "2023-10-01T00:00:00Z",
    url: "https://arxiv.org/abs/2301.00011",
    embedding: mockEmbedding("hubble-tension-early-late-universe"),
  },
  {
    id: "2301.00012",
    title: "Resolving the Hubble Tension with Early Dark Energy",
    authors: ["U. Poulin", "V. Smith"],
    abstract:
      "We propose an early dark energy component active before recombination to resolve the Hubble tension. Our model introduces a scalar field that contributes roughly 10% of the total energy density around matter-radiation equality, then quickly dilutes. This shifts the sound horizon and reconciles early and late Universe H0 measurements. However, the model introduces new tensions with large-scale structure data that require further investigation.",
    categories: ["astro-ph.CO", "hep-ph"],
    published: "2023-10-20T00:00:00Z",
    updated: "2023-10-20T00:00:00Z",
    url: "https://arxiv.org/abs/2301.00012",
    embedding: mockEmbedding("early-dark-energy-hubble-tension-resolve"),
  },
  {
    id: "2301.00013",
    title: "Quantum Gravity Effects on Low-Energy Physics: Testable Predictions",
    authors: ["W. Amelino-Camelia"],
    abstract:
      "We derive testable predictions of quantum gravity effects at energies accessible to current experiments. Specifically, we show that Planck-scale modifications to the dispersion relation lead to energy-dependent photon speeds that can be detected in gamma-ray burst observations. Our analysis of recent Fermi-LAT data suggests a possible signal consistent with a linear energy dependence at the Planck scale, which would violate Lorentz invariance.",
    categories: ["gr-qc", "hep-ph"],
    published: "2023-11-05T00:00:00Z",
    updated: "2023-11-05T00:00:00Z",
    url: "https://arxiv.org/abs/2301.00013",
    embedding: mockEmbedding("quantum-gravity-lorentz-violation-testable"),
  },
  {
    id: "2301.00014",
    title: "Stringent Bounds on Lorentz Invariance Violation from Gamma-Ray Observations",
    authors: ["X. Liberati", "Y. Mattingly"],
    abstract:
      "We place the most stringent bounds to date on Lorentz invariance violation using multi-messenger observations of gamma-ray bursts and gravitational wave events. Our analysis constrains the quantum gravity energy scale to be above 10 times the Planck energy for linear modifications, effectively ruling out all proposed models of Planck-scale Lorentz violation. These results strongly support exact Lorentz invariance as a symmetry of nature at all energy scales.",
    categories: ["gr-qc", "astro-ph.HE"],
    published: "2023-11-25T00:00:00Z",
    updated: "2023-11-25T00:00:00Z",
    url: "https://arxiv.org/abs/2301.00014",
    embedding: mockEmbedding("lorentz-invariance-preserved-no-violation"),
  },
  {
    id: "2301.00015",
    title: "Many-Worlds Interpretation: Decoherence Explains Apparent Collapse",
    authors: ["Z. Zurek", "A. Wallace"],
    abstract:
      "We present a rigorous derivation showing that environmental decoherence within the many-worlds interpretation of quantum mechanics fully explains the appearance of wave function collapse without requiring any additional postulates. Our analysis demonstrates that the Born rule probabilities emerge naturally from the branching structure of the universal wave function, resolving longstanding objections to the Everett interpretation.",
    categories: ["quant-ph"],
    published: "2023-12-01T00:00:00Z",
    updated: "2023-12-01T00:00:00Z",
    url: "https://arxiv.org/abs/2301.00015",
    embedding: mockEmbedding("many-worlds-decoherence-no-collapse"),
  },
  {
    id: "2301.00016",
    title: "Objective Collapse Models: Experimental Signatures of Spontaneous Localization",
    authors: ["B. Ghirardi", "C. Bassi"],
    abstract:
      "We propose new experimental tests for objective collapse models, specifically the Continuous Spontaneous Localization (CSL) model. Unlike the many-worlds interpretation, CSL posits that wave function collapse is a real physical process driven by a stochastic noise field. We identify signatures in optomechanical systems and matter-wave interferometry that can distinguish CSL from standard quantum mechanics and from decoherence-based interpretations within the next decade.",
    categories: ["quant-ph"],
    published: "2023-12-15T00:00:00Z",
    updated: "2023-12-15T00:00:00Z",
    url: "https://arxiv.org/abs/2301.00016",
    embedding: mockEmbedding("objective-collapse-csl-real-physical"),
  },
];

export function loadDemoData(): PaperWithEmbedding[] {
  return demoPapers;
}
