// Help content data extracted from legacy source.
// Generated to retire src/extracted_javascript.js dependencies.

import { APP_RELEASE_CHANNEL } from '../core/version.js';

export const VERSION_HISTORY = {
  'Unreleased': {
    date: '—',
    title: '',
    sections: {
      ADDED: [],
      CHANGED: [],
      FIXED: [],
      REMOVED: [],
      DOCS: [
        'Help: links to the two video tutorials, Getting started and Going further, in the Help window\'s header, at the top of the ReadMe and at the top of the Detailed Workflow.'
      ]
    },
    aboutDialog: []
  },
  '6.3.0': {
    date: '2026-12-06',
    title: 'Inverted chart for digital negatives',
    sections: {
      ADDED: [
        'Scan Chart: Download Inverted Chart saves the chart already inverted, for a digital negative printed on film as it is, so the chart no longer has to be inverted in an image editor.'
      ],
      CHANGED: [
        'Scan Chart: a reversed scan (light rings on a dark ground: the film itself, or a print from a film that was not inverted) is refused with that reason and how to fix it, instead of "No chart marks were found".'
      ],
      FIXED: [],
      REMOVED: [],
      DOCS: [
        'Help: the Workflow, the ReadMe\'s Scan Chart entry and the Glossary\'s Scan chart entry cover the inverted chart and reversed scans.'
      ]
    },
    aboutDialog: [
      {
        label: 'Download Inverted Chart',
        desc: 'For a digital negative, download the chart already inverted and print it on film as it is (Measure Chart → Scan Chart).'
      },
      {
        label: 'Reversed scans recognized',
        desc: 'A scan of the film, or of a print from a film that was not inverted, is refused with what went wrong and how to fix it.'
      }
    ]
  },
  '6.2.0': {
    date: '2026-12-06',
    title: 'Scanner flare from a step wedge or gray scale',
    sections: {
      ADDED: [
        'Scan Chart: Measure flare with an instrument also reads a step wedge or gray scale scanned beside the print. Click a spot off the chart and type its L*, so an instrument too large for the chart\'s 6.8 mm patches can still measure flare, and a gray scale\'s published values can stand in for an instrument.'
      ],
      CHANGED: [],
      FIXED: [],
      REMOVED: [],
      DOCS: [
        'Help: the log-density toggle is in the Global Correction panel; the Glossary and ReadMe had placed it in Options and the Manual L* window.',
        'Help: the Workflow\'s scan steps now cover scanner flare, including measuring it on a step wedge or gray scale beside the print, and the ReadMe\'s Scan Chart entry mentions it.'
      ]
    },
    aboutDialog: [
      {
        label: 'Flare from a step wedge or gray scale',
        desc: 'If your instrument cannot fit inside the chart\'s patches, scan a wedge or gray scale beside the print and click its steps (Scan Chart → Advanced → Measure flare).'
      },
      {
        label: 'Scanner flare in the Workflow',
        desc: 'Help → Workflow\'s scan steps now cover setting and measuring scanner flare.'
      }
    ]
  },
  '6.1.0': {
    date: '2026-12-05',
    title: 'Scanner flare from instrument readings; any process',
    sections: {
      ADDED: [
        'Scan Chart: Measure flare with an instrument (under Advanced). Click 3 to 5 patches you have read with an instrument and type each reading; quadGEN works out the scanner\'s flare, shows how far each reading is off with it, and offers to use it. It allows for the scanner and the instrument seeing paper white differently, which does not change a correction.'
      ],
      CHANGED: [
        'Scan Chart: on wide screens the column beside the scan scrolls on its own, so the scan stays in place while you click patches.',
        'Channel Builder is labelled Experimental and its header button is no longer bright green, and the dialog says a single-ink calibration does not need it.',
        'Scan Chart no longer reads as photogravure-only: the how-to covers digital negatives (invert the chart, contact-print it, scan the finished print), and plate wording is now general (Show unevenness, the summary\'s Evenness row, the Print unevenness glossary entry).',
        'Measure Chart\'s tabs have icons (a notepad and pencil for Enter L*, a scanner for Scan Chart), and Enter L* no longer mentions the Wedgie tool.'
      ],
      FIXED: [],
      REMOVED: [],
      DOCS: [
        'Glossary: Scanner flare explains how to measure it with an instrument.'
      ]
    },
    aboutDialog: [
      {
        label: 'Measure scanner flare',
        desc: 'Click a few patches you have read with an instrument, and quadGEN works out your scanner\'s flare (Scan Chart → Advanced).'
      },
      {
        label: 'Any process',
        desc: 'Scan Chart\'s how-to covers digital negatives as well as plates and inkjet prints: scan the finished print.'
      },
      {
        label: 'Channel Builder marked Experimental',
        desc: 'A single-ink calibration does not need it: use Global Correction.'
      }
    ]
  },
  '6.0.0': {
    date: '2026-12-05',
    title: 'Scan Chart: corrections from a flatbed scan',
    sections: {
      ADDED: [
        'Scan Chart (Global Correction → Measure Chart): read a flatbed scan of the quadGEN scan chart instead of measuring patches with an instrument. The scan is shown with every chart mark and sampled patch outlined; point at a patch to see its reading, or show how unevenly the plate printed. Each of the 40 steps is averaged from six copies spread over the chart, with the plate\'s unevenness fitted out, and a scan that is not the chart, or whose copies disagree, is refused with the reason. Add scans of several prints made with the same .quad and they are combined, each print counted once: the list shows how far each print sits from the others and flags one that is far off or a print scanned twice, and the correction smooths more where the prints disagree. Generate Correction and Save as .txt work as they do for typed L* values. An optional scanner flare setting is remembered in the browser. Download Chart saves the chart to print (an uncompressed RGB TIFF, 3.7 × 6.1 in at 720 dpi), Download Inverted Chart saves it inverted for a digital negative, and the tab explains how to print and scan it. A scan of the film, or of a print from a film that was not inverted, is recognized as reversed and refused with how to fix it.'
      ],
      CHANGED: [
        'The Global Correction panel\'s Enter L* Values button is now Measure Chart, with tabs for typed L* values and scans.'
      ],
      FIXED: [
        'Dark mode: the chart is dark again, so its axis labels can be read (it had been white since 4.3.5), K and MK curves are drawn light so they show on it, the LAB smoothing, Plot smoothing and Correction gain labels are readable, and dialogs dim the page behind them instead of hiding it.',
        'Smart point numbers no longer pile on top of each other where points are close together: a number that would cover another goes below its point, and one with no room is left out (its marker stays).',
        'An empty “Channel change” menu no longer shows under a loaded correction.',
        'Readings that cannot be read in Measure Chart are refused with the reason, and no longer change the curve or add an Undo step.'
      ],
      REMOVED: [],
      DOCS: [
        'Help: the Workflow covers printing and scanning the scan chart; the ReadMe adds scanning and the QuadToneRIP curve-permission problem; the Glossary adds Scan chart, Scanner flare, Plate unevenness and Between prints, and its Auto white/black limit entries now describe what they do (they had said the options were disabled).'
      ]
    },
    aboutDialog: [
      {
        label: 'Scan Chart',
        desc: 'Build a correction from a flatbed scan of the quadGEN scan chart, with no measuring device; download the chart from the Scan Chart tab.'
      },
      {
        label: 'Several prints combined',
        desc: 'Add scans of several prints made with the same .quad: they are combined, and a print that does not match the others is flagged.'
      },
      {
        label: 'Dark mode readable again',
        desc: 'The chart, black-ink curves and smoothing labels are readable in dark mode, and dialogs dim the page behind them.'
      },
      {
        label: 'Point numbers kept apart',
        desc: 'Smart point numbers no longer overlap where points sit close together.'
      }
    ]
  },
  '5.4.0': {
    date: '2026-11-30',
    title: 'Print black, exact Undo & corrections applied once',
    sections: {
      ADDED: [
        'Print black (Global Correction panel): choose which measured step becomes 100% black when a step before the last prints darkest, as with open bite in photopolymer gravure. Every channel\'s curve ends at that step, the readings are rescaled to match, and the loaded quad and readings are kept so any choice can be changed or undone. When an earlier step reads more than 0.25 L* darker than the last one, quadGEN offers it in one click; readings from several prints in one file are averaged first.'
      ],
      CHANGED: [
        'The Density Solver is unavailable until it is repaired, because it exports flat or wrong curves. Measurements use Simple Scaling, including for anyone who had the Density Solver selected.',
        'Contrast Intent is not changed while Smart points hold the correction, and a note under the menu says so. Set it before loading the measurement.'
      ],
      FIXED: [
        'Undo and Redo take one click per action and restore every curve and limit exactly: ink limits, channel switches, Global Scale, loading or toggling a correction, Contrast Intent, Apply Intent, Edit Mode, nudges, X,Y edits, drags past the limit, bell shift and width, and Revert. Several had not been recorded, so Undo silently undid the previous action instead.',
        'Revert to Measurement returns the loaded correction at the current limits. It stopped partway with an error and left channels uncorrected.',
        'Ink limits, Global Scale, switched-off channels and per-channel corrections survive turning the correction off and on, LAB smoothing, density mode and plot smoothing, with or without Print black. A channel switched off could come back on at its full limit.',
        'Setting an ink limit to 0 and back keeps the channel\'s curve.',
        'Loading a correction still returns ink limits to the loaded .quad, and now says so.',
        'Auto-raise ink limits after import no longer raises channels to 100% ink. It read the correction\'s own numbers, which always end at 100%, instead of the channel\'s curve; a channel is now raised only when its curve peaks above its limit, and only that far.',
        'A global .cube or .acv correction is applied once. It had been stored in the curves and applied again on export, and loading one with Edit Mode on ignored the loaded quad. Correction Gain, ink limits and toggling now behave as they do for LAB, and a per-channel correction survives toggling the global one.',
        'Changing an ink limit, or typing in the Global Scale field, no longer applies a loaded correction a second time. Only the edited channel changes, and no channel is turned into a Smart curve. Below 100% Correction Gain, channels no longer exceed their ink limit.',
        'Status and error messages are shown again, over the top right of the chart. Errors stay longer and are not pushed out by routine messages.',
        'The Filmic (soft shoulder) intent no longer turns a measurement correction into solid black.',
        'Changing Contrast Intent rebuilds only the correction. It no longer discards ink-limit changes, Global Scale, Smart edits or per-channel corrections.',
        'Loading a LAB, CGATS or manual L* measurement while Edit Mode is on now gives the same curve as loading it with Edit Mode off. Before, it could export a badly wrong curve, and channels with inserted, deleted or undone point edits kept the uncorrected curve.',
        'A per-channel correction stays with its channel. Turning Edit Mode on dropped it when no global correction was loaded, and loading a global correction afterwards dropped it while still listing it. A newer per-channel file replaces the first instead of stacking on it, and keeps the channel\'s ink limit.',
        'A channel\'s Revert button returns its Smart points to the measurement, at the current limit. It did nothing when no global correction was loaded, or unlocked the correction so that it could be applied twice; it was also disabled after a nudge.',
        'Turning Edit Mode off and on again no longer applies a global correction a second time, and a per-channel file loaded after Edit Mode keeps the global correction.',
        'In Edit Mode, changing LAB smoothing or density mode gives the same curve as with Edit Mode off, and changing it back returns the curve. Channels with edited points keep them, and a message names them.',
        'A .quad that cannot be loaded says why, and the same file can be chosen again once it is fixed.',
        'The ink-limit warning names channels that stay at their limit ("K stays at its ink limit from 49.8% input"). It claimed "≥99% ink", and appeared for bell channels that only touch their limit.',
        'Partial-range targets whose response has already levelled off at Dmax or paper white are no longer extended as if it were still rising, which put tones up to 4 L* off (too dark for Dmax, too light for paper white). Targets that run from 0 to 100% are unchanged.',
        'The easing of a sharp end cliff also covers cliffs that rise over the last two or three steps.'
      ],
      REMOVED: [],
      DOCS: []
    },
    aboutDialog: [
      {
        label: 'Print black',
        desc: 'Choose the measured step that becomes 100% black when an earlier step prints darkest, as with open bite in photopolymer gravure.'
      },
      {
        label: 'Undo restores everything',
        desc: 'Each action is one Undo step, and Undo and Redo restore every curve and ink limit exactly.'
      },
      {
        label: 'Corrections applied once',
        desc: 'LAB, manual L*, .cube, .acv and per-channel corrections are applied once, through ink limits, Edit Mode, Revert and toggling.'
      },
      {
        label: 'Messages are back',
        desc: 'Status and error messages show over the chart, including why a file could not be loaded.'
      }
    ]
  },
  '5.3.1': {
    date: '2026-11-30',
    title: 'Default linearization reliability and accuracy fixes',
    sections: {
      ADDED: [],
      CHANGED: [],
      FIXED: [
        'Toggling Global Linearization off and back on no longer double-applies LAB or manual L* corrections in the default Simple Scaling workflow.',
        'Loading a new global LAB file to replace an existing one no longer stacks the new correction on top of the previous file\'s curves.',
        'Changing the Contrast Intent dropdown with an active LAB/CGATS/manual L* dataset now rebuilds the linearization curves instead of only updating the preview and .quad header.',
        'Measurement spot markers now refresh when switching between perceptual L* and log-density modes, and are now populated for CGATS (.ti3) and Manual L* measurements.',
        'Partial-range measurement targets (e.g., 10%–90%) preserve linear identity instead of distorting boundaries, and early-Dmax plateaus ease smoothly to 100% without a sharp single-step end cliff.',
        'Loading a per-channel LAB file while a global LAB correction is active no longer double-bakes the global correction or clears other channels\' corrected curves.',
        'LAB and CGATS getSmoothingControlPoints() now respond across the full 0–600% smoothing slider range, and .cube/.acv files with "lab" in their filenames are no longer misclassified as LAB measurements.'
      ],
      REMOVED: [],
      DOCS: [
        'Updated docs/print_linearization_guide.md to document noise-band smoothing and input-domain 1D LUT composition as the default linearization pipeline.'
      ]
    },
    aboutDialog: [
      {
        label: 'No toggle or replacement compounding',
        desc: 'Toggling Global Linearization off/on or loading a replacement LAB file now keeps the active correction applied once.'
      },
      {
        label: 'Live Contrast Intent & spot markers',
        desc: 'Changing Contrast Intent rebuilds LAB curves immediately, and spot markers update across L*/log-density switches, CGATS, and Manual L*.'
      },
      {
        label: 'Clean partial-range & plateau curves',
        desc: 'Partial-range targets preserve linear identity and early-Dmax plateaus ease smoothly to 100%.'
      }
    ]
  },
  '5.3.0': {
    date: '2026-11-20',
    title: 'Measurement corrections applied once, with noise-band smoothing',
    sections: {
      ADDED: [],
      CHANGED: [
        'LAB and manual L* readings are now smoothed by measurement noise instead of an averaging window: the measured response is the straightest curve within 1.5× the reading noise of every reading, so corrections land closer to the readings (a median 1.2 L* instead of 3.6 L* across the project\'s measurement files). The LAB smoothing slider now widens that band, up to 4×. The composite density solver keeps the previous smoothing for now.'
      ],
      FIXED: [
        'Targets with patches bunched at the ends (such as 0.2% … 99.8%) no longer produce an ink cliff and a flat top.',
        'LAB and manual L* corrections are now applied once; with Simple Scaling the readings had been applied twice (quarter tones on a 40-patch gravure target printed 4–6 L* too light).',
        'Turning on Edit Mode with a measurement correction loaded now keeps the corrected curve instead of seeding points from the uncorrected .quad.'
      ],
      REMOVED: [],
      DOCS: []
    },
    aboutDialog: [
      {
        label: 'Corrections applied once',
        desc: 'LAB and manual L* corrections are no longer applied on top of a pre-corrected copy of the loaded .quad.'
      },
      {
        label: 'Noise-band smoothing',
        desc: 'Readings are smoothed only by as much as their measurement noise allows, so real curve shape is kept.'
      },
      {
        label: 'No end-patch cliff',
        desc: 'Targets with patches bunched near 0% and 100% no longer flatten the top of the correction.'
      },
      {
        label: 'Edit Mode keeps corrections',
        desc: 'Turning on Edit Mode with a measurement loaded no longer makes the corrected curve jump.'
      }
    ]
  },
  '5.2.0': {
    date: '2026-11-20',
    title: 'Release-readiness and workflow reliability',
    sections: {
      ADDED: [],
      CHANGED: [
        'Auto Black Limit now defaults OFF for new browser profiles; saved preferences remain unchanged.',
        'Global Scale now uses one reversible transaction and one canonical percent/baseline state.'
      ],
      FIXED: [
        'The Edit Mode add-point cursor now sits on the curve instead of above it.',
        'Edit Mode can add and delete points again on channels whose ink limit is not an exact displayed percent.',
        'Smooth correction paths now enforce PCHIP when interpolation metadata is missing, legacy, or unknown; Linear remains the only technical exception.',
        'Invalid correction imports now leave the active correction, curves, history, baselines, and controls unchanged.',
        '.quad and CUBE imports now reject malformed, incomplete, extra, or non-finite data instead of silently truncating or reinterpreting it.',
        'Manual L* corrections, auto-raised ink limits, and Global Scale now create exact reversible history actions.',
        'Help, Manual L*, Channel Builder, and Intent Help now provide complete keyboard focus and close behavior.',
        'The portable app now retains its full layout and styling without a network connection.'
      ],
      REMOVED: [
        'Lab Tech has been shelved: its tab, chat controls, assistant runtime, and production network route are no longer included in the app.',
        'Unused correction-help markup and the duplicate root build template were removed.'
      ],
      DOCS: [
        'Format, architecture, workflow, and release-readiness documentation now reflect the shipped contracts.'
      ]
    },
    aboutDialog: [
      {
        label: 'Safer correction imports',
        desc: 'Malformed .quad and CUBE files are rejected before they can change active curves, history, or controls.'
      },
      {
        label: 'Reliable Undo and Redo',
        desc: 'Manual L*, Global Scale, and auto-raised ink-limit changes now restore the complete visible and exported state.'
      },
      {
        label: 'Mandatory PCHIP smoothing',
        desc: 'Smooth correction paths use shape-preserving PCHIP unless Linear is explicitly selected for technical use.'
      },
      {
        label: 'Fully offline bundle',
        desc: 'The single-file app now includes its styling and core workflows without requesting network resources.'
      },
      {
        label: 'Accessible dialogs',
        desc: 'Audited dialogs now keep keyboard focus contained, close consistently, and return focus to their opener.'
      },
      {
        label: 'Edit Mode point fixes',
        desc: 'The add-point ring sits on the curve, and clicking adds points again on channels whose ink limit is not an exact displayed percent.'
      }
    ]
  },
  '5.1.0': {
    date: '2026-02-06',
    title: 'LAB correction remap & Edit Mode seeding fix',
    sections: {
      ADDED: [
        'Auto Endpoint Rolloff (White/Black) controls now visible in Global Corrections panel with localStorage persistence (defaults: White OFF, Black ON).'
      ],
      CHANGED: [],
      FIXED: [
        'LAB corrections now use input-domain remapping (PCHIP composition) instead of gain multiplication, preventing non-monotonic results and flat plateaus on non-linear .quad curves.',
        'Edit Mode now seeds Smart points from the corrected curve when LAB/measurement corrections are active, preventing the plot from snapping back to the uncorrected baseline.'
      ],
      REMOVED: [],
      DOCS: []
    },
    aboutDialog: [
      {
        label: 'LAB correction remap',
        desc: 'Measurement corrections use PCHIP-composed domain remapping instead of gain multiplication, eliminating non-monotonic results and flat plateaus on non-linear curves.'
      },
      {
        label: 'Edit Mode seeding fix',
        desc: 'Smart points are now seeded from the corrected curve when LAB corrections are active, so the plot stays corrected when entering Edit Mode.'
      },
      {
        label: 'Auto Endpoint Rolloff UI',
        desc: 'White/Black auto-limit checkboxes are now visible in the Global Corrections panel with persistent defaults.'
      }
    ]
  },
  '5.0.2': {
    date: '2026-01-24',
    title: 'Smart Curve key point sync fix',
    sections: {
      ADDED: [],
      CHANGED: [],
      FIXED: [
        'Smart Curve key point nodes now follow the smoothed curve when adjusting the Plot Smoothing slider in Edit Mode.'
      ],
      REMOVED: [],
      DOCS: []
    },
    aboutDialog: [
      {
        label: 'Key point sync fix',
        desc: 'Smart Curve key point nodes now visually follow the smoothed curve when adjusting Plot Smoothing, instead of staying at their original positions.'
      }
    ]
  },
  '5.0.1': {
    date: '2026-01-24',
    title: 'Smart Curve drag fix',
    sections: {
      ADDED: [],
      CHANGED: [],
      FIXED: [
        'Smart Curve point markers now follow the cursor during drag operations instead of snapping back to the previous curve position.'
      ],
      REMOVED: [],
      DOCS: []
    },
    aboutDialog: [
      {
        label: 'Smart Curve drag fix',
        desc: 'Point markers now visually follow the cursor during drag, providing immediate feedback instead of snapping back.'
      }
    ]
  },
  '5.0.0': {
    date: '2026-01-24',
    title: 'Channel Builder & LAB correction fix',
    sections: {
      ADDED: [
        'Channel Builder wizard for creating multi-ink .quad files from L* measurements. 4-tab guided workflow: Reference K → Add Channels → Preview → Apply. Define reference K from measurements or import from current .quad, then add secondary channels by entering their density profiles. Session state persists across page reloads.'
      ],
      CHANGED: [],
      FIXED: [
        'LAB correction now applies at correct input positions for non-linear .quad curves. Previously, gain sampling used output ink level instead of input position, causing spot markers and actual corrections to diverge for non-linear curves.'
      ],
      REMOVED: [],
      DOCS: []
    },
    aboutDialog: [
      {
        label: 'Channel Builder wizard',
        desc: 'New guided workflow for building multi-ink .quad files from L* measurements. Define a reference K channel, then add secondary channels with their density profiles.'
      },
      {
        label: 'LAB correction domain fix',
        desc: 'Spot markers and actual corrections now align for all curve shapes including S-curves, shoulders, and other non-linear .quad curves.'
      }
    ]
  },
  '4.3.5': {
    date: '2025-01-19',
    title: 'Bell curve improvements & .quad parser fix',
    sections: {
      ADDED: [
        'Bell curve classifier now reports asymmetry metrics (asymmetryRatio, isLeftSkewed, isRightSkewed) for diagnostic insight into peak shape.',
        'Bell curve classifier now reports Gaussian fit quality (gaussianFitQuality) as R² coefficient measuring how well the curve matches an ideal Gaussian.'
      ],
      CHANGED: [
        'Bell apex shift and width scaling now use Gaussian falloff (exp(-d²/2σ²)) instead of linear exponential, providing smoother weighting without cusp artifacts at the apex.',
        'Bell curve resampling now uses PCHIP (monotone cubic Hermite) interpolation instead of linear interpolation, better preserving curve shape during transforms.',
        'Curve shape classification now uses Savitzky-Golay smoothing by default (configurable), which preserves peak height better than moving average.',
        'Chart rendering performance improved via static layer caching and RAF batching for update triggers.',
        'Binary search optimization in interpolation functions reduces lookup complexity from O(n) to O(log n).',
        'Error handling improvements in LAB redistribution pipeline for more robust correction processing.',
        'Refactored toggle handlers to use centralized utilities (syncToggleState, initializeToggle).'
      ],
      FIXED: [
        '.quad file parser now supports externally-created files that lack the ## QuadToneRIP header. Channel count is inferred from data and standard names applied for 8-channel (P600/P800) and 10-channel (P700/P900) configurations.',
        'XSS prevention via HTML escaping in status messages.'
      ],
      REMOVED: [],
      DOCS: [
        'Added docs/features/bell-curve-improvements-plan.md documenting multi-agent audit results and implementation status.'
      ]
    },
    aboutDialog: [
      {
        label: 'External .quad support',
        desc: 'Parser now loads .quad files created by external tools (no header required). Channels inferred from data count.'
      },
      {
        label: 'Bell curve diagnostics',
        desc: 'Classifier now reports asymmetry metrics and Gaussian fit quality (R²) for better peak shape analysis.'
      },
      {
        label: 'Gaussian weighting',
        desc: 'Bell apex shift and width scaling use smooth Gaussian falloff instead of linear exponential, eliminating cusp artifacts.'
      },
      {
        label: 'Performance improvements',
        desc: 'Static layer caching, RAF batching, and binary search optimization reduce rendering and lookup overhead.'
      }
    ]
  },
  '4.3.4': {
    date: '2025-10-30',
    title: 'LAB smoothing improvements',
    sections: {
      ADDED: [],
      CHANGED: [
        'LAB smoothing defaults improved for better handling of sparse measurement regions: K_NEIGHBORS increased from 2 to 4 (more neighboring points influence smoothing), SIGMA_CEIL increased from 0.15 to 0.30 (allows wider Gaussian kernels in sparse regions).',
        'Plot smoothing and LAB smoothing sliders now support up to 600% (previously capped at 300%) for extreme smoothing cases with noisy data or sparse measurement sets.',
        'LAB smoothing slider now scales linearly instead of using power curve (exponent changed from 1.35 to 1.0), providing more predictable and monotonic smoothing behavior across the full range.'
      ],
      FIXED: [
        'LAB smoothing slider no longer produces undulations (ripples that appear and disappear) as you increase the percentage. The combination of linear scaling and raised sigma ceiling prevents differential ceiling saturation across curve regions.'
      ],
      REMOVED: [],
      DOCS: []
    },
    aboutDialog: [
      {
        label: 'LAB smoothing improvements',
        desc: 'Better handling of sparse measurement regions with improved defaults (K_NEIGHBORS=4, SIGMA_CEIL=0.30) and extended slider range up to 600%.'
      },
      {
        label: 'Linear smoothing scaling',
        desc: 'LAB smoothing slider now scales linearly (exponent 1.0 instead of 1.35), eliminating undulation artifacts and providing more predictable behavior.'
      }
    ]
  },
  '4.3.3': {
    date: '2025-10-29',
    title: 'Correction gain fix',
    sections: {
      ADDED: [],
      CHANGED: [],
      FIXED: [
        'Correction gain at 100% now applies full LAB linearization corrections instead of reverting to baseline curves. The zero-smoothing and normalization code paths no longer overwrite LAB-corrected curves with baseline data.'
      ],
      REMOVED: [],
      DOCS: [
        'Updated correction gain, LAB ingestion, and global correction loader documentation with architectural details about Simple Scaling correction method and required guards to prevent baseline overwrite.',
        'Added regression test coverage (tests/e2e/correction-gain-100-baseline.spec.ts) validating that 100% gain applies full LAB corrections and that 99% and 100% gain produce identical results.'
      ]
    },
    aboutDialog: [
      {
        label: 'Correction gain 100% fix',
        desc: 'At 100% gain, LAB corrections are now fully applied. Previously, zero-smoothing and normalization paths were overwriting corrected curves with baseline.'
      }
    ]
  },
  '4.3.2': {
    date: '2025-10-30',
    title: 'Light blocking overlay fixes',
    sections: {
      ADDED: [],
      CHANGED: [],
      FIXED: [
        'Light blocking overlay reference line now remains fully visible at all zoom levels instead of being cut off when zooming past 100%.',
        'Light blocking overlay now updates immediately when channel density values change instead of requiring focus loss and mouse hover to refresh.'
      ],
      REMOVED: [],
      DOCS: []
    },
    aboutDialog: [
      {
        label: 'Light blocking overlay zoom fix',
        desc: 'The reference line now scales correctly with zoom level and stays visible when zoomed in past 100%.'
      },
      {
        label: 'Light blocking real-time updates',
        desc: 'The overlay refreshes immediately as you type density values instead of waiting for blur and mouseover.'
      }
    ]
  },
  '4.3.1': {
    date: '2025-10-29',
    title: 'Global correction layout fix',
    sections: {
      ADDED: [],
      CHANGED: [],
      FIXED: [
        'Global Correction tab content now stays inside the right-panel column, eliminating the doubled-width layout when you switch tabs.'
      ],
      REMOVED: [],
      DOCS: [
        'Panel-system reference and manual regression matrix now cover the Global Correction tab layout guard plus the associated Playwright check.'
      ]
    },
    aboutDialog: [
      {
        label: 'Global Correction layout guard',
        desc: 'The Global Correction pane reattaches to the vertical tab wrapper on load, so selecting the 🌐 tab no longer stretches the right panel.'
      }
    ]
  },
  '4.3.0': {
    date: '2025-10-28',
    title: 'Bell width scale',
    sections: {
      ADDED: [
        'Bell-classified channels now show a Bell Width card beneath Bell Apex with linkable left/right percent inputs, ±2 % (Shift=±5 %) nudges, and a Reset button so you can widen or tighten either side of the bell without reseeding Smart points.'
      ],
      CHANGED: [
        'Curve-shape metadata now reports left/right span samples plus bellWidthScale state (factors + link flag), and Smart key points reuse the same distance-weighted pipeline so width edits keep ordinals intact.'
      ],
      FIXED: [
        'Bell Width controls now disable ± buttons while a request runs, apply link toggle changes immediately, and clamp manual percent inputs (40–250%) so reversing direction takes effect on the very next click.',
        'Bell Width Smart curves now account for the previous width factor, so the first opposite-direction nudge moves Smart key points immediately instead of coasting in the old direction.',
        'Reset now re-plots the original bell curve (not just Smart key points), so the curve instantly snaps back to the baseline when you set both sides to 100 %.',
        'Smart-mode Bell Width edits now regenerate the plotted samples so the chart follows the moved Smart key points instead of leaving the handles floating over an unchanged curve.'
      ],
      REMOVED: [],
      DOCS: [
        'Updated `docs/features/bell_curve_shift.md`, `docs/manual_tests.md`, and Help → Glossary/Version History to cover the Bell Width Scale workflow, metadata fields, and regression plan.',
        'Documented the Smart bell-width regression alongside a new Playwright test (`tests/e2e/bell-width-scale.spec.ts`) and before/after screenshots so the plotted curve/Smart-handle sync stays traceable.'
      ]
    },
    aboutDialog: [
      {
        label: 'Bell Width Scale',
        desc: 'When Edit Mode is on and a channel detects as Bell you’ll now see a Bell Width card (below Bell Apex) with left/right % inputs, link toggle, ±2 %/±5 % nudges, and Reset so you can widen or tighten either slope without moving the apex.'
      }
    ]
  },
  '4.2.7': {
    date: '2025-10-26',
    title: 'Bell apex refinements',
    sections: {
      ADDED: [
        'Bell-classified channels expose a Bell Apex control in the Edit Curve panel with ± nudges and numeric entry so you can shift the detected apex horizontally without reloading Smart curves.'
      ],
      CHANGED: [
        'Curve-shape metadata now includes apex input/output percents plus bell-shift state, giving automation and the Help overlay direct insight into how far each bell has moved.'
      ],
      FIXED: [],
      REMOVED: [],
      DOCS: [
        'Help → ReadMe/Glossary/Version History and `docs/manual_tests.md` now cover the Bell Apex control, metadata fields, automation entry point, and Playwright regression.'
      ]
    },
    aboutDialog: [
      {
        label: 'Bell Apex Shift',
        desc: 'When Edit Mode is on and a channel detects as Bell you’ll see a Bell Apex card in the Edit Curve panel with ± buttons (Shift-click for bigger hops) and a numeric field; Smart ordinals stay put as you shift the apex.'
      }
    ]
  },
  '4.2.6': {
    date: '2025-10-27',
    title: 'Curve-shape detector & icon badges',
    sections: {
      ADDED: [
        'Curve-shape detector labels bell vs monotonic channels with 🔔/📈/➡️ icon badges in the channel table and exposes metadata through `window.getChannelShapeMeta()` for automation.'
      ],
      CHANGED: [
        'Badges now render glyphs only—no colored pill—keeping the sidebar tidy while tooltips reveal apex input and confidence.'
      ],
      FIXED: [],
      REMOVED: [],
      DOCS: [
        'Help → Glossary plus `docs/manual_tests.md` cover the curve-shape icon badges, apex/confidence tooltips, and Playwright regression.'
      ]
    },
    aboutDialog: [
      {
        label: 'Curve-shape badges',
        desc: 'Channel rows now show 🔔 (Bell), 📈 (Monotonic), or ➡️ (Flat) icons with apex/confidence tooltips, and `window.getChannelShapeMeta()` exposes the same metadata to scripts/tests.'
      }
    ]
  },
  '4.2.5': {
    date: '2025-10-26',
    title: 'Global corrections override baked curves',
    sections: {
      ADDED: [],
      CHANGED: [],
      FIXED: [
        'Loading a new LAB/CGATS/manual correction now reshapes baked `.quad` files right away instead of staying linear until you reduce the correction gain.'
      ],
      REMOVED: [],
      DOCS: [
        'Manual regression checklist now includes a “Global Correction Overrides Baked Metadata” test and the investigation lives in `artifacts/linearization_gain_bug.md`.'
      ]
    },
    aboutDialog: [
      {
        label: 'Baked metadata cleared automatically',
        desc: 'Fresh global corrections now override stale `bakedGlobal` flags so the plotted curve follows the dashed overlay at 100 % gain, even on previously baked `.quad` files.'
      }
    ]
  },
  '4.2.4': {
    date: '2025-10-25',
    title: 'Manual L* modal restored',
    sections: {
      ADDED: [],
      CHANGED: [],
      FIXED: [
        '“Enter L* Values” once again opens the Manual L* modal so you can enter measured patches without touching the source.'
      ],
      REMOVED: [],
      DOCS: []
    },
    aboutDialog: [
      {
        label: 'Manual L* flow',
        desc: 'The full Manual Luminosity modal is back—click “Enter L* Values” under Global Correction to add measurements.'
      }
    ]
  },
  '4.2.3': {
    date: '2025-10-24',
    title: 'Status banners back on-chart',
    sections: {
      ADDED: [],
      CHANGED: [
        'Session status and status alerts sit on the chart edges again and stretch with the plotted width, so they stay aligned as you resize the panel.'
      ],
      FIXED: [
        'Restored the legacy `window.elements` helper so automation and smoke tests can reach the channel table without custom wiring.'
      ],
      REMOVED: [],
      DOCS: []
    },
    aboutDialog: [
      {
        label: 'Chart-edge banners',
        desc: 'Session status (top-left) and status alerts (top-right) now float over the chart again and resize with it.'
      },
      {
        label: 'Automation helper',
        desc: '`window.elements` is back, keeping smoke tests and scripts working without extra bootstrapping.'
      }
    ]
  },
  '4.2.2': {
    date: '2025-10-23',
    title: 'Right-panel layout restoration',
    sections: {
      ADDED: [],
      CHANGED: [],
      FIXED: [
        'Right panel (Edit Curve / Global Correction vertical tabs) now spans the full page height while Channels / Lab Tech / Preview stay anchored under the main chart column, resolving the collapsed side-panel layout.'
      ],
      REMOVED: [],
      DOCS: [
        'Updated `docs/ui/panel-system.md` to document the three-child app-layout contract (main-content-area, panelDivider, rightPanel) so future HTML edits preserve the side panel.'
      ]
    },
    aboutDialog: [
      {
        label: 'Side panel restored',
        desc: 'Edit Curve and Global Correction tabs render beside the chart again instead of collapsing into the bottom tab stack.'
      },
      {
        label: 'Panel structure doc',
        desc: 'Panel-system reference now calls out the required app-layout children, making it easier to keep the side panel wired correctly.'
      }
    ]
  },
  '4.2.1': {
    date: '2025-10-20',
    title: 'Ink-load overlay & docs refresh',
    sections: {
      ADDED: [
        'Cumulative ink-load overlay lives under ⚙️ Options, sums every enabled channel, and flips from dashed gray to solid red once totals clear the configurable warning threshold; tooltips now report the per-input total with an overshoot warning.'
      ],
      CHANGED: [],
      FIXED: [],
      REMOVED: [],
      DOCS: [
        'Help → ReadMe and Glossary call out the new ink-load overlay toggle, threshold control, and tooltip behaviour.'
      ]
    },
    aboutDialog: [
      {
        label: 'Ink-load overlay',
        desc: 'Toggle the cumulative ink trace in ⚙️ Options to monitor total coverage; dashed gray segments sit under your warning threshold while solid red highlights overshoot.'
      },
      {
        label: 'Help updates',
        desc: 'ReadMe and Glossary now spell out the ink-load overlay controls and what the threshold warning cues look like.'
      }
    ]
  },
  '4.2.0': {
    date: '2025-10-19',
    title: 'Reference overlay & Edit Mode polish',
    sections: {
      ADDED: [
        'Light-blocking overlay can now load a reference `.quad`, letting you compare live curves against a saved baseline without leaving quadGEN.'
      ],
      CHANGED: [
        'Edit UI is reorganized so Smart-curve controls live together and overlay toggles sit near the chart for faster access.'
      ],
      FIXED: [
        'Dragging a Smart point now keeps neighboring markers aligned and preserves any ink-limit increase once you release the point.'
      ],
      REMOVED: [],
      DOCS: [
        'Edit Mode spec documents that drag-based ink-limit raises persist after the move completes.'
      ]
    },
    aboutDialog: [
      {
        label: 'Reference overlay',
        desc: 'Load a reference `.quad` into the light-blocking overlay to spot deviations between your current curve and a saved baseline.'
      },
      {
        label: 'Streamlined Edit Mode',
        desc: 'Curve-edit controls, overlay toggles, and Smart tools now sit together so you can tweak points and overlays without tab hopping.'
      },
      {
        label: 'Ink-limit drag persistence',
        desc: 'Dragging a Smart point past the ink cap bumps the channel limit and keeps that headroom once you let go.'
      }
    ]
  },
  '4.1.0': {
    date: '2025-10-17',
    title: 'Spot markers & correction gain blend',
    sections: {
      ADDED: [
        'Manual L* modal remembers your last Patch % layout after Save/Generate so recurring manual workflows reopen with familiar spacing.',
        'Measurement spot marker overlay (⚙️ Options → Show measurement spot markers) lines badges along a 70 % rail with green checks for ±1 % tolerance and directional arrows showing how much to lighten or darken each patch.',
        'Correction gain slider (🌐 Global Correction) blends the identity ramp with the measured correction so you can audition partial mixes while charts, spot markers, previews, and exports stay in sync.'
      ],
      CHANGED: [
        'Auto-raise ink limits now starts disabled; enable it per session when a correction needs extra headroom.',
        'Correction overlay once again draws the dashed linear baseline for instant identity comparisons; light-blocking overlay now supports reference `.quad` file loading for visual comparison.',
        'Measurement spot markers stay pinned to the unzoomed 70 % rail and scale with the correction gain slider—0 % shows all green checks, higher percentages expand the arrows and labels.'
      ],
      FIXED: [
        'Plot smoothing reverted to the legacy boundary window to eliminate the reversal introduced by the earlier adaptive experiment.'
      ],
      REMOVED: [],
      DOCS: [
        'Manual regression checklist now calls out the auto-raise default, notes the current highlight reversal at high smoothing, and documents the measurement spot marker overlay behaviour.',
        'Plot-smoothing start/tail notes explain the present head/tail blend order for future rework.',
        'Help ReadMe/Glossary highlight the correction overlay baseline return, the light-blocking overlay’s missing reference guide, and the new measurement spot marker workflow.',
        'Manual L* feature spec records that patch layouts persist after Save/Generate.'
      ]
    },
    aboutDialog: [
      {
        label: 'Measurement spot markers',
        desc: 'Enable the spot marker overlay in ⚙️ Options to see green checks for LAB readings within ±1 % and proportional arrows when a patch needs darkening or lightening; markers stay fixed on a 70 % rail even while you zoom.'
      },
      {
        label: 'Correction gain slider',
        desc: 'Blend between the identity ramp (0 %) and the full LAB correction (100 %); scrubbing now batches updates for ~150 ms, then redraws the chart, markers, and exports with the selected mix.'
      },
      {
        label: 'Auto-raise default',
        desc: 'Auto-raise ink limits loads disabled so you can opt in per session whenever a correction needs extra headroom.'
      }
    ]
  },
  '4.0.0': {
    date: '2025-10-15',
    title: 'Options overlays & density workflow refresh',
    sections: {
      ADDED: [
        'Options panel now includes light blocking and correction target overlays, plus default-on curve dragging and snapshot flags for faster Edit Mode work.',
        'Channel ink locks and import-time auto-raise keep corrections aligned with ink ceilings.',
        'Channel Density column ships with studio presets and a Compute button so manual versus solver constants stay traceable in the UI.'
      ],
      CHANGED: [
        'Simple Scaling is the primary correction method with automatic density solver integration when needed.',
        'Light mode loads by default, LAB smoothing starts at 0 %, and overlays scale to the active ink ceiling for clearer comparisons.',
        'Composite solver reuses normalized coverage ceilings, baseline-proportional shares, and ladder tapers to hand off corrections smoothly while retaining guardrails.'
      ],
      FIXED: [
        'Global .cube and .acv imports now stay monotone and correctly oriented, so baseline ramps reflect the intended shape.',
        'Resetting LAB or plot smoothing to 0 % restores baseline amplitude and ink-limit fields without manual clean-up.',
        'Smart key points and undo history remain stable after channel-percent nudges or auto-raise adjustments.'
      ],
      REMOVED: [],
      DOCS: [
        'Workflow guidance now lives in docs/quadgen_user_guide.md, and the print linearization guide consolidates LAB processing, manual density defaults, and Simple Scaling notes.',
        'Auto-raise, density solver, and ingestion specs document smoothing interoperability and manual density inputs; Help ReadMe and Glossary mirror the updates.'
      ]
    },
    aboutDialog: [
      {
        label: 'Options overlays',
        desc: 'Toggle light blocking and correction targets directly from ⚙️ Options; curve dragging and snapshot flags now load enabled so edits feel immediate.'
      },
      {
        label: 'Density inputs',
        desc: 'Channel Density fields ship with presets plus a Compute button—manual overrides, solver results, and coverage badges now stay traceable in one place.'
      },
      {
        label: 'Simple Scaling default',
        desc: 'Simple Scaling handles LAB corrections by default, while the density solver remains one click away when multi-ink redistribution is required.'
      }
    ]
  },
  '3.1.4': {
    date: '2025-10-07',
    title: 'L* vs log-density normalization toggle',
    sections: {
      ADDED: [
        'Log-density normalization toggle appears in both the Global Correction panel and Manual L* entry so operators can flip between perceptual (L*) and optical-density workflows.'
      ],
      CHANGED: [
        'Perceptual L* remains the default for direct printer linearization; enabling the toggle converts LAB/CGATS/manual data to CIE log density (Dmax-normalized) for digital-negative calibration.'
      ],
      FIXED: [
        'Global LAB/CGATS loads no longer mark the correction as baked just for toggling; the Global enable switch stays available for regression checks.'
      ],
      REMOVED: [],
      DOCS: [
        'Print linearization guide, Help Version History, and internal references updated to explain when to use L* versus log density and note the new default.'
      ]
    },
    aboutDialog: [
      {
        label: 'Normalization Toggle',
        desc: 'Switch between perceptual L* and log-density processing directly from the Global Correction panel or Manual L* entry.'
      },
      {
        label: 'Digital-Negative Ready',
        desc: 'Log-density mode converts LAB/CGATS/manual data with Dmax normalization so optical workflows land on the correct tone scale without double scaling.'
      }
    ]
  },
  '3.1.3': {
    date: '2025-10-07',
    title: 'Baked ink-limit workflow refinements',
    sections: {
      ADDED: [
        'Vitest coverage now exercises the rebased ink-limit workflow so undo/redo and baked-status metadata stay reliable.'
      ],
      CHANGED: [
        'Smoke gate (`npm run test:smoke`) runs just the Playwright load check while the active-range diagnostics remain paused.',
        'Percent and End inputs immediately show the effective ink limits when corrections (.cube/.txt) are active.',
        'Undo/redo and revert flows restore the rebased ink limits so manual edits resume from the baked baseline instead of the original .quad.'
      ],
      FIXED: [
        'Processing detail labels now surface “Global (baked)” so the graph header matches the rebased correction state.',
        'Global LUT baking samples each correction once, keeping LUTs like `negative.cube` at their expected peak ink (~87 %).'
      ],
      REMOVED: [
        'Scaling State audit panel disappeared from Help → Version History; telemetry now lives in diagnostics scripts.'
      ],
      DOCS: [
        'Ink-limit simplification checklist documents the rebase execution plus the revert-alignment steps.'
      ]
    },
    aboutDialog: [
      { label: 'Baked Workflow', desc: 'Ink limit fields, history, and status badges now update to the rebased baseline the moment a correction is baked.' },
      { label: 'LUT Sampling', desc: 'Global LUTs are sampled once per bake so sub-100% ramps (like negative plates) stay on target.' }
    ]
  },
  '3.1.2': {
    date: '2025-10-06',
    title: 'Active-range flag & LUT clamp defaults',
    sections: {
      ADDED: [
        'Active-range linearization flag (`enableActiveRangeLinearization`) stays opt-in with fresh Vitest coverage across delayed-onset, zero-ink, and tiny-span cases.',
        'Cube endpoint anchoring flag now defaults off so sub-100% LUT maxima (like negative plates) load without manual toggles.'
      ],
      CHANGED: [
        'apply1DLUT shares its interpolation prep across fixed and active-range paths while keeping the legacy route intact when the flag is disabled.',
        'Smoke gate (`npm run test:smoke`) runs only the Playwright check; the active-range diff diagnostics are sidelined while the pipeline work is paused.'
      ],
      FIXED: [
        'Global LUT application honours the cube-endpoint anchoring flag so LUT-driven scaling actually shows up in exported curves.'
      ],
      REMOVED: [],
      DOCS: [
        'Print linearization guide documents active-range mapping plus the new flag toggle.',
        'Active-range migration checklist now tracks the diagnostics hook status and how to re-enable the diff script when feature work resumes.',
        'Help → Version History and internal guides now explain how to disable or restore the cube endpoint clamp.'
      ]
    },
    aboutDialog: [
      { label: 'Active-range Flag', desc: 'Opt-in flag stays available with expanded tests and docs covering delayed-onset and zero-ink scenarios.' },
      { label: 'LUT Clamp Toggle', desc: 'Cube endpoint anchoring defaults off so negative-density LUTs scale curves; re-enable the clamp when legacy exports need 0/100 endpoints.' }
    ]
  },
  '3.1.1': {
    date: '2025-10-06',
    title: 'Quad export metadata polish',
    sections: {
      ADDED: [],
      CHANGED: [
        'Exported .quad limit summary now reports the highest ink value present after corrections instead of mirroring the on-screen ink limit.'
      ],
      FIXED: [
        'Linearization intent comments only appear when LAB/CGATS measurements are active, so LUT-only exports stay clean.'
      ],
      REMOVED: [],
      DOCS: []
    },
    aboutDialog: [
      { label: 'Accurate Ink Limits', desc: 'Exported .quad headers now reflect the true peak ink after corrections, not just the UI cap.' },
      { label: 'Scoped Intent Notes', desc: '“Linearization Applied” comments show up only when LAB/CGATS data is baked into the export.' }
    ]
  },
  '3.1.0': {
    date: '2025-10-05',
    title: 'Scaling coordinator rollout',
    sections: {
      ADDED: [
        'Targeted Vitest coverage asserts AI-driven scaling requests travel through the coordinator with the correct metadata.',
        'Help → Version History now includes a Scaling State audit panel with live counters plus refresh/reset controls for the declarative-state rollout.',
        'New scaling-state workflow tests (Vitest + Playwright) cover flag toggles, rapid scaling, and undo/redo parity.'
      ],
      CHANGED: [
        'Global Scale calls are now queued behind undo-safe transactions when the coordinator flag is on; toggle via `enableScalingCoordinator(true)`.',
        'Window/global scaling helpers queue through the coordinator and expose `legacy*` fallbacks for diagnostics utilities.',
        '`scalingStateAudit` records per-reason counters and the diagnostics harness aggregates them for telemetry; dev builds enable `__USE_SCALING_STATE` by default.'
      ],
      FIXED: [
        'Smart point parity for preloaded `.quad` curves samples relative ink, keeping Edit Mode key points aligned when channels are limited.',
        'Lab Tech scaling commands now surface coordinator failures instead of reporting success on rejected queue operations.',
        'Scaling-state parity remains intact when clamping back to 100 % ink; `maxAllowed` resets alongside legacy globals.',
        'Undo/redo history refresh uses UI hooks, eliminating the missing-trigger warnings seen in scaling-state Playwright runs.',
        'Contrast intent reapply is idempotent—the original baseline is reused so repeated picks no longer compound the curve.',
        'Per-channel ink limit edits rescale the original `.quad` samples and skip default Smart ramps while Edit Mode is off, preventing linearized plots.'
      ],
      REMOVED: [],
      DOCS: [
        'Phase 0 scaling checklist, regression matrix, and in-app notes updated for handoff.',
        'CLAUDE.md and AGENTS.md now document the coordinator flag (`enableScalingCoordinator`) and window bridge.',
        'Scaling UI migration checklist and Smart/LAB parity diagnostics updates captured in `docs/features/SCALING_IMPROVEMENT_PLANS.md`.',
        'Clamp-to-100 parity fix, undo trigger corrections, and private-lab rollout workflow documented across Phase 2 plan/checklists and `docs/manual_tests.md`.'
      ]
    },
    aboutDialog: [
      { label: 'Scaling Coordinator', desc: 'Global Scale now routes through the transaction-aware coordinator, with diagnostics fallbacks and expanded telemetry.' },
      { label: 'Smart Curve Parity', desc: 'Preloaded .quad curves keep their shape—Smart points and ink-limit edits stay aligned without auto-created ramps.' },
      { label: 'Workflow Coverage', desc: 'Fresh Vitest and Playwright suites exercise scaling-state toggles, undo/redo parity, and AI-driven queue usage.' },
      { label: 'Docs Refresh', desc: 'Phase 0 handoff notes, scaling plans, and manual test guides now cover the coordinator rollout and parity fixes.' }
    ]
  },
  '3.0.4': {
    date: '2025-10-04',
    title: 'Smart baking guard',
    sections: {
      ADDED: [],
      CHANGED: [],
      FIXED: [
        'Smart curve baking now reseeds the full LAB measurement set and marks the graph status as *BAKED* on first enable, avoiding the two-point collapse regression.',
        'Global revert button disables once LAB data is baked into Smart curves so you aren’t led to a silent no-op; undo remains available for rollbacks.'
      ],
      REMOVED: [],
      DOCS: []
    },
    aboutDialog: [
      { label: 'Smart Baking', desc: 'LAB corrections converted into Smart curves keep every measurement point and display the *BAKED* tag immediately.' },
      { label: 'Revert Guard', desc: 'Once a correction is baked, the global revert control deactivates—undo is the path back to raw measurements.' }
    ]
  },
  '3.0.3': {
    date: '2025-10-03',
    title: 'Smart scaling polish',
    sections: {
      ADDED: [
        'Added a Playwright regression that verifies inserting a Smart point with MK limited to 50% lands on the plotted curve.',
        'Added a Playwright regression that exercises global Scale with Edit Mode enabled so Smart curves stay aligned after ink-limit changes.'
      ],
      CHANGED: [],
      FIXED: [
        'Smart point insertion and recompute now respect per-channel ink limits, eliminating the double-scaled plots and missing markers introduced after the scaling tweaks.',
        'Global scale now preserves Smart curve positioning by skipping the redundant relative-output rescale, preventing the 0.8^2 shrink when scaling after edits, and per-channel edits reapply the active Scale so you can’t bypass the multiplier.'
      ],
      REMOVED: [],
      DOCS: []
    },
    aboutDialog: [
      { label: 'Smart Points', desc: 'Editing Smart curves with reduced ink limits no longer double scales the plot or drops control points.' },
      { label: 'Regression Suite', desc: 'New Playwright coverage keeps Smart-point insertion and global Scale interactions stable.' }
    ]
  },
  '3.0.2': {
    date: '2025-10-03',
    title: 'Global + Nudge polish',
    sections: {
      ADDED: [
        'Added a Playwright regression to confirm the Edit Mode Delete button removes an interior Smart key point as expected.',
        'Added a Playwright regression that covers LK ink-limit edits after toggling Edit Mode so the state stays in sync.',
        'Added a Playwright regression that flips the global correction toggle to ensure LAB data can be disabled and re-enabled.',
        'Added a Playwright regression that verifies Edit Mode nudges stay at a 1% step even with zoom and reduced ink limits.'
      ],
      CHANGED: [],
      FIXED: [
        'Edit Mode Delete button removes the selected Smart key point again instead of doing nothing.',
        'LK per-channel scaling now increases the ink limit when you raise the percentage after leaving Edit Mode.',
        'Global correction toggle now actually disables the loaded LAB correction until you turn it back on.',
        'Edit Mode nudges now move points by exactly 1% in chart space; zoom and reduced ink limits no longer amplify the step.'
      ],
      REMOVED: [],
      DOCS: []
    },
    aboutDialog: [
      { label: 'Smart Point Nudges', desc: 'Edit Mode nudges now move Smart points by exactly 1% even after you zoom the chart or limit channel ink.' },
      { label: 'LAB Toggle', desc: 'Global LAB/LUT corrections truly disable when you flip the toggle off, matching the legacy behaviour.' },
      { label: 'Regression Coverage', desc: 'Playwright tests cover Delete button, LK scaling, global toggle, and Smart-point nudges.' }
    ]
  },
  '3.0.1': {
    date: '2025-10-02',
    title: 'Intent remap parity',
    sections: {
      ADDED: [
        'Added a Playwright regression to confirm the Intent dropdown enables after loading a .quad file.'
      ],
      CHANGED: [],
      FIXED: [
        'Restored PoPS Matte, PoPS Uncoated, and PoPS Uncoated (softer) intent presets so the modular dropdown matches the legacy single-file build.',
        'Intent dropdown now enables automatically after loading a .quad whenever no LAB/CGATS measurement is active.'
      ],
      REMOVED: [
        'Removed the legacy parity harnesses that relied on `quadgen.html`; automated tests now target modular quadGEN only.'
      ],
      DOCS: []
    },
    aboutDialog: [
      { label: 'Contrast Intent Parity', desc: 'PoPS Matte/Uncoated presets return to the modular dropdown, matching the legacy quadGEN lineup.' },
      { label: 'Intent Remap', desc: 'Intent dropdown now enables automatically after you load a .quad when no LAB/CGATS data is active.' },
      { label: 'Regression Coverage', desc: 'New Playwright regression verifies the Intent controls stay enabled after loading .quad files.' },
      { label: 'Test Suite Cleanup', desc: 'Legacy parity harnesses tied to quadgen.html were retired so automated checks focus on the modular build.' }
    ]
  },
  '3.0.0': {
    date: '2025-10-01',
    title: 'Modular milestone',
    sections: {
      ADDED: [],
      CHANGED: [
        'Modularization work: retired `src/extracted_javascript.js`; every UI panel, parser, and history hook now imports shared ES modules.',
        'Modularization work: rebuilt global/per-channel revert and Edit Mode to share the measurement-seed/state helpers used by Lab Tech.',
        'Modularization work: consolidated file ingestion (.quad, LAB/CGATS/CTI3, Manual L*, LUT, ACV) onto the modular printer-space pipeline with consistent smoothing/metadata.',
        'Modularization work: reorganized the workspace (`src/`, `scripts/`, `docs/`, `archives/`) and documented a regeneration toolchain (architecture map, doc index, Playwright guard).',
        'Benefits: clear separation of concerns—state management, UI, parsing, and math live in focused modules, simplifying onboarding and review.',
        'Benefits: undo/redo, Lab Tech automation, and manual UI share codepaths, reducing drift and regression risk.',
        'Benefits: file handling parity across sources enables centralized future tweaks with consistent smoothing/anchoring.',
        'Benefits: cleaner project tree keeps builds/tests/docs aligned with the modular distribution.',
        'Benefits: modular structure improves portability; the same source can be bundled for web, packaged for desktop, or embedded in other tooling.'
      ],
      FIXED: [
        'Channel percent/end inputs no longer revert while you type; values commit on change instead of every keystroke.'
      ],
      REMOVED: [],
      DOCS: []
    },
    aboutDialog: [
      { label: 'Modularization Work', desc: 'Modularization work: retired `src/extracted_javascript.js`; every UI panel, parser, and history hook now imports shared ES modules.' },
      { label: 'Modularization Work', desc: 'Modularization work: rebuilt global/per-channel revert and Edit Mode to share the measurement-seed/state helpers used by Lab Tech.' },
      { label: 'Modularization Work', desc: 'Modularization work: consolidated file ingestion (.quad, LAB/CGATS/CTI3, Manual L*, LUT, ACV) onto the modular printer-space pipeline with consistent smoothing/metadata.' },
      { label: 'Modularization Work', desc: 'Modularization work: reorganized the workspace (`src/`, `scripts/`, `docs/`, `archives/`) and documented a regeneration toolchain (architecture map, doc index, Playwright guard).' },
      { label: 'Benefits', desc: 'Benefits: clear separation of concerns—state management, UI, parsing, and math live in focused modules, simplifying onboarding and review.' },
      { label: 'Benefits', desc: 'Benefits: undo/redo, Lab Tech automation, and manual UI share codepaths, reducing drift and regression risk.' },
      { label: 'Benefits', desc: 'Benefits: file handling parity across sources enables centralized future tweaks with consistent smoothing/anchoring.' },
      { label: 'Benefits', desc: 'Benefits: cleaner project tree keeps builds/tests/docs aligned with the modular distribution.' },
      { label: 'Benefits', desc: 'Benefits: modular structure improves portability; the same source can be bundled for web, packaged for desktop, or embedded in other tooling.' }
    ]
  },
  '2.6.4': {
    date: '2025-09-27',
    title: 'Legacy LAB/CGATS alignment',
    sections: {
      ADDED: [],
      CHANGED: [],
      FIXED: [
        'Legacy LAB loader and manual L* entry now use the printer-space inversion helper (density smoothing + PCHIP) so symmetric datasets cross at 50% without flattening.',
        'Legacy CGATS/CTI3 imports share the same inversion helper, keeping plotted curves monotone with anchored endpoints and matching smoothing previews.'
      ],
      REMOVED: [],
      DOCS: [
        'Updated CGATS.17 spec summary in the Help documentation to note the shared inversion workflow.'
      ]
    },
    aboutDialog: [
      { label: 'LAB & CGATS Parity', desc: 'Legacy quadGEN now matches the modular printer-space inversion, so LAB, manual, and CGATS curves line up.' },
      { label: 'Documentation', desc: 'CGATS.17 spec entry explains the shared inversion + smoothing behaviour.' }
    ]
  },
  '2.6.3': {
    date: '2025-09-21',
    title: 'Scale control handoff',
    sections: {
      ADDED: [],
      CHANGED: [
        'Lab Tech AI exposes scale_channel_ends_by_percent, so the assistant can drive the global Scale control directly.',
        'Use the Scale field above the channel list to adjust every End value proportionally.',
        'Global Scale input now auto-clamps once any channel would reach 100% (65,535) and accepts entries up to 1000% for proportional boosts.',
        'Graph labels track the highest ink value on each curve so low-limit channels no longer display inflated percentages.',
        'Removed the dotted intent reference overlay when only a .quad curve is loaded for a cleaner plot.'
      ],
      FIXED: [
        'Global Scale control now scales against per-channel baselines, so 90% → 95% applies once instead of stacking and channel edits no longer throw baseline errors.',
        'Printer initialization defers intent guards until a .quad is loaded, eliminating the missing hasLoadedQuadCurves reference on startup.'
      ],
      REMOVED: [],
      DOCS: []
    },
    aboutDialog: [
      { label: 'Scale Control', desc: 'Global Scale reuses cached baselines—90%→95% no longer compounds and channel edits stay clean.' },
      { label: 'Scale Field', desc: 'Use the Scale field above the channel list to adjust every End value proportionally.' },
      { label: 'Auto Clamp', desc: 'Scaling stops automatically when the first channel would hit 100% ink (65,535), and the input now accepts up to 1000%.' },
      { label: 'Chart Labels', desc: 'Ink labels sit at the peak ink value, so flat curves report the true endpoint.' },
      { label: 'Clean Plot', desc: 'The dotted intent reference is hidden when only a .quad is loaded, keeping the chart uncluttered.' },
      { label: 'Lab Tech', desc: 'Assistant can set the Scale via scale_channel_ends_by_percent without touching individual channels.' }
    ]
  },
  '2.6.2': {
    date: '2025-09-20',
    title: '1D LUT limit increase',
    sections: {
      ADDED: [],
      CHANGED: [
        '1D .cube parser now accepts up to 256 samples even without a LUT_1D_SIZE header.'
      ],
      FIXED: [
        'Channel percent/end inputs no longer revert while you type; values commit on change instead of every keystroke.'
      ],
      REMOVED: [],
      DOCS: []
    },
    aboutDialog: [
      { label: '1D LUT Support', desc: '1D .cube imports now handle up to 256 samples; include LUT_1D_SIZE when possible for clarity.' }
    ]
  },
  '2.6.1': {
    date: '2025-09-20',
    title: 'Intent remap guard + opt-in sweeps',
    sections: {
      ADDED: [],
      CHANGED: [
        'Intent tuning sweep tests now skip by default; set QUADGEN_ENABLE_TUNING_SWEEPS=1 to run the long-form harness.'
      ],
      FIXED: [
        'Apply Intent remains available after loading a global .acv or .cube; it only disables when active LAB/CGATS/TI3 measurement data is applied.'
      ],
      REMOVED: [],
      DOCS: []
    },
    aboutDialog: [
      { label: 'Intent Remap Guard', desc: 'Apply Intent stays available after loading global .acv/.cube data unless a LAB/CGATS/TI3 measurement is active.' }
    ]
  },
  '2.6.0': {
    date: '2025-09-20',
    title: 'CGATS parity + rolloff pause',
    sections: {
      ADDED: [
        'Recognized Argyll CTI3 (.ti3) measurement files alongside CGATS.17 for LAB linearization imports.'
      ],
      CHANGED: [
        'Standardized all user-facing terminology to say “Key Point” across labels, tooltips, and status messages.',
        'Auto white/black limit rolloff controls are temporarily hidden while we retune the detector; no automatic knees apply in this build.'
      ],
      FIXED: [
        'CGATS.17 importer now treats CMY values within ±2.5% as neutral, keeping K-only ramps aligned with their LAB counterparts.'
      ],
      REMOVED: [],
      DOCS: []
    },
    aboutDialog: [
      { label: 'CGATS.17 Support', desc: 'Import CGATS.17 grayscale measurement sets natively for LAB linearization.' },
      { label: 'Argyll CTI3', desc: 'Load Argyll-style .ti3 files directly—handled with the same parser and parity checks as CGATS.17.' },
      { label: 'Auto Rolloff', desc: 'White/black auto limit knees are offline for now; curves export exactly as plotted.' }
    ]
  },
  'v2.5.3': {
    date: '2025-09-19',
    title: 'Glossary hardware refresh',
    sections: {
      ADDED: [
        'Glossary now covers Colorimeters, Spectrophotometers, and the Epson P900, with direct links to recommended devices.'
      ],
      CHANGED: [],
      FIXED: [
        'Channel percent/end inputs no longer revert while you type; values commit on change instead of every keystroke.'
      ],
      REMOVED: [],
      DOCS: [
        'ReadMe and Help updated with Epson trademark notice plus Nix Spectro L guidance for spectrophotometer workflows.'
      ]
    },
    aboutDialog: [
      { label: 'Glossary/documentation', desc: 'Added more glossary entries, other documentation edits.' }
    ]
  },
  'v2.5.2': {
    date: '2025-09-19',
    title: 'LAB revert guard + debug trims',
    sections: {
      ADDED: [
        'Lab Tech now understands extended zoom phrases like “zoom way in” or “zoom all the way out,” mapping them to the chart controls automatically.',
        'Automated smoke test (`tests/load_quad_smoke.spec.js`) verifies `.quad` loading succeeds without runtime errors.'
      ],
      CHANGED: [],
      FIXED: [
        'Edit Mode now seeds Smart curves from every LAB patch (up to 64) and restores the original measurement ink limit after Smart edits, so toggling Edit Mode or reverting no longer hides patches or shrinks endpoints.',
        'Revert to Measurement now clears LAB linearization data before restoring the .quad, eliminating shrunken endpoints when Edit Mode is re-enabled.'
      ],
      REMOVED: [],
      DOCS: [
        'Updated in-app ReadMe installation links and `docs/quadgen_user_guide.md` to point to the primary domain `https://quadgen.ink/`.',
        'Replaced “master” terminology with “reference” in documentation and in-app help to reflect preferred language.',
        'Added a glossary entry defining “reference curve” to keep Help → Glossary aligned with the new terminology.'
      ]
    },
    aboutDialog: [
      { label: 'LAB Revert Guard', desc: 'Global revert now restores the original measurement ink limit, so Edit Mode comes back with the full patch set intact.' }
    ]
  },
  'v2.5.1': {
    date: '2025-09-18',
    title: 'Zoom presets + curve stability',
    sections: {
      ADDED: [
        'Chart zoom controls (+/−) rescale the ink plot, persist per browser, and expose Lab Tech commands (`set_chart_zoom`, `nudge_chart_zoom`).',
        'Tests/chart_zoom.spec.js exercises the zoom helpers (percent↔Y mapping, persistence, button guards).',
        'Lab Tech understands simple “zoom in” / “zoom out” phrasing and routes it to the controls.'
      ],
      CHANGED: [
        'Zoom now steps through clean 10% increments, clamps to the highest active ink limit, and leaves one highlight step even when a channel peaks at 100% so you can still inspect the curve without losing awareness of the ceiling.',
        'Graph grids, axes, overlays, and tooltips all derive from the active zoom so the Y-axis always matches what you see.'
      ],
      FIXED: [
        'Undo/redo of Smart key-point edits keeps the rest of the curve stable; only the edited point moves when you step backward or forward.',
        '“+” now magnifies (lower max) and “−” zooms out, matching expectations.'
      ],
      REMOVED: [],
      DOCS: [
        'Help → ReadMe & Detailed Workflow, QUADGEN_README.md, and AGENTS.md document the zoom workflow and automation hooks.'
      ]
    },
    aboutDialog: [
      { label: 'Zoom Presets', desc: 'Use the +/− control (or Lab Tech commands) to step through 10% zoom levels; when a channel peaks at 100% quadGEN still lets you inspect one more step and flattens anything above the displayed max.' },
      { label: 'Stable Undo', desc: 'Smart key-point undo/redo keeps the rest of your curve anchored so only the edited point moves.' }
    ]
  },
  'v2.5.0': {
    date: '2025-09-17',
    title: 'Intent remap automation + button polish',
    sections: {
      ADDED: [
        'Apply Intent now bakes the selected preset into the loaded .quad even when no LAB/manual data is active—ideal for branching variants from a reference linear profile.',
        'Lab Tech assistant can call apply_intent_to_loaded_quad() to bake the current preset without manual clicks.'
      ],
      CHANGED: [],
      FIXED: [
        'Channel percent/end inputs no longer revert while you type; values commit on change instead of every keystroke.'
      ],
      REMOVED: [],
      DOCS: []
    },
    aboutDialog: [
      { label: 'Added', desc: 'Apply Intent to bake contrast intents into your loaded .quad—even without LAB data.' },
      { label: 'Lab Tech Automation', desc: 'Lab Tech can invoke apply_intent_to_loaded_quad() to bake the current preset on command.' }
    ]
  },
  'v2.4.0': {
    date: '2025-09-16',
    title: 'Centralized printer-space pipeline + smoothing defaults',
    sections: {
      ADDED: [
        'Printer-space sanity fixtures with FEATURE_EXPECTATIONS guide so you can spot curve regressions quickly.',
        'Node scripts cover DataSpace conversions, make256 helpers, and automated intent sweeps; history flow spec stubbed for headless undo/redo.',
        'Debug-only Intent Tuning panel (enable DEBUG_INTENT_TUNING) to audition smoothing and LAB overrides inside quadGEN.',
        '“Apply to Loaded Curve” button lets you bake the active intent into a loaded .quad without re-running LAB corrections.'
      ],
      CHANGED: [
        'Auto white/black limit rolloff controls are temporarily hidden and no longer apply knees while we retune the detector for consistency.',
        'Measurement rebuild keeps the legacy baseline widen ×1 pass (slider default 0%) and still honours LAB bandwidth overrides (K=2, σ_floor=0.036, σ_ceil=0.15, σ_alpha=2.0); dial the smoothing slider above 0% only when you need extra cleanup.',
        'DataSpace now owns every image→printer conversion; loaders tag missing sourceSpace metadata and make256 helpers were split out for clarity.',
        'Undo/redo shares a single timeline so intent swaps, channel edits, and history snapshots stay in sync.',
        'Debug tuning panel drops the experimental intent blend slider to focus on smoothing/LAB controls, and automated intent tolerance is now 8% to match the new defaults.',
        'Cached per-channel row lookups trim DOM thrash during LAB updates and history playback.',
        'Intent dropdown previews the selected curve on the chart before you bake it into a .quad.'
      ],
      FIXED: [
        'Undo now clears per-channel measurement switches alongside loaded data.',
        'Legacy printer-space datasets without explicit sourceSpace metadata no longer get flipped on reload.',
        'Undo/redo preserves the LAB / Manual L* smoothing hook so scripted smoothing continues to work.',
        'Contrast intent status banner reports the active preset instead of always showing Linear.',
        'Intent remap honours existing ink limits, reverting to Linear restores the original .quad curve, and undo/redo preserves that exact shape.'
      ],
      REMOVED: [],
      DOCS: [
        'Updated QUADGEN_DATA_TYPES.md, QUADGEN_DEVELOPMENT.md, QUADGEN_AI_INTEGRATION.md, and AGENTS.md with sourceSpace guidance and regression workflows.'
      ]
    },
    aboutDialog: [
      { label: 'Auto Rolloff Hidden', desc: 'White/black auto limit toggles are offline while we recalibrate the detector.' },
      { label: 'Printer-space Pipeline', desc: 'DataSpace now owns every conversion and the new fixtures/tests catch double-flip regressions early.' },
      { label: 'Smoothing Defaults', desc: 'LAB rebuilds now open at 0% smoothing (baseline widen ×1.0); raise the 0–300% slider only when your measurements need additional noise reduction.' },
      { label: 'Intent Remap', desc: 'Use Apply to Loaded Curve to bake the selected intent into a linearized .quad—no external LUT required. Intent previews now render as soon as you pick a preset.' }
    ]
  },
  'v2.3.0': {
    date: '2025-09-16',
    title: 'Auto endpoint rolloff (white/black) + UX',
    sections: {
      ADDED: [
        'Auto endpoint rolloff now has independent white/black limit toggles so you can knee only the side that needs protection.',
        'Glossary: added Auto white limit, Auto black limit, and Endpoint rolloff entries.',
        'Chart markers: dashed red/blue lines indicate detected knee start/end while the respective Auto limit is on.',
        'Lab Tech assistant: new set_auto_white_limit / set_auto_black_limit commands to toggle Auto endpoint rolloff from chat.'
      ],
      CHANGED: [
        'Threshold: proximity epsilon increased to 3% of End for clearer shoulders on long plateaus.',
        'Auto endpoint rolloff now exposes independent white/black limit checkboxes (defaults: white OFF, black ON) with persisted preferences and per-side baking guards.',
        '.quad generation and channel controls now use the full 0–65,535 16-bit scale instead of 0–64,000; UI ranges and validation updated accordingly so ink limits align with QuadToneRIP conventions.',
        'Chart background: Enhanced visual structure with subtle accent lines - darker 50% crossover grid lines and boundary lines from 100,0→100,100 and 0,100→100,100 to improve coordinate reference.'
      ]
    },
    aboutDialog: [
      { label: 'Auto Rolloff Controls', desc: 'Independent white/black knees with 3% proximity threshold keep endpoints smooth without flattening the curve.' },
      { label: 'Lab Tech Integration', desc: 'New chat commands toggle Auto white/black limits directly from the assistant.' },
      { label: 'Ink Limit Alignment', desc: 'Full 0–65,535 scaling and dashed knee markers keep the UI aligned with QuadToneRIP expectations.' }
    ]
  },
  'v2.2.3': {
    date: '2025-09-15',
    title: 'Intent system fixes + Documentation improvements',
    sections: {
      ADDED: [
        'Help glossary entries for "Image space" and "Printer space": Added comprehensive definitions explaining the coordinate system differences that are central to quadGEN\'s data transformation pipeline. Image space (0=black pixel, 100=white pixel) vs printer space (0=white/no ink, 100=black/maximum ink) with explicit (0,0) and (100,100) coordinate meanings for both systems.',
        'PoPS (Prints on Paper Studio) glossary entry: Added definition with link to their website and note about contrast intent presets included in quadGEN.',
        'MIT License: Added complete license text to Help ReadMe section with proper attribution and scope clarification.',
        'Prints on Paper Studio attribution: Added formal attribution in Help ReadMe Credits section for contrast intent definitions used with permission under GNU Public License.'
      ],
      CHANGED: [
        'Contrast intent system architecture: Centralized all preset definitions (Linear, Soft, Hard, Filmic) into single source object. Removed sliders from Preset tab in favor of descriptive text. Preset dropdowns now populate dynamically from central definitions, making preset management more maintainable.'
      ],
      FIXED: [
        'Intent system image-to-printer space conversion: Fixed critical issue where custom pasted intent data wasn\'t being transformed consistently with preset intents. All intent types now use the same image-to-printer space transformation pipeline (horizontal flip + vertical inversion) as ACV/LUT files, ensuring consistent behavior across preset and custom intents.',
        'Custom intent data parsing for 0-255 range: Fixed parsing failure when pasting intent data with 0-255 range values (common in image editing workflows). Parser now auto-detects range (0-100 vs 0-255) and normalizes appropriately, preventing data truncation and visualization artifacts.',
        'LAB linearization with custom intents: Resolved issue where LAB linearization would revert to linear when custom intent data was applied, caused by NaN values in the correction algorithm due to improper intent data transformation.',
        'Auto-detection for mixed-range data: Added consistent range detection logic to parseIntentPaste(), parseLabData(), parseManualLstarData(), and buildManualLinearizationFromOriginal() functions. Input values auto-detect 0-100 vs 0-255 ranges while maintaining CIE LAB standard (L* values always 0-100).'
      ]
    },
    aboutDialog: [
      { label: 'Intent System Overhaul', desc: 'Fixed critical image-to-printer space conversion issues, 0-255 range parsing, and LAB linearization compatibility with custom intents.' },
      { label: 'Enhanced Documentation', desc: 'Added comprehensive glossary entries for coordinate systems, PoPS attribution, and complete MIT license in Help section.' },
      { label: 'Data Range Auto-Detection', desc: 'Improved parsing across multiple functions to handle both 0-100 and 0-255 input ranges automatically.' },
      { label: 'Architecture Improvements', desc: 'Centralized intent preset definitions and improved preset management workflow.' }
    ]
  },
  'v2.2.2': {
    date: '2025-09-15',
    title: 'UI refinements + Intent behavior improvements',
    sections: {
      CHANGED: [
        'Edit Mode panel layout: Consolidated Calculate points controls onto single row with centered field labels and aligned Recompute button. Improved Point section spacing and reduced graph container margins for tighter UI layout.',
        'Edit Mode help modal: Clarified data conversion to Smart curves, added Calculate points section explaining Max error %/Max points/Recompute functionality, and improved terminology throughout.',
        'Global Correction & Intent help modal: Added correction process overview, warning section explaining when Intent takes effect, and link to Detailed Workflow. Modal title changed from "Correction vs. Intent" to "Global Correction & Intent". Reorganized content with card-based layout for improved readability and visual hierarchy.',
        'Intent dropdown behavior: Now automatically disables when no linearization data is loaded (visual feedback with grayed appearance). Eliminates confusion about why Intent appears inactive with .quad files only.'
      ],
      FIXED: [
        'Edit Mode revert button: Fixed issue where the revert button would appear to work but continue showing "Smart Curve" status when used in Edit Mode. The button now properly clears Smart curve data and displays the original loaded .quad status without automatic restoration interference.'
      ]
    },
    aboutDialog: [
      { label: 'UI Layout Refinements', desc: 'Improved Edit Mode panel layout, Point section spacing, and graph container margins for better space utilization.' },
      { label: 'Enhanced Help Modals', desc: 'Clarified Edit Mode help with Smart curve explanation and reorganized Global Correction help with card-based layout.' },
      { label: 'Intent Dropdown Feedback', desc: 'Intent dropdown now disables and grays out when no linearization data is loaded, eliminating user confusion.' },
      { label: 'Edit Mode Revert Fix', desc: 'Fixed revert button issue that continued showing "Smart Curve" status after reverting in Edit Mode.' }
    ]
  },
  'v2.2.1': {
    date: '2025-09-14',
    title: 'ACV/LUT orientation parity + Undo pairing fixes',
    sections: {
      ADDED: [
        'Custom Intent: new Import Target (ACV/LUT) tab — load .acv/.cube as a target intent (not a correction), with endpoint anchoring, monotonic enforcement, and optional blend with current target.'
      ],
      FIXED: [
        'ACV/LUT orientation centralized in parsers (flip + invert once); removed duplicate reverse+invert in loaders — Photoshop “lighten” now shows less ink (down hump).',
        'Undo pairing for load actions now uses the most recent matching “Before:” state — undoing multiple global loads steps back to the immediately previous correction.'
      ],
      CHANGED: []
    },
    aboutDialog: [
      { label: 'Import Target (ACV/LUT)', desc: 'New Custom Intent tab to load .acv/.cube as a target intent; includes anchor/monotonic options and blend with current.' },
      { label: 'Orientation Parity', desc: 'ACV and LUT imports apply flip+invert once in the parser; loaders no longer reapply.' },
      { label: 'Undo Pairing', desc: 'Undo of consecutive loads returns to the previous correction, not an empty state.' }
    ]
  },
  'v2.2.0': {
    date: '2025-09-13',
    title: 'Local-σ LAB reconstruction, Manual L* parity, console clarity',
    sections: {
      FIXED: [
        'Manual L* and LAB status lines clarified: Δ vs linear now labels positions as % input; removed duplicate method note',
        'Preview update ReferenceError fixed in LAB smoothing provider (removed stale radius reference)'
      ],
      CHANGED: [
        'LAB/Manual L* mapping now uses CIE luminance → density (−log10(Y)) with Dmax normalization (replaces min/max L* normalization); improves shadow convergence; existing .quad files unaffected',
        'LAB reconstruction now uses Gaussian-weighted regression with a local adaptive bandwidth based on median neighbor spacing (robust to uneven spacing and dense datasets)',
        'Manual L* now uses the same CIE density + local-σ Gaussian reconstruction as LAB (full parity)'
      ],
      ADDED: []
    },
    aboutDialog: [
      { label: 'CIE Density Mapping', desc: 'LAB/Manual L* now use CIE luminance → density (−log10(Y)) for corrections; better shadow handling, stable highlights.' },
      { label: 'Local-σ Reconstruction', desc: 'Gaussian weights now adapt to local patch spacing for smoother, robust LAB curves.' },
      { label: 'Manual L* Parity', desc: 'Manual L* uses the same reconstruction as LAB for consistent results.' },
      { label: 'Console Clarity', desc: 'Δ vs linear shows “% input”; method note appears once on load/apply.' }
    ]
  },
  'v2.1.0': {
    date: '2025-09-13',
    title: 'Edit Mode reliability, Revert fixes, channel-colored labels',
    sections: {
      FIXED: [
        'Double-scaling eliminated when toggling Edit Mode OFF→ON on Smart-sourced channels',
        'Ordinal labels no longer collapse to the X-axis when switching to a newly enabled channel',
        'Revert to measurement clears lingering Smart source tags (no linear ramp fallback)',
        'Revert preserves the selected channel in Edit Mode and redraws overlays/labels correctly'
      ],
      ADDED: [
        '.quad Preview: lightweight syntax highlighting and non-copying line numbers',
        '.quad Preview: per-line channel gutter tint with auto-contrast line numbers',
        'Revert UI: added global and per-channel Revert buttons with integrated Undo/Redo',
        'Help: new Detailed Workflow tab plus Version History moved into Help window',
        'Lab Tech console (light mode): One Light–inspired text theme with terminal-style lines',
        'Dark mode toggle: header button (🌙/☀️) to switch themes; sessions start in light mode and quadGEN remembers your choice (still follows system changes when you reset to system preference)'
      ],
      CHANGED: [
        'Ordinal label chips now match the exact channel ink color with automatic black/white text for contrast',
        'Edit channel selection instantly redraws overlays to reflect the selected channel',
        'Dark mode polish: improved input/scrollbar contrast, help tab selection contrast, and preview readability'
      ]
    },
    aboutDialog: [
      { label: 'Edit Reliability', desc: 'No more double-apply on Smart curves when toggling Edit Mode.' },
      { label: 'Revert UX', desc: 'Revert keeps your selected channel and restores measurement plotting.' },
      { label: 'Channel-Colored Labels', desc: 'Ordinal labels use the exact plot color for the selected channel.' },
      { label: '.quad Preview', desc: 'Syntax highlighting, line numbers, and channel-colored gutter.' },
      { label: 'Lab Tech Theme', desc: 'Polished console theme (light mode) for readability.' },
      { label: 'Dark Mode Toggle', desc: 'Added header toggle (🌙/☀️); remembers your choice and follows system preference.' }
    ]
  },
  'v2.0.5': {
    date: '2025-09-13',
    title: 'Edit toggle double-scaling fix + stability',
    sections: {
      FIXED: [
        'Edit toggle OFF→ON no longer double-applies global on Smart-sourced channels',
        'Entering Edit Mode after load no longer reverts plotted curve to a linear ramp while key points stay at prior shape',
        'Undo/Redo restore bakedGlobal meta with interpolation to keep plots/overlays aligned',
        'Revert preserves selected channel in Edit Mode and clears Smart source tags so plots/labels reflect the measurement again'
      ]
    },
    aboutDialog: [
      { label: 'Edit Toggle', desc: 'No more double application when toggling Edit Mode; Smart-sourced channels are treated as baked.' },
      { label: 'Plot Alignment', desc: 'Plot stays aligned to key points when entering Edit Mode after loading data.' },
      { label: 'Revert UX', desc: 'Revert keeps your selected channel and restores measurement plotting (no MK fallback labels).' }
    ]
  },
  'v2.0.4': {
    date: '2025-09-11',
    title: 'Edit Mode × Linearization Fixes + Dark Mode Polish',
    sections: {
      FIXED: [
        'Global linearization applies even when Smart points exist (Edit Mode ON)',
        'Recompute samples the current plotted curve (respects global/per-channel corrections and End)',
        'Double-apply guard: recomputed Smart curves “bake” global correction once (no extra global on top)'
      ],
      CHANGED: [
        'Near-linear detection tightened (0.5%→0.2%, 5→11 samples) to avoid collapsing lightly corrected curves',
        'Dark mode: input fields (percent/end, filename, L*, edits) use darker backgrounds and clearer focus',
        'Dark mode: toggle sliders use darker tracks and high-contrast knobs; key-point ordinal labels use theme text color'
      ]
    },
    aboutDialog: [
      { label: 'Global + Smart', desc: 'Global corrections now work with Edit Mode ON; recompute bakes global once to avoid double application.' },
      { label: 'Recompute Source', desc: 'Recompute uses the currently plotted curve so points match what you see.' },
      { label: 'Dark Mode', desc: 'Improved readability for inputs, toggles, and labels.' }
    ]
  },
  'v2.0.3': {
    date: '2025-09-10',
    title: 'Detailed Workflow Guide in Help',
    aboutDialog: [
      { label: 'Detailed Workflow', desc: 'Added a new Help tab with a step-by-step calibration guide (LAB and EDN workflows), including ink-limit verification and target printing.' },
      { label: 'ReadMe/Help Polish', desc: 'Improved Installation links, Glossary entries, and formatting; Help button updated with icon.' }
    ]
  },
  'v2.0.2': {
    date: '2025-09-10',
    title: 'Tabbed Help + About Removed',
    aboutDialog: [
      { label: 'Help Tabs', desc: 'Help window now has ReadMe, Glossary, and Version History tabs.' },
      { label: 'Version History', desc: 'Moved from the separate About dialog into Help → Version History.' },
      { label: 'About Removed', desc: 'Removed the About button and popup; all info is available in Help.' }
    ]
  },
  'v2.0.1': {
    date: '2025-09-09',
    title: 'Embedded Help Window',
    aboutDialog: [
      { label: 'Help Content', desc: 'Help window now displays embedded documentation (Overview, Quick Start, Features, Troubleshooting, External References). No separate inline help to maintain.' },
      { label: 'Header', desc: 'Help header matches the main app (logo + version).' },
      { label: 'Formatting', desc: 'Help content is styled for readability; headings, lists, links, and code are preserved.' }
    ]
  },
  'v2.0': {
    date: '2025-09-09',
    title: 'Edit Mode, Smart Curves, Robust History',
    sections: {
      ADDED: [
        'Edit Mode: gates all key‑point edits and overlay visibility; APIs respect mode state',
        'Undo/Redo: full history for insert/adjust/delete/recompute and Edit Mode toggles',
        'Smart Curve: renamed from “AI curve”; writes source tag “smart”, reads legacy “ai”; legacy AI function names remain as aliases',
        'Absolute coordinates: XY input and Up/Down nudges use absolute Y (post‑End); Left/Right adjust X (pre‑scale)',
        'Redo parity: redo restores Smart key points + interpolation and recomputes curves to match overlays',
        'Ink‑limit guard: blocks edits that would exceed End when End cannot be raised, with a clear status message'
      ]
    },
    aboutDialog: [
      { label: 'Edit Mode', desc: 'All key‑point edits require Edit Mode; overlays show only when ON' },
      { label: 'History', desc: 'Undo/Redo covers edits and Edit Mode toggles' },
      { label: 'Smart Curves', desc: '“AI curve” → “Smart Curve”; reads ai/smart, writes smart; APIs keep AI aliases' },
      { label: 'Absolute Y', desc: 'XY input and Up/Down use absolute Y; Left/Right nudges X' },
      { label: 'Redo Parity', desc: 'Redo restores key points + interpolation, then recomputes curves' },
      { label: 'Ink Guard', desc: 'Blocks edits that exceed End when End is effectively locked' }
    ]
  },
  'v1.9.0': {
    date: '2025-09-06',
    title: 'Gaussian LAB, Overlay Alignment, Preserved Smart Shape',
    sections: {
      CHANGED: [
        'LAB processing now uses Gaussian Weighted Correction (density‑independent); smoothing slider widens Gaussian influence radius',
        'LAB → Smart conversion preserves plotted shape using adaptive key‑point fit (defaults: 0.15% max error, 21 max points)',
        'Key‑point overlay and adapter overlays now align exactly with End‑scaled curves (absolute plotting)'
      ],
      FIXED: [
        'Removed localized “bubble” artifacts when applying LAB to dense .quad curves',
        'Pre‑conversion overlay markers now use interpolated Y (no nearest‑index drift)'
      ]
    },
    aboutDialog: [
      { label: 'Gaussian LAB', desc: 'Density‑independent LAB correction; smoother results on dense .quad curves' },
      { label: 'Preserved Shape', desc: 'LAB → AI conversion fits points to the plotted curve' },
      { label: 'Overlay Accuracy', desc: 'Markers and labels align with End‑scaled curves' },
      { label: 'Simplifier Defaults', desc: 'Tighter default fit (0.15% / 21 points)' }
    ]
  },
  'v1.8.6': {
    date: '2025-09-05',
    title: 'LAB Wedgie Parity & Manual L* Simplification',
    sections: {
      ADDED: [
        'LAB .txt import now uses wedgie-style inversion to a linear target (parity with Manual L*)',
        'Documentation updated to reflect wedgie inversion for measurement data'
      ],
      CHANGED: [
        'Manual L* modal simplified: removed Target X%/L* and link; Measured-only table',
        'Unified processing: Target X% = Measured X%; Target L* = 100→0'
      ],
      FIXED: [
        'Original measured points overlay and format labels consistent across LAB and Manual L*',
        'Measurement intent marker applies to LAB formats regardless of suffix',
        'ACV overlay: “Show key points” displays original ACV anchor points (global and per‑channel); no 32‑point fallback. ACV/LUT/LAB overlays take precedence over Smart key points.',
        'ACV → Smart editing: When first editing key points with a global ACV loaded, editable Smart points are seeded from the ACV anchors (not a simplified set) to avoid unexpected point shifts.',
        'Overlay preference: When Smart key points exist for a channel, the overlay shows those Smart points; ACV/LUT/LAB overlays appear only when no Smart points are present.',
        'No double processing: Global linearization is not applied to channels that have Smart Curves, preventing unintended changes when editing Smart points.',
        'Exact Smart plotting: “Show key points” draws Smart points directly from stored values (pre‑scale) for precise alignment.'
      ],
      REMOVED: [
        'Gaussian LAB documentation references',
        'Manual L* Target L* inputs and link toggle'
      ]
    },
    aboutDialog: [
      { label: 'Wedgie Parity', desc: 'LAB .txt and Manual L* use the same inversion to a linear target' },
      { label: 'Simplified Manual L*', desc: 'Measured-only entry; target is implicit (linear 100→0)' },
      { label: 'Docs Updated', desc: 'Removed Gaussian references; clarified wedgie mapping' }
    ]
  },
  'v1.8.5': {
    date: '2025-09-04',
    title: 'Smart Key‑Point Deletion',
    sections: {
      ADDED: [
        'Smart key‑point deletion: delete by index or nearest to input % (endpoints blocked by default)'
      ]
    },
    aboutDialog: [
      { label: 'Point Deletion', desc: 'Delete key points by index or nearest input % (safe by default: endpoints blocked)' }
    ]
  },
  'v1.8.4': {
    date: '2025-09-04',
    title: 'Smart Key‑Point Labels and UI Polish',
    sections: {
      ADDED: [
        'Numbered labels above Smart key points with ink‑colored backgrounds and auto black/white text for readability',
        'Lab Tech sample: added “apply a midtone lift” example',
        'Smart key‑point deletion: delete by index or nearest to input % (endpoints blocked by default)'
      ],
      CHANGED: [
        'Graph axis titles now use %: “Input Level %” (X), “Output Ink Level %” (Y)',
        'Key‑point label positioning refined: shifts slightly right near 0% and left near 100% to reduce overlap',
        'Lab Tech sample updated to “generate a curve with points 0,0 25,20 75,85 100,100”'
      ],
      DOCS: [
        'Updated CLAUDE.md and AGENTS.md to reflect numeric key‑point workflow and insert/adjust commands'
      ]
    },
    aboutDialog: [
      { label: 'Key‑Point Labels', desc: 'Smart key points now show numbered labels with ink‑colored backgrounds and readable text' },
      { label: 'Axis Titles', desc: 'Graph uses “Input Level %” (X) and “Output Ink Level %” (Y)' },
      { label: 'Lab Tech Samples', desc: 'Focused natural language controls on curve generation' }
    ]
  },
  'v1.8.3': {
    date: '2025-09-03',
    title: 'Expanded Printer Support, OR/GR Inks, Ordered by Release',
    sections: {
      ADDED: [
        'New printers: P400 (K,C,M,Y,LC,LM), x800-x890 (K,C,M,Y,LC,LM,LK,LLK), x900 (K,C,M,Y,LC,LM,LK,LLK,OR,GR), P4-6-8000 (K,C,M,Y,LC,LM,LK,LLK), P5-7-9000 (K,C,M,Y,LC,LM,LK,LLK,OR,GR)',
        'Ink colors: OR (#FF7F00, Orange) and GR (#00A651, Green) supported in charts and swatches',
        'Smart key‑point overlays: squares + ordinal labels for Smart Curves (<21 points)',
        'Smart key‑point insert commands: insert point at X or between ordinals',
        'Undo/redo now restores Smart key points and interpolation meta along with curves'
      ],
      CHANGED: [
        'Printer dropdown, Lab Tech enums, and validation lists reordered newest→oldest based on Epson release eras',
        'Supported printers list in .quad import error updated to include new models',
        'Smart workflow: natural‑language preset curves deprecated; tool now computes numeric key points and applies them directly',
        'Graph axis titles: display shows “Input Level %” (X) and “Output Ink Level %” (Y)'
      ],
      FIXED: [
        'AI-generated curves now respect ink limit percentage; plots update on relative adjustments (e.g., “reduce by 20%”).'
      ],
      REMOVED: [
        'Legacy 860-1160-VM model removed from UI and internal registry'
      ]
    },
    aboutDialog: [
      { label: 'More Printers', desc: 'Added P400, x800-x890, x900, P4-6-8000, P5-7-9000' },
      { label: 'OR/GR Inks', desc: 'Added support for Orange and Green ink channels' },
      { label: 'Smart Curve Scaling', desc: 'Smart Curves now scale with ink limit changes (e.g., reduce by 20%).' },
      { label: 'Defaults', desc: 'Channels now default to 100%' }
    ]
  },
  'v1.8.2': {
    date: '2025-09-03',
    title: 'Unified Workflow Summary & Positive-only Cleanup',
    sections: {
      CHANGED: [
        'About: Consolidated Recommended + Quick Workflow into a single beginner-friendly Workflow Summary',
        'About: Removed the “(Positive‑Only)” label and the PCHIP requirement bullet to simplify guidance'
      ],
      DOCS: [
        'Clarified Positive-only operation in UI text and helper messages; EDN LUT/.acv use Positive mapping (reverse + invert) by default',
        'Removed user-facing references to toggling intent or mismatch warnings; older release notes retained for history'
      ]
    },
    aboutDialog: [
      { label: 'Workflow Summary', desc: 'Step-by-step beginner overview replaces separate Recommended/Quick sections' },
      { label: 'Simplified Wording', desc: 'Cleaned up language and removed extra qualifiers for clarity' },
      { label: 'Positive-only Operation', desc: 'Tool operates in printer-space with Positive mapping; invert images in your editor for digital negatives' }
    ]
  },
  'v1.8.1': {
    date: '2025-09-03',
    title: 'MIT License + Chart Orientation Aids',
    sections: {
      ADDED: [
        'MIT License for quadgen.html only: header comment added; About dialog blurb notes scope and holder',
        'Chart orientation aids: White→black gradient bars added under X-axis (left→right) and beside Y-axis (bottom→top)'
      ],
      CHANGED: [
        'Axis titles: X now “Input Level Percent”, Y now “Output Ink Level Percent”',
        'Axis label contrast: Force solid black text and adjust spacing to avoid overlap with gradients',
        'EDN mapping fixed to Positive semantics (reverse + invert) with no intent toggle'
      ],
      REMOVED: [
        'Negative Print Intent UI and intent mismatch warning banner; tool now operates in Positive intent only'
      ]
    },
    aboutDialog: [
      { label: 'MIT License (HTML only)', desc: 'Added MIT header in quadgen.html and brief notice in About; scope limited to this HTML file' },
      { label: 'Axis Gradients', desc: 'Added white→black bars under X and along Y for clear white/black orientation' },
      { label: 'Readable Labels', desc: 'Labels forced to black with spacing tweaks for clarity' },
      { label: 'Axis Titles', desc: 'Renamed to “Input Level Percent” (X) and “Output Ink Level Percent” (Y)' },
      { label: 'Positive-only Intent', desc: 'Removed Negative intent; EDN mapping uses Positive semantics by default' }
    ]
  },
  'v1.8': {
    date: '2025-09-02',
    title: 'Print Intent Mapping, ACV/LUT Parity, LAB Traceability',
    sections: {
      ADDED: [
        'Print Intent selector (Positive/Negative) applied to EDN-style corrections; live recompute on toggle',
        'LAB measurement intent traceability: UI shows “measured: Positive/Negative” and .quad comments include it',
        'LAB intent mismatch warning banner when current intent differs from recorded LAB measurement intent'
      ],
      FIXED: [
        'ACV/LUT parity: ACV path now uses same orientation as LUT (horizontal flip + vertical inversion for positive-domain EDN)',
        'Immediate graph update when toggling Print Intent with EDN corrections loaded',
        'LAB endpoints anchored to 0 and 1 to preserve full dynamic range',
        'Natural-language curve parser: Tonal regions flipped to match 0% = white, 100% = black ("shadows" now 75–100%)'
      ],
      REMOVED: [
        'Built-in process presets (cyanotype, palladium, etc.) and process triggers from AI routing',
        'Bookmarks/auto-citation experiment; the assistant no longer auto-injects sources'
      ]
    },
    aboutDialog: [
      { label: 'Print Intent Mapping', desc: 'EDN (.cube/.acv) mapped by intent (Positive: flip+invert; Negative: flip only) with live recompute' },
      { label: 'ACV/LUT Parity', desc: 'ACV orientation normalized to match LUT; midtones now align closely' },
      { label: 'LAB Traceability', desc: 'Recorded “measured: Positive/Negative” and added mismatch warning banner' },
      { label: 'LAB Endpoints Anchored', desc: 'Measurement curves now start at 0% and end at 100% to preserve range' },
      { label: 'Tonal Region Mapping', desc: 'Parser regions flipped; 0% is white and 100% is black. "Lift shadows" now affects 75–100% correctly.' },
      { label: 'Simplified AI Scope', desc: 'Removed process presets; assistant provides guidance to load EDN/LAB instead' }
    ]
  },
  'v1.7': {
    date: '2025-09-02',
    title: 'Wedgie Inversion & LAB Data Artifacts Fix',
    sections: {
      FIXED: [
        'LAB data curve artifacts: Replaced complex coordinate transformation with wedgie-style inversion to a linear target',
        'Dense-on-dense data processing: Eliminated curve spikes when applying LAB corrections to loaded .quad files and AI-generated curves',
        'Undo system gaps: Added proper state capture for all LAB data loading methods (sample data, file upload, pasted data)',
        'Algorithm mismatch: Sparse measurement data (21 points) now properly applied to dense curve data (256 points)'
      ],
      ENHANCED: [
        'LAB processing algorithm: Wedgie-style inversion to linear target; optional smoothing available separately',
        'Processing reliability: Eliminated need for ad-hoc smoothing by fixing the mapping at the source',
        'Mathematical accuracy: Replaced experimental coordinate transformation with direct inversion to target'
      ],
      REMOVED: [
        'RBF experimental method: Removed Radial Basis Functions option after confirming no advantage over the simplified inversion',
        'UI switching controls: Cleaned up method selection dropdown and event listeners for simplified interface'
      ]
    },
    aboutDialog: [
      { label: 'LAB Data Artifact Fix', desc: 'Eliminated curve spikes when applying measurement data to loaded .quad files using wedgie-style inversion' },
      { label: 'Unified Inversion', desc: 'Manual L* and LAB .txt now use the same inversion to a linear target' },
      { label: 'Dense Data Processing', desc: 'Proper handling of sparse corrections (21 points) applied to dense curves (256 points)' },
      { label: 'Undo System Completion', desc: 'Added state capture for all LAB data loading methods ensuring proper undo functionality' },
      { label: 'Algorithm Simplification', desc: 'Removed RBF experimental option after simplification to wedgie-style inversion' }
    ]
  },
  'v1.6': {
    date: '2025-08-31',
    title: 'Lab Tech Assistant & Processing Visibility',
    sections: {
      ADDED: [
        'Lab Tech AI assistant with 25 specialized functions for natural language control',
        'Processing detail panels showing Base Curves → Per-Channel → Global pipeline per channel',
        'Professional communication style with markdown formatting support',
        'Quick reference documentation with function locations'
      ],
      ENHANCED: [
        'Smart Curve generation with natural language descriptions ("palladium curve", "S-curve")',
        'Undo system integration for AI-generated curves',
        'Visual state restoration for disabled channels'
      ],
      FIXED: [
        'Disabled channel transparency when Lab Tech adds curves',
        'Processing panel updates now immediate (no manual refresh needed)',
        'Channel iteration bug causing incorrect references',
        'Smart Curve undo functionality integration'
      ]
    },
    aboutDialog: [
      { label: 'Lab Tech Assistant', desc: 'AI assistant with 25 specialized functions for natural language control of QuadGEN' },
      { label: 'Processing Visibility', desc: 'Expandable panels show Base Curves → Per-Channel → Global pipeline for each channel' },
      { label: 'Professional Communication', desc: 'Concise responses with markdown formatting and structured information' },
      { label: 'AI Curve Integration', desc: 'Natural language curve generation with full undo system integration' },
      { label: 'Visual Improvements', desc: 'Enhanced state restoration and immediate processing panel updates' }
    ]
  },
  'v1.5': {
    date: '2025-08-29',
    title: 'Adobe Photoshop .acv Curve File Support',
    sections: {
      ADDED: [
        'Adobe Photoshop .acv file format support: Complete binary format parser for curve presets',
        'Cubic spline interpolation: Smooth curve generation matching Photoshop\'s behavior between control points',
        'ACV format detection: Automatic binary vs text file handling in parseLinearizationFile()',
        'RGB composite curve extraction: Uses first curve from multi-curve .acv files for linearization',
        'Binary data parsing: DataView-based parser supporting Adobe\'s int16 big-endian format specification',
        'File input support: .acv files accepted in both global and per-channel linearization inputs',
        'UI integration: Updated tooltips and file format descriptions to include .acv curve file support'
      ],
      IMPROVED: [
        'File format documentation: Comprehensive .acv technical specifications in internal documentation',
        'Linearization workflow: Seamless integration with existing .cube and .txt file processing pipeline'
      ]
    },
    aboutDialog: [
      { label: 'ACV File Format', desc: 'Complete binary format parser for Adobe Photoshop curve presets' },
      { label: 'Cubic Spline Interpolation', desc: 'Smooth curve generation matching Photoshop\'s behavior between control points' },
      { label: 'RGB Composite Curves', desc: 'Automatic extraction of first curve from multi-curve .acv files' },
      { label: 'Binary Data Handling', desc: 'DataView-based parser supporting Adobe\'s int16 big-endian format specification' },
      { label: 'Seamless Integration', desc: '.acv files work in both global and per-channel linearization workflows' },
      { label: 'UI Updates', desc: 'Updated tooltips and file format descriptions for .acv curve file support' }
    ]
  },
  'v1.4.1': {
    date: '2025-08-29',
    title: 'Smoothing Algorithm Refinements & .quad File Improvements',
    sections: {
      ADDED: [
        'Smoothing Splines algorithm: Mathematical curve smoothing with automatic lambda parameter selection',
        'Visual curve comparison: Original curve overlay (gray dashed line) shows smoothing effects on all channels',
        'Simplified curve algorithms: Focused on Uniform Sampling and Smoothing Splines',
        'Accurate .quad file maximum detection: Uses actual curve maximum instead of endpoint value'
      ],
      REFINED: [
        'Streamlined algorithm selection: Focused on reliable smoothing methods',
        'Simplified interpolation options: Hidden Cubic Spline and Catmull-Rom from UI to reduce complexity',
        'Default algorithm changed: Uniform Sampling now default with Smoothing Splines as advanced option',
        'UI cleanup: Removed monotonicity preservation option (PCHIP handles this appropriately)'
      ],
      IMPROVED: [
        'Curve visualization: Original vs smoothed comparison works with multiple channels simultaneously',
        'Algorithm focus: Concentrated on reliable, predictable smoothing methods for production use',
        '.quad file scaling: Proper scaling based on actual maximum value for non-monotonic curves'
      ]
    },
    aboutDialog: [
      { label: 'Smoothing Splines', desc: 'Added mathematical smoothing algorithm with automatic parameter selection' },
      { label: 'Visual Curve Comparison', desc: 'Original curve overlay shows before/after smoothing effects on all channels' },
      { label: 'Accurate .quad File Handling', desc: 'Proper detection and scaling of ink limits based on actual curve maximum' },
      { label: 'Non-Monotonic Curve Support', desc: 'Correctly handles curves where peak ink density occurs before 100% input' },
      { label: 'Streamlined Algorithm Selection', desc: 'Focused on Uniform Sampling and Smoothing Splines for reliable results' },
      { label: 'Improved Interpolation Defaults', desc: 'PCHIP monotonic interpolation as primary method with Linear fallback' }
    ]
  }
};

// Intent preset helpers delegate to the modular intent-system
function resolveIntentPresetMap() {
  if (typeof window !== 'undefined') {
    const legacy = window.CONTRAST_INTENT_PRESETS;
    if (legacy && typeof legacy === 'object') return legacy;
    if (typeof window.getAllPresets === 'function' && window.getAllPresets !== getAllPresets) {
      try {
        const arr = window.getAllPresets();
        if (Array.isArray(arr)) {
          return arr.reduce((map, preset) => {
            if (preset && preset.id) map[preset.id] = preset;
            return map;
          }, {});
        }
      } catch (err) {}
    }
  }
  return {};
}

function getPreset(presetId) {
  if (typeof window !== 'undefined' && typeof window.getPreset === 'function' && window.getPreset !== getPreset) {
    try { return window.getPreset(presetId); } catch (err) {}
  }
  const map = resolveIntentPresetMap();
  return map[presetId] || null;
}

function getAllPresets() {
  if (typeof window !== 'undefined' && typeof window.getAllPresets === 'function' && window.getAllPresets !== getAllPresets) {
    try { return window.getAllPresets(); } catch (err) {}
  }
  const map = resolveIntentPresetMap();
  return Object.values(map)
    .filter(Boolean)
    .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
}

function getPresetDefaults(presetId, param) {
  const preset = getPreset(presetId);
  if (!preset || !preset.params) return null;
  const value = preset.params[param];
  return value === undefined || value === null ? null : value;
}

function generatePresetDropdownHTML() {
  const presets = getAllPresets();
  if (!Array.isArray(presets) || presets.length === 0) return '';
  return presets.map((preset) => {
    return '<option value="' + preset.id + '">' + preset.label + '</option>';
  }).join('\n');
}

export function generateAboutDialogVersionHistory(versionHistory, releaseChannel) {
  let content = '';
  for (const [version, data] of Object.entries(versionHistory)) {
    if (version === 'Unreleased') continue;
    const displayVersion = releaseChannel ? `${releaseChannel} ${version}` : version;
    content += `
      <div class="mb-3">
        <p class="font-bold">${displayVersion}</p>
        <ul class="list-none ml-2 mt-1 text-sm leading-tight">`;
    
    for (const item of data.aboutDialog) {
      content += `
          <li>- ${item.desc}</li>`;
    }
    
    content += `
        </ul>
      </div>`;
  }
  return content;
}

export function getHelpReadmeHTML(){
  return `
    <section class="prose prose-gray max-w-none p-6 bg-white rounded-2xl shadow">
      <h2 id="videos">Video tutorials</h2>
      <ul>
        <li><a href="https://youtu.be/BSKp7Q78qkQ" target="_blank" rel="noopener"><strong>Getting started</strong></a> (3:25): make a starting curve, print quadGEN's scan chart, scan the print and get a corrected curve, with no measuring device.</li>
        <li><a href="https://youtu.be/R9Bigm9wsRs" target="_blank" rel="noopener"><strong>Going further</strong></a> (6:13): readings from an instrument, several prints, scanner flare, shaping the correction, contrast intents, Edit Mode, and round-by-round refinement.</li>
      </ul>
      <p>There is no narration: the steps are in the subtitles (CC), which YouTube can translate (Settings → Subtitles → Auto-translate).</p>

      <hr />

      <div style="display: flex; justify-content: center;">
        <div style="font-size: 10px; font-family: ui-monospace, SFMono-Regular, 'SF Mono', Consolas, 'Liberation Mono', Menlo, monospace; white-space: normal; line-height: 1.2; text-align: left; width: 100%;">MIT License

Copyright (c) 2025 David Marsh

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

Scope: This license applies to this HTML file (quadgen.html) only.</div>
      </div>

      <hr />

      <h2 id="overview">Overview</h2>
      <p>
        <strong>quadGEN</strong> is a free, browser-based tool for generating and refining <code>.quad</code> files used with QuadToneRIP.  
        It supports LAB/LUT/ACV inputs, readings from a flatbed scan of its own chart, and an Edit Mode for precise, point-based curve edits.  
        Core editing and export features work fully offline. Lab Tech is currently shelved and is not included in this build.
      </p>
      <p>
        quadGEN is designed for photographers, printmakers, and alt-process practitioners who create digital negatives or monochrome prints and need reliable tonal calibration.
      </p>

      <h3>Project Resources</h3>
      <ul>
        <li><strong>Source code:</strong> <a href="https://github.com/David-Marsh-Photo/quadGEN" target="_blank" rel="noopener">github.com/David-Marsh-Photo/quadGEN</a></li>
        <li><strong>Issues & contributions:</strong> Open a GitHub issue or pull request on the repository linked above.</li>
        <li><strong>Support:</strong> Email <a href="mailto:marshmonkey@gmail.com">marshmonkey@gmail.com</a></li>
      </ul>

      <h3>What is QuadToneRIP?</h3>
      <p>
        QuadToneRIP (QTR) is a specialized RIP/driver for Epson printers focused on high-quality monochrome printing using multi-shade ink sets.  
        QTR uses <code>.quad</code> files to determine how much ink each printer channel lays down at every input level.  
        A <code>.quad</code> file contains 256-sample curves (0–100% input) for each channel supported by the printer (e.g., K, C, M, Y, LC, LM, LK, LLK, OR, GR, etc.).  
        When you select a <code>.quad</code> in your QTR workflow (often via Print-Tool on macOS), QTR reads these curves and applies the specified per-channel ink outputs to render your print.  
        quadGEN’s role is to help you build and refine those <code>.quad</code> curves so QTR can produce linear, predictable output.  
        See the <a href="https://www.quadtonerip.com/html/QTRoverview.html" target="_blank" rel="noopener">QuadToneRIP Overview</a> for more background.
      </p>

      <hr />

      <h2 id="install">Installation and Access</h2>
      <ul>
        <li><strong>Online:</strong> visit <a href="https://quadgen.ink/" target="_blank" rel="noopener">https://quadgen.ink/</a>.</li>
        <li><strong>Offline:</strong> right‑click and download this file: <a href="https://quadgen.ink/index.html" target="_blank" rel="noopener">https://quadgen.ink/index.html</a>, then open it locally (no install required).</li>
        <li><strong>Platforms:</strong> macOS, Windows, Linux (desktop recommended).</li>
        <li><strong>Network note:</strong> editing and export do not depend on an assistant service.</li>
      </ul>

      <hr />

      <h2 id="quickstart">Quick Start</h2>
      <ol>
        <li><strong>Pick a printer layout</strong> and set conservative End limits (and any known density constants) before exporting anything.</li>
        <li><strong>Export a baseline linear ramp</strong> and stash it as your “v0” reference in QuadToneRIP’s <code>quad</code> folder.</li>
        <li><strong>Print a step wedge</strong> through QTR/Print-Tool with that baseline curve—disable color management entirely.</li>
        <li><strong>Measure the wedge</strong>, save the LAB <code>.txt</code> (0–100% GRAY, L* in range), and archive it under <code>data/</code>. With no measuring device, print quadGEN's scan chart instead and read it from a flatbed scan (Measure Chart → Scan Chart).</li>
        <li><strong>Load the measurement in quadGEN</strong>, confirm the normalization mode (perceptual L* by default; enable log-density for through-light workflows).</li>
        <li><strong>Review the global correction</strong> (chart, smoothing slider, auto-raise toasts, correction gain). Apply contrast intents only when required.</li>
        <li><strong>Optional Edit Mode touch-up</strong>: Recompute Smart key points from the plotted curve and adjust as needed; quadGEN auto-raises Ends when allowed.</li>
        <li><strong>Export the corrected <code>.quad</code></strong>, install it in QTR, reprint, remeasure, and iterate until tone stays linear.</li>
      </ol>

      <hr />

      <h2 id="features">Features (highlights)</h2>
      <ul>
        <li>Supports most Epson printers.</li>
        <li>Quickly export linear ramps with any single ink channel or combination.</li>
        <li>Channel table includes a <strong>Density</strong> column with studio presets (K/MK = 1.00, C = 0.21, LK = 0.054). Enter a value to lock a channel; leave it blank or set to <code>0</code> and quadGEN will regenerate that density automatically on the next LAB solve.</li>
        <li>Per-channel ink locks prevent accidental ink limit changes and clamp Smart curve edits to the stored limit until unlocked.</li>
        <li>Inputs: <code>.quad</code>, LAB <code>.txt</code>, LUT <code>.cube</code>, <code>.acv</code>, Manual L*, flatbed scans of the quadGEN scan chart.</li>
        <li><strong>Scan Chart</strong> (Global Correction → Measure Chart): download quadGEN's 40-step chart, print it, and build the correction from a flatbed scan with no measuring device. Every step is printed six times across the chart, so unevenness across a plate or print is fitted out. Scans of several prints made with the same <code>.quad</code> are combined, and a print that does not match the others is flagged. Scanner flare can be measured with an instrument, on the chart or on a step wedge or gray scale scanned beside the print.</li>
        <li>Apply intent remaps directly to a loaded <code>.quad</code> via “Apply to Loaded Curve”.</li>
        <li>⚙️ Options panel centralizes app-wide preferences (e.g., spot markers, curve point dragging, reference curves) without cluttering workflow panels.</li>
        <li>Correction overlay toggle draws a dashed red global target plus the purple linear baseline for identity checks. The light-blocking overlay shows a solid purple curve (with dashed reference when a comparison <code>.quad</code> is loaded), and the cumulative ink-load overlay sums every enabled channel with dashed/solid segments that flip to red once totals clear your warning threshold.</li>
        <li>Measurement spot markers (⚙️ Options) line badges along a 70 % rail anchored to the unzoomed chart, showing green checks for LAB readings within ±1 % and colored arrows (red up for darken, blue down for lighten) with faint dots at the measured Y position—even after zooming. Hover any badge to see the exact delta.</li>
        <li>Bell-classified channels display a <strong>Bell Apex Shift</strong> card inside the Edit Curve panel (only when Edit Mode is on) with ± buttons (Shift-click for larger hops) and a numeric field so you can re-center highlight-heavy curves—Smart point ordinals stay put while their X positions drift.</li>
        <li>A companion <strong>Bell Width Scale</strong> card sits right beneath Bell Apex with left/right percent inputs, ±2 % nudges (Shift=±5 %), a Reset button, and a ⛓ link toggle so you can widen/tighten either slope without moving the apex or reseeding Smart points; metadata lives in <code>getChannelShapeMeta().bellWidthScale</code>.</li>
                <li>Correction gain slider (🌐 Global Correction) blends the identity curve with the measured correction (0–100 %); scrubbing pauses for ~150 ms to stay smooth, then the chart, spot markers, previews, and exported curves all refresh with the selected mix.</li>
        <li>Evenly spaced or irregular targets supported.</li>
        <li>Edit Mode: point-based edits at any time.</li>
        <li>Undo/Redo: full history of edits, LAB/LUT loads, global scaling, and per-channel slider changes.</li>
        <li>Recompute key points: simplify Smart Curves with tolerance/max-point controls.</li>
        <li>Graph zoom: use the +/− control in the chart corner to rescale the Y-axis in 10% steps when working with low ink limits; when a channel peaks at 100% the chart keeps one highlight-inspection step and flattens anything above the displayed max while noting the clamp.</li>
        <li>Contrast intent: presets or custom targets; shows Δ vs target; endpoints fixed (use ink limits to change).</li>
        <li>Auto endpoint rolloff: optional white/black soft knees that detect early plateau and ease into the ink limit with a smooth shoulder/toe (3% proximity threshold).</li>
        <li>Import ACV/LUT as target: in the Custom Intent modal, load <code>.acv</code>/<code>.cube</code> as a target intent (not a correction); includes endpoint anchoring, monotonic enforcement, and blend.</li>
      </ul>

      <hr />

      <h2 id="examples">Usage Examples</h2>
      <ul>
        <li>Digital negatives: cyanotype, Pt/Pd, kallitype, polymer photogravure.</li>
        <li>Inkjet linearization: refine monochrome response for QTR printing.</li>
        <li>Curve editing: enter Edit Mode, nudge an ordinal, export.</li>
        <li>Conversion: load LAB/LUT/ACV and export <code>.quad</code>.</li>
        <li>Intent remap: load your reference linearized <code>.quad</code>, audition Gamma/Filmic presets, and bake a contrast variant directly.</li>
      </ul>

      <hr />

      <h2 id="best">Best Practices</h2>
      <p class="text-sm text-gray-600 mb-3">Linearize your process once, keep that <code>.quad</code> as a reference, and branch from there. You can either bake an intent into the loaded reference with “Apply Intent”, or leave the reference untouched and make the contrast move upstream in Photoshop—printing through the linear reference yields the same result.</p>
      <ul>
        <li>If your process requires a negative, invert it before printing with your <code>.quad</code>.</li>
        <li>Measure the final positive print (not the negative).</li>
        <li>Anchor endpoints and keep curves monotonic.</li>
        <li>Use ink limits to define deepest black (or cleanest white).</li>
        <li>Make incremental edits; use Undo/Redo liberally.</li>
        <li>Keep a “reference” Linear intent <code>.quad</code>. You can bake contrast variants with “Apply Intent”, or do the contrast move in Photoshop and print through the same linear reference—both paths land on the same tone curve.</li>
        <li>Zoom the chart so low-limit runs fill the plot—tap +/− in the lower-left to move in 10% steps, and the chart auto-expands again if you enable a higher ink limit later.</li>
      </ul>

      <hr />

      <h2 id="faq">Troubleshooting &amp; FAQ</h2>
      <ul>
        <li><strong>Lab Tech:</strong> the former assistant is currently shelved and is not included in this build.</li>
        <li><strong>Curve orientation:</strong> quadGEN plots input % (X) vs ink output % (Y), origin = white. Other tools may use tone curves with origin = black.</li>
        <li><strong>ACV parsing:</strong> Photoshop <code>.acv</code> files now load directly from the file picker. The old <code>TypeError: t.includes is not a function</code> error is resolved—no manual text conversion is required.</li>
        <li><strong>Corrections:</strong> Upward curve = more ink (darker); downward = less ink (lighter). Example: raise mids if midtones are too light.</li>
        <li><strong>Full reset:</strong> Use your browser’s refresh/reload button to return quadGEN to a clean state.</li>
        <li><strong>Print far darker than expected, or open bite on a plate (macOS):</strong> when QuadToneRIP cannot read a curve file it prints a plain ramp with no ink limits and gives no warning. A <code>.quad</code> copied from a cloud folder or a download can be readable only by your own account, and the print system cannot open it. Make the file readable by everyone (in Terminal, <code>chmod a+r</code> followed by the file) before running QTR's installer. The printing system's log shows “cannot open curve file … Permission denied” when this happens.</li>
      </ul>

      <hr />

      <h2 id="feedback">Feedback / Contact</h2>
        <p>Source code & issue tracker: <a href="https://github.com/David-Marsh-Photo/quadGEN" target="_blank" rel="noopener">github.com/David-Marsh-Photo/quadGEN</a></p>
        <p>Email: <a href="mailto:marshmonkey@gmail.com">marshmonkey@gmail.com</a></p>

      <hr />

      <h2 id="credits">Credits / Attribution</h2>
      <ul>
        <li>Tailwind CSS — compiled locally into the single-file build, MIT License.</li>
        <li>OpenAI ChatGPT / Codex</li>
        <li>Prints on Paper Studio — contrast intent definitions and feature references used with permission under <a href="https://www.gnu.org/licenses/gpl-3.0.html" target="_blank" rel="noopener">GNU Public License</a>.</li>
        <li>Easy Digital Negatives (EDN) — Copyright Peter Mrhar. EDN is a separate project for building correction LUTs for digital negatives.</li>
        <li>Trademarks: Epson and SureColor are trademarks of Seiko Epson Corporation. QuadToneRIP and Print‑Tool are property of Roy Harrington. Color Muse is a trademark of Variable, Inc. Nix Spectro L is a trademark of Nix Sensor Ltd. All product names, logos, and brands are property of their respective owners.</li>
      </ul>

      <h3>Special Thanks</h3>
      <ul>
        <li>Walker Blackwell</li>
        <li>Marek Wesołowski</li>
        <li>Clay Harmon</li>
      </ul>


      <hr />        

      <h2 id="refs">External References</h2>
      <ul>
        <li><a href="http://www.easydigitalnegatives.com/" target="_blank" rel="noopener">Easy Digital Negatives</a> – Export correction LUTs (<code>.cube</code>) and load into quadGEN.</li>
        <li><a href="https://www.quadtonerip.com/" target="_blank" rel="noopener">QuadToneRIP</a> – RIP software using <code>.quad</code> files. Install/export from quadGEN to QTR’s quad folder.</li>
        <li><a href="https://www.quadtonerip.com/html/QTRprinttool.html" target="_blank" rel="noopener">Print-Tool</a> – Utility for printing through QTR on macOS with color-management off.</li>
        <li><a href="https://amzn.to/45R8rof" target="_blank" rel="noopener">Color Muse 2</a> – Handheld colorimeter for LAB measurement. Exports <code>.txt</code> for import into quadGEN.</li>
        <li><a href="https://amzn.to/4msSLOv" target="_blank" rel="noopener">Nix Spectro L</a> – Portable spectrophotometer with deeper shadow sensitivity; exports LAB data compatible with quadGEN.</li>
        <li><a href="https://clayharmonblog.com/downloads/25-step-ColorMuse-target.zip" target="_blank" rel="noopener">Clay Harmon’s 21-step target</a> – Printable target for iterative calibration.</li>
      </ul>
    </section>
  `;
}

// Glossary tab content (embedded, single source of truth)

export function getHelpGlossaryHTML(){
  return `
    <section class="prose prose-gray max-w-none p-6 bg-white rounded-2xl shadow">
      <h2>quadGEN Glossary</h2>
      <p>A concise, alphabetized reference to key terms used in quadGEN, QuadToneRIP, and related workflows.</p>
      <dl>
        <dt>Auto black limit</dt>
        <dd>Global Correction option, off by default. When a correction flattens the curve near 0% ink, quadGEN eases it in with a soft toe so the first steps stay separate. See Endpoint rolloff.</dd>

        <dt>Auto white limit</dt>
        <dd>Global Correction option, off by default. When a correction pushes the curve into its ink limit before 100% input, quadGEN eases it in with a soft shoulder so the last steps stay separate (on a digital negative, the ink limit prints as paper white). See Endpoint rolloff.</dd>

        <dt>Baked</dt>
        <dd>Indicates that a correction (global LUT, LAB table, or Smart curve) has been permanently folded into the current baseline curve. Baked data no longer re-applies on redraw; it updates ink-limit fields, exports, and history so further edits start from the corrected curve.</dd>

        <dt>Bell apex</dt>
        <dd>The peak-input percentage of a bell-shaped channel (start low → mid-curve rise → low). quadGEN detects it per channel, displays it in the Edit Curve Bell Apex card, and exposes it via <code>getChannelShapeMeta()</code>.</dd>

        <dt>Bell Apex Shift</dt>
        <dd>An Edit Curve panel control that appears only when Edit Mode is on and the selected channel classifies as bell. It shows the apex input % plus ± buttons / numeric entry so you can nudge the bell left or right without rebuilding Smart points. Shift-click the buttons for larger hops; undo/redo captures every move, and existing Smart point ordinals stay in place while their X positions slide.</dd>

        <dt>Bell curve (ink channel)</dt>
        <dd>A channel profile that starts near 0 %, rises to a mid-curve apex, then tapers back toward 0 %. quadGEN highlights these highlight-heavy channels with a 🔔 badge in the channel table and exposes the detection via <code>window.getChannelShapeMeta()</code>.</dd>

        <dt>Between prints</dt>
        <dd>Scan Chart summary row: how much prints of the same <code>.quad</code> differ, as the standard deviation of their step readings in L*. Prints and plates commonly differ by 1–2 L*. The prints are passed to the correction as repeated readings, so it averages them and follows the readings less closely where they disagree.</dd>

        <dt>Bell Width Scale</dt>
        <dd>The Edit Curve panel card that widens or tightens the left and/or right slopes of a bell-classified channel without moving its apex. It exposes left/right percent inputs, ± nudges (Shift for ±5 %), a Reset button, and a link toggle so you can keep both sides tied together or adjust them independently; metadata lives under <code>getChannelShapeMeta().bellWidthScale</code>.</dd>

        <dt>ACV (Photoshop Curves)</dt>
        <dd>Binary curve format used by Adobe Photoshop (<code>.acv</code>). In quadGEN: can be loaded as a global correction or per-channel adapter; anchors can seed editable Smart curve.</dd>

        <dt>Alternative process (Alt-process)</dt>
        <dd>Historic or non-traditional photographic printing methods such as platinum/palladium, cyanotype, kallitype, polymer photogravure, and gum bichromate. These processes often use digital negatives created through QuadToneRIP workflows, requiring precise tonal calibration that quadGEN provides.</dd>

        <dt>CGATS.17</dt>
        <dd>Industry-standard color measurement data format developed by Committee for Graphic Arts Technology Standards. Used by professional spectrophotometers and colorimeters (X-Rite i1Pro, DataColor SpyderPrint, etc.) to exchange measurement data. quadGEN extracts monochrome progressions (K-only or composite grayscale) from CGATS files for LAB linearization workflows.</dd>

        <dt>Channel</dt>
        <dd>A printer ink channel (e.g., K, C, M, Y, LC, LM, LK, LLK, OR, GR, MK, V). Channels can be enabled/disabled and have independent End (ink limits).</dd>

                    <dt>Colorimeter</dt>
        <dd>Handheld device that measures color using filtered RGB sensors to approximate human vision. Fast and affordable for step wedges and general calibration. Example: <a href="https://amzn.to/45R8rof" target="_blank" rel="noopener">Color Muse 2</a>.</dd>

<dt>Color Muse 2</dt>
        <dd><a href="https://amzn.to/45R8rof" target="_blank" rel="noopener">Handheld colorimeter</a> for measuring LAB values from printed wedges/targets. Exports <code>.txt</code> files compatible with quadGEN.</dd>

        <dt>Correction (curve)</dt>
        <dd>Mapping that adjusts output ink levels versus input to achieve a target response. In quadGEN, plotted as Y (output ink %) vs X (input %).</dd>

        <dt>Correction overlay</dt>
        <dd>Dashed global reference plotted on the chart, sampled from the active correction dataset, with a purple dashed linear baseline for identity comparison. Loading a secondary reference <code>.quad</code> remains on the roadmap; until that lands, the light-blocking overlay is the only one missing its reference trace. Enable the overlay from the Options panel toggle—no debug helpers required.</dd>

        <dt>Ink load overlay</dt>
        <dd>Summed ink-percentage trace across every enabled channel. Enable it from ⚙️ Options → “Show cumulative ink load overlay” to plot totals over the full chart height; dashed gray segments sit below the warning threshold, solid red segments flag overshoot, and tooltips report the live total with a ⚠️ marker whenever the threshold is exceeded.</dd>

        <dt>Measurement spot markers</dt>
        <dd>Optional overlay that plots each LAB measurement on the chart. Patches within ±1 % tolerance show a green check badge; out-of-tolerance points show an arrow (up = darken, down = lighten) labelled with the percent delta. Hover a badge to see the input %, measured L*, and recommended action.</dd>

        <dt>Light-blocking overlay</dt>
        <dd>Solid purple curve that estimates cumulative optical density across the active channels. Load a reference <code>.quad</code> file to display a dashed comparison curve alongside the current light-blocking overlay. Toggle it from ⚙️ Options → "Show light blocking overlay."</dd>

        <dt>Ink load overlay</dt>
        <dd>Plots the summed output percentage across all enabled channels so you can spot inputs where total coverage breaches your warning threshold. Toggle it via ⚙️ Options → "Show cumulative ink load overlay" and adjust the threshold field beneath the toggle; dashed gray segments sit under the limit while solid red segments highlight overshoots.</dd>

        <dt>Density</dt>
        <dd>Measure of how much light a material absorbs or blocks. In quadGEN we treat each density value as the normalized L* coverage ceiling an ink can provide; once a channel’s cumulative darkening reaches that ceiling (with a 0.5% buffer for measurement noise), the solver hands the remaining correction to higher-density inks. Enable the log-density toggle when you want corrections based on optical density (digital negatives, contact printing); leave it off to stay in L* for perceptual printer linearization. The channel table’s Density column lets you lock these ceilings (e.g., K/MK = 1.00, C = 0.21, LK = 0.054); leaving a field blank or zero prompts the solver to regenerate the value automatically. A coverage badge now sits beneath the Density input to show “used / limit” and lights amber with a tooltip listing any clamped samples when the ceiling is hit.</dd>

        <dt>Density ladder</dt>
        <dd>Composite redistribution order (light inks → dark inks) used by Normalized weighting. LK carries the highlight correction until it hits its buffered ceiling (≈1% headroom tolerance), then the solver hands the remaining delta to C, and only after C tops out does K contribute.</dd>

        <dt>Digital Negative</dt>
        <dd>A digitally created film negative used for alternative photographic processes like platinum/palladium printing, cyanotype, and silver gelatin contact printing. Created by inverting a positive digital image and printing it on transparent film with precise density control.</dd>

        <dt>EDN (Easy Digital Negatives)</dt>
        <dd><a href="http://www.easydigitalnegatives.com/" target="_blank" rel="noopener">Workflow</a> created by Peter Mrhar to build correction LUTs for digital negatives. Export <code>.cube</code> LUTs from EDN for use as global/per-channel corrections in quadGEN.</dd>

        <dt>Edit Mode</dt>
        <dd>Gated state that enables key-point editing and shows overlays. Selected channel draws on top; unselected enabled channels dim.</dd>

        <dt>End (ink limit)</dt>
        <dd>Per-channel maximum ink level. Edits that require more ink can raise End when feasible; when End is effectively locked, edits that exceed it are blocked with status.</dd>

        <dt>Epson Media Installer</dt>
        <dd>Epson utility that downloads and installs ICC profiles and media settings for specific paper types on Epson printers. Provides paper thickness settings and media handling parameters needed for optimal print quality with third-party papers.</dd>

        <dt>Gamma value</dt>
        <dd>Numerical parameter that controls the shape of a power-law tone curve. In quadGEN's contrast intent presets: gamma < 1.0 (e.g., 0.85) lowers contrast by brightening shadows; gamma > 1.0 (e.g., 1.2, 1.6, 2.2) increases contrast by darkening shadows. Gamma = 1.0 produces a linear curve with no tonal adjustment.</dd>

        <dt>Global correction</dt>
        <dd>A correction that applies uniformly to all channels (e.g., LAB/LUT/ACV loaded as global data or computed from measurements).</dd>

        <dt>Global scale</dt>
        <dd>The batch control that multiplies every channel’s End value by the requested percent. quadGEN records a single undo action for global scaling, so one Undo reverts all affected channels together.</dd>

        <dt>Graph orientation</dt>
        <dd>quadGEN plots printer-space ink mapping with 0% = white (no ink) at the origin. Photoshop/other "tone" tools often use 0,0 = black.</dd>

        <dt>Image space</dt>
        <dd>Coordinate system where 0 represents black (shadow) and 100 represents white (highlight), matching how images are typically viewed and edited. Point (0,0) = black input produces black pixel output; point (100,100) = white input produces white pixel output. ACV files, LUTs, and most user input use image space conventions. quadGEN automatically converts image space data to printer space for internal processing and display.</dd>

        <dt>Ink set</dt>
        <dd>Collection of inks available in a printer, such as the standard CMYK inks or expanded sets like K, C, M, Y, LC, LM, LK, LLK for monochrome work. QuadToneRIP supports multi-shade ink sets that use multiple densities of the same color (e.g., Light Black, Light Light Black) for smoother tonal gradations.</dd>

        <dt>Input Level %</dt>
        <dd>X-axis value representing the input level (0–100%) in printer space; corresponds to the source tone step being mapped.</dd>

        <dt>Intent (Contrast Intent)</dt>
        <dd>A target tonal mapping the correction aims to match. Choose a preset (Linear, Soft/Hard gamma, Filmic, etc...) or define a custom target via sliders or pasted CSV/JSON. Intents affect Δ vs target and exported filename/comments (compact tag), but do not change measurement ingestion; endpoints (0% and 100%) remain fixed. To alter black/white points, adjust ink limits/end values.</dd>

        <dt>Interpolation</dt>
        <dd>Method to form a smooth curve between key points. quadGEN favors monotonic PCHIP for predictable, non-overshooting results.</dd>

        <dt>Endpoint rolloff (shoulder/toe)</dt>
        <dd>A smooth, monotone easing near the ends of the curve (white shoulder, black toe) that prevents a hard plateau and maintains step separation at the last few percent.</dd>

        <dt>Key point</dt>
        <dd>An editable control point of a Smart Curve. Identified by ordinal (1-based). Insert/adjust/delete supported; endpoints often guarded. Coordinates are defined in printer space with the origin at (0,0), where X = input % (0–100) and Y = output ink % (0–100).</dd>

        <dt>L* (L-star)</dt>
        <dd>Lightness component of the LAB color space, ranging from 0 (pure black) to 100 (pure white). quadGEN can linearize directly in L* (default) for perceptual prints, or convert to optical density when the log-density toggle is enabled.</dd>

        <dt>LAB data (<code>.txt</code>)</dt>
        <dd>Text file with measured L*, A*, B* (quadGEN expects GRAY and LAB columns). Used to compute or validate corrections.</dd>

        <dt>LUT (Look-Up Table)</dt>
        <dd>Data structure that maps input values to output values, used for color and tone transformations. quadGEN supports 1D and 3D <code>.cube</code> LUT files from tools like Easy Digital Negatives (EDN) and can extract neutral-axis corrections for linearization.</dd>

        <dt>Lab Tech</dt>
        <dd>The former built-in assistant. It is currently shelved and is not included in this build; core editing and export features remain available offline.</dd>

        <dt>Log-density linearization</dt>
        <dd>Optional normalization mode that converts measured L* to optical density (−log<sub>10</sub>(Y)) before building the correction curve. Recommended for digital negatives and other through-light workflows where equal density steps translate to equal exposure. Turn it on with the “Use log-density for LAB / Manual” toggle in the Global Correction panel; it applies to loaded LAB and CGATS files and to Measure Chart readings.</dd>

        <dt>Linearization</dt>
        <dd>Process of adjusting printer output so that equal input steps (e.g., 0–100%) produce consistent tonal changes. quadGEN supports two normalizations: perceptual L* (default for direct prints) and log-density (optical) for through-light workflows. Both ingest measured L*, compare to the target curve, and generate a correction LUT that enforces a near-linear relationship between input values and visual tone.</dd>

        <dt>Linear ramp</dt>
        <dd>Identity mapping (input % = output %) used as a neutral baseline for tests/export and certain workflows.</dd>

        <dt>Max error %</dt>
        <dd>Used for Smart curve Key point calculation. The largest deviation allowed from data file before a new Key point will be generated. Lower this number to create a tight fitting curve with more Key points. Raise this number to create a smoother curve with fewer Key points.</dd>

        <dt>Max Points</dt>
        <dd>The upper limit on the number of Smart key points that quadGEN will generate when creating a Smart curve. Above this threshold, imported data (e.g., ACV/LUT/LAB) is simplified or interpolated to maintain performance and stability. Maximum is 25 points.</dd>

        <dt>Monotonic</dt>
        <dd>Property of a curve where values either never decrease (monotonic increasing) or never increase (monotonic decreasing) as you move along the X-axis. quadGEN enforces monotonic curves to ensure predictable printer behavior—no ink output reversals that could cause banding or unstable prints.</dd>

        <dt>Noise-band fit</dt>
        <dd>How quadGEN turns LAB and manual L* readings into a smooth response before inverting it. Repeated patches are averaged, the reading noise is estimated (from the repeats, or from how each reading departs from close neighbours; sparse targets use a small default), and the response is the straightest curve that never gets lighter as ink increases and stays within 1.5× that noise of every reading. Real shape such as a sharp highlight shoulder is kept; wiggles smaller than the noise are ironed out. The LAB smoothing slider widens the band up to 4×.</dd>

        <dt>Options panel</dt>
        <dd>The ⚙️ Options modal opened from the toolbar beside Help. Centralizes quadGEN-wide preferences (spot markers, curve point dragging, reference curves) so feature panels stay focused on their workflows.</dd>

        <dt>Reference curve</dt>
        <dd>A fully linearized <code>.quad</code> kept as the authoritative baseline for a printer/process. Branch contrast variants from this reference (Apply Intent or upstream edits) while preserving the trusted linear response.</dd>

        <dt>Open bite</dt>
        <dd>Unwanted etching or surface marking in intaglio printmaking, such as polymer photogravure, caused by insufficient plate hardening. It occurs when too much exposure light is blocked, preventing the formation of proper ink-holding recesses. Often linked to ink limits set too high, requiring careful calibration to avoid.</dd>

        <dt>Output Ink Level %</dt>
        <dd>Y-axis value representing the ink output (0–100%) after applying the curve and current End; higher values mean more ink (darker).</dd>

        <dt>Paper white</dt>
        <dd>The lightest tone that a specific paper can produce—essentially the color and brightness of the unprinted paper surface. In quadGEN workflows, paper white serves as the reference point for determining minimum ink limits and calibrating highlight reproduction.</dd>

        <dt>Patch</dt>
        <dd>Individual tonal step within a step wedge or calibration target. Each patch represents a specific input percentage (e.g., 0%, 10%, 20%) and is measured separately to build the correction curve. A typical 21-step target contains 21 patches at 5% intervals.</dd>

        <dt>Print unevenness</dt>
        <dd>A print or plate printing lighter in one area than another, from uneven coating, exposure, inking or wiping. The quadGEN scan chart prints every step six times in different places, so Scan Chart fits a smooth position effect across the chart and removes it from each step. The summary's Evenness row gives how much was fitted out, and Show unevenness colors each patch by it.</dd>

        <dt>Printer space</dt>
        <dd>Coordinate system where 0 represents white (no ink) and 100 represents maximum ink (black), matching how printers actually operate. Point (0,0) = white input produces no ink output (white); point (100,100) = black input produces maximum ink output (black). This is quadGEN's native coordinate system for all internal processing, curve display, and .quad file generation. Input data from image space sources (ACV, LUT, custom intents) is automatically transformed to printer space.</dd>

        <dt>Scan chart</dt>
        <dd>quadGEN's printable calibration chart (Measure Chart → Scan Chart → Download Chart): 40 steps from 0 to 100% input, closer together near paper white and black, each printed six times in scattered places, with ten ring marks that let quadGEN find the chart in a flatbed scan at any size or rotation. It is an uncompressed RGB TIFF, 3.7 × 6.1 in at 720 dpi; Download Inverted Chart gives it already inverted, to print on film for a digital negative. Print it with no color management through the <code>.quad</code> you are correcting, then add the scan in the Scan Chart tab.</dd>

        <dt>Scanner flare</dt>
        <dd>Stray light inside a flatbed scanner that makes dark patches read lighter than they printed. The Scanner flare field in Scan Chart (under Advanced) removes it as a percent of paper white and is remembered in the browser. Leave it at 0 unless you know your scanner's value. With an instrument you can measure it: open Measure flare with an instrument, click 3 to 5 patches you have read (the paper step, the darkest step and a few dark grays) and type each reading; quadGEN works out the flare and offers to use it. If your instrument cannot fit inside the chart's 6.8 mm patches, lay a step wedge or gray scale with larger steps beside the print, scan both together and click its steps instead. A wedge printed through your process on the same paper works best; a gray scale's published values can stand in for an instrument. The Epson Expression 11000XL measured about 1.5–1.7%.</dd>

        <dt>Snapshot pair</dt>
        <dd>Undo entry created from a “Before:”/“After:” capture. quadGEN automatically rewinds to the matching “Before:” snapshot, then stores both states together so redo replays the pair in the correct order.</dd>

        <dt>Simple Scaling correction</dt>
        <dd>Primary correction path that scales channel curves from the measured vs target ratios, redistributing overflow based on density reserves. Each pass clamps auto-lifts to +15 % per channel, keeps K/MK from auto-raising, and backfills any excess into darker reserves so highlights don’t double in one shot. The Density Solver is unavailable until it is repaired.</dd>

        <dt>Smart curve</dt>
        <dd>Adaptive curve model in quadGEN defined by editable key points and monotonic interpolation. Smart curves allow precise local edits while preserving smoothness and avoiding overshoot, enabling efficient linearization and correction workflows.</dd>

        <dt>Step wedge</dt>
        <dd>Test pattern with evenly spaced tonal steps from white to black, printed to measure printer response. Typically contains 10-25 patches at regular intervals (e.g., 0%, 10%, 20%...100%). After printing through QuadToneRIP, the wedge is measured with a colorimeter or spectrophotometer, or (for the quadGEN scan chart) scanned on a flatbed, to generate LAB data for linearization in quadGEN. Often used interchangeably with "target."</dd>

        <dt>Target (21/25-step etc)</dt>
        <dd>Printable step-wedge target used for iterative calibration. Measure the print (e.g., with Color Muse 2 or Nix Spectro L), import LAB <code>.txt</code>, refine, and reprint. Often used interchangeably with "step wedge." quadGEN's own scan chart is read from a flatbed scan instead (see Scan chart).</dd>

        <dt>Tone curve</dt>
        <dd>Graph showing the relationship between input tonal values and output tonal values, controlling how light and dark areas are reproduced. In quadGEN, tone curves are displayed in printer space (X = input %, Y = output ink %) and can be linear (no change) or shaped for specific contrast intents.</dd>
                    <dt>Spectrophotometer</dt>
        <dd>Measures full spectral reflectance for precise LAB calculations and deep-shadow accuracy. Ideal for alternative processes and professional calibration. Example: <a href="https://amzn.to/4msSLOv" target="_blank" rel="noopener">Nix Spectro L</a>.</dd>

<dt>Nix Spectro L</dt>
        <dd>Compact spectrophotometer capable of low-L* readings. Capture LAB data with the Nix app and import the <code>.txt</code> file into quadGEN. Ideal for alternative and darkroom processes. <a href="https://amzn.to/4msSLOv" target="_blank" rel="noopener">Product link</a>.</dd>

                    <dt>P900</dt>
        <dd>Epson SureColor P900 17-inch photo printer (K,C,M,Y,LC,LM,LK,LLK,V,MK) often used for monochrome workflows with QuadToneRIP. <a href="https://amzn.to/42yGCQD" target="_blank" rel="noopener">Product link</a>.</dd>

        <dt>PCHIP</dt>
        <dd>Piecewise Cubic Hermite Interpolating Polynomial—a mathematical method for creating smooth curves between data points. Unlike other interpolation methods, PCHIP prevents overshooting and maintains monotonic behavior, making it ideal for photographic tone curves where predictable, artifact-free results are essential.</dd>

<dt>PoPS (Prints on Paper Studio)</dt>
        <dd><a href="https://printsonpaper.studio/" target="_blank" rel="noopener">Collaborative printmaking studio</a> specializing in photogravure and digital pigment printing, offering artists a welcoming environment to create and edition fine art prints using innovative techniques. PoPS has developed contrast intent presets included in quadGEN for alternative photographic processes. Note: quadGEN is not affiliated with or part of Prints on Paper Studio.</dd>

        <dt>Print Tool</dt>
        <dd><a href="https://www.quadtonerip.com/html/QTRprinttool.html" target="_blank" rel="noopener">Utility application</a> for macOS that enables color-managed printing from TIFF files while bypassing standard print driver limitations. Commonly used with QuadToneRIP workflows for printing digital negatives and monochrome images.</dd>

        <dt>QuadToneRIP (QTR)</dt>
        <dd><a href="https://www.quadtonerip.com/" target="_blank" rel="noopener">Specialized RIP/driver</a> for Epson printers designed for high-quality monochrome printing with multi-shade ink sets. QTR uses <code>.quad</code> files to control how much ink each channel lays down across the 0–100% input range, enabling precise tonal calibration and alternative process workflows such as digital negatives.</dd>

        <dt>RIP</dt>
        <dd>Raster Image Processor—software that converts digital images into printer-specific instructions, controlling how ink is laid down on paper. RIPs like QuadToneRIP provide precise control over individual ink channels and support specialized workflows beyond standard printer drivers.</dd>

        <dt>Revert (to measurement)</dt>
        <dd>Buttons that return curves to the loaded measurement source for iteration. <strong>Per‑channel Revert</strong> clears Smart curves/points and re‑enables that channel’s measurement (enabled only when measurement data is loaded for that channel). <strong>Global Revert</strong> clears Smart curves/points across all channels and re‑enables the global measurement (enabled only when a global file is loaded and the global toggle is ON). Both actions are undoable.</dd>

        <dt>Recompute</dt>
        <dd>Button in Edit Mode that regenerates Smart curve key points for the selected channel from the currently plotted curve using the configured <em>Max error %</em> and <em>Max Points</em> settings—useful for simplifying or refreshing an editable set from a loaded <code>.quad</code>.</dd>
      </dl>
    </section>
  `;
}

export function getHelpHistoryHTML(versionHistory = VERSION_HISTORY, releaseChannel = APP_RELEASE_CHANNEL){
  const licenseYear = new Date().getFullYear();
  const historyHtml = generateAboutDialogVersionHistory(versionHistory, releaseChannel);
  const inner = `
    <div class="space-y-4">
      <div class="text-xs text-gray-500">MIT License — quadgen.html © ${licenseYear} David Marsh. HTML file only. Full text is in the page source.</div>
      <div>
        <h3 class="text-base font-semibold mb-2">Version History</h3>
        ${historyHtml}
      </div>
      <div>
        <h3 class="text-base font-semibold mb-2">Source & Contributions</h3>
        <p>
          The latest source, issue tracker, and contribution guidelines live at
          <a href="https://github.com/David-Marsh-Photo/quadGEN" target="_blank" rel="noopener">github.com/David-Marsh-Photo/quadGEN</a>.
        </p>
      </div>
    </div>
  `;
  return `<section class="prose prose-gray max-w-none p-6 bg-white rounded-2xl shadow">${inner}</section>`;
}

export function getHelpWorkflowHTML(){
  return `
    <section class="prose prose-gray max-w-none p-6 bg-white rounded-2xl shadow">
      <h2>quadGEN Workflow</h2>
      <p>To see it done first, watch <a href="https://youtu.be/BSKp7Q78qkQ" target="_blank" rel="noopener">Getting started</a> (the scan workflow, 3:25) and <a href="https://youtu.be/R9Bigm9wsRs" target="_blank" rel="noopener">Going further</a> (instruments, several prints, flare, intents and Edit Mode, 6:13).</p>
      <h3>Purpose</h3>
      <ul>
        <li>Provide a concise, repeatable workflow to build and refine <code>.quad</code> curves for QuadToneRIP (QTR).</li>
      </ul>
      <h3>Prerequisites</h3>
      <ul>
        <li><a href="https://www.quadtonerip.com/" target="_blank" rel="noopener">QuadToneRIP</a> installed; know where your printer’s “quad” folder is.</li>
        <li>Ability to print a step wedge/target via QTR (Print-Tool on macOS recommended).</li>
        <li>A way to read the print: a <a href="https://amzn.to/45R8rof" target="_blank" rel="noopener">Color Muse 2</a> or <a href="https://amzn.to/4msSLOv" target="_blank" rel="noopener">Nix Spectro L</a> to measure L*, or a flatbed scanner for quadGEN's scan chart.</li>
      </ul>
      <h3>1) Choose Printer</h3>
      <ul>
        <li>At the top of the page, select your Epson printer model.</li>
      </ul>
      <h3>2) Export a starting <code>.quad</code></h3>
      <ul>
        <li>You can skip this step if you already have an existing <code>.quad</code> to refine. Otherwise, start with a single linear ramp of Black (K) — or Matte Black (MK) if available — using the default 100% ink limit.</li>
        <li>Install the <code>.quad</code> into QTR’s quad folder for your printer.</li>
      </ul>
      <h3>3) Verify Ink Choice & Limits</h3>
      <ul>
        <li><strong>Digital negative processes</strong>: Find the lowest ink limit that still achieves paper white by printing a step target and determine the ink limit used at the first patch that matches your paper white.  Invert the target image in your editor before printing with your <code>.quad</code>. For example, if the first patch that matches your paper white occured on the 8th darkest patch of an evenly spaced 10 step negative (referring to the <i>positive</i> target image), you can use an ink limit of 80%</li>
        <li><strong>Positive processes (e.g., polymer photogravure)</strong>: Find the maximum ink limit that <em>does not</em> cause open bite by printing an open‑bite target and increasing the ink limit until the first signs of open bite, then back off.</li>
        <li>Once you’ve identified an ink limit, create a new .quad file with that limit and proceed to calibration.</li>
      </ul>
      <h3>4) Print a Calibration Target</h3>
      <ul class="help-options">
        <li>
          <p><strong>Option A — LAB workflow</strong></p>
          <ul>
            <li>Use QTR/Print‑Tool and the <code>.quad</code> from step 2/3 to print a 0–100% step wedge (or <a href="https://clayharmonblog.com/downloads" target="_blank" rel="noopener">Clay Harmon’s 21/25‑step target</a>).</li>
            <li>Ensure color management is OFF in Print‑Tool.</li>
          </ul>
        </li>
        <li>
          <p><strong>Option B — EDN workflow</strong></p>
          <ul>
            <li>Visit <a href="http://www.easydigitalnegatives.com/" target="_blank" rel="noopener">Easy Digital Negatives</a> and download the appropriate target file.</li>
            <li>Print the EDN target via QTR/Print‑Tool with color management OFF, using the <code>.quad</code> from step 2/3.</li>
          </ul>
        </li>
        <li>
          <p><strong>Option C — Scan workflow (no measuring device)</strong></p>
          <ul>
            <li>In Global Correction, click <strong>Measure Chart</strong>, open the <strong>Scan Chart</strong> tab and click <strong>Download Chart</strong>.</li>
            <li>Print the chart at 100% through QTR/Print‑Tool with No Color Management, using the <code>.quad</code> from step 2/3. Do not open and re-save it in an image editor first.</li>
            <li>Digital negatives (Pt/Pd, cyanotype, kallitype and other contact-printing processes): click <strong>Download Inverted Chart</strong> instead, print it on film as it is and contact-print it as usual. If your printing setup inverts images for you, print the normal chart. Scan the finished print, not the film: a scan of the film, or of a print from a film that was not inverted, is reversed (light rings on a dark ground), and quadGEN says so.</li>
            <li>Prints, and plates, of the same <code>.quad</code> differ by a little. Printing the chart two or three times gives a steadier correction.</li>
          </ul>
        </li>
      </ul>
      <h3>5) Calibration: Measure the Print</h3>
      <ul class="help-options">
        <li>
          <p><strong>Option A — LAB workflow</strong></p>
          <ol>
            <li><strong>Set patch count</strong>: choose the number of patches/steps to match your printed target.</li>
            <li><strong>Enter Patch % (X)</strong>: if your target is not evenly spaced, type the input position for each row (0–100). If evenly spaced, keep the defaults.</li>
            <li><strong>Measure and enter L*</strong>: measure each printed patch with your device (e.g., <a href="https://amzn.to/45R8rof" target="_blank" rel="noopener">Color Muse 2</a> or <a href="https://amzn.to/4msSLOv" target="_blank" rel="noopener">Nix Spectro L</a>) and enter L* (0–100) in the matching row.</li>
            <li><strong>Apply or save</strong>: click “Generate Correction” to apply immediately, or “Save as .txt” to export the entries for later reuse.</li>
          </ol>
        </li>
        <li>
          <p><strong>Option B — EDN workflow</strong></p>
          <ol>
            <li>Follow the EDN instructions to scan and analyze your print result.</li>
            <li>Download the EDN-generated <code>.acv</code> or <code>.cube</code> file.</li>
          </ol>
        </li>
        <li>
          <p><strong>Option C — Scan workflow</strong></p>
          <ol>
            <li><strong>Scan each print</strong> (the finished print, not a negative) once it is dry and flat: flatbed, reflective color, 300 dpi (150 is enough), every automatic adjustment off, the scanner's color profile embedded. Save as PNG or JPEG and do not crop, straighten or re-save it. Any rotation or mirroring is fine; include all ten ring marks.</li>
            <li><strong>Add the scans</strong>: Measure Chart → Scan Chart → <strong>Add Scans…</strong>, or drop the files on the dialog. Add one scan per print, all made with the same <code>.quad</code>.</li>
            <li><strong>Check each scan</strong>: click it in the list. The ring marks should be circled green and every patch outlined; the summary gives paper and black L* and how unevenly the chart printed (fitted out). Point at a patch to see its reading and its five other copies.</li>
            <li><strong>Check the prints together</strong>: the list shows how far each print sits from the others. A print far from the rest is flagged; remove it if it was a bad print. Two scans noted as the same print are one print scanned twice, so remove one.</li>
            <li><strong>Scanner flare (optional)</strong>: scanners spill a little light into the darkest patches, so they read lighter than they printed. If you know your scanner's flare, type it in Scan Chart → Advanced. To measure it, open <strong>Measure flare with an instrument</strong>, click 3 to 5 patches you have read with an instrument (the paper step, the darkest step and a few dark grays) and type each reading. If your instrument needs patches larger than the chart's 6.8 mm, scan a step wedge or gray scale beside the print and click its steps instead; for a gray scale you can type its published values. Click <strong>Use</strong>: the value is kept for every later scan.</li>
            <li><strong>Apply or save</strong>: click “Generate Correction” to apply the combined readings, or “Save as .txt” to keep them as LAB data.</li>
          </ol>
        </li>
      </ul>
      <h3>6) Load Data into quadGEN</h3>
      <ul class="help-options">
        <li>
          <p><strong>Option A — LAB workflow</strong></p>
          <ol>
            <li><strong>Load LAB (.txt)</strong>: If not already applied from the Measure Chart dialog, use the Load Data File in the Global Corrections panel to load your saved measurements. The same applies to readings saved from Scan Chart (Option C).</li>
            <li><strong>Interpretation</strong>: Y = output ink % vs X = input %; Y = X is “no correction”. Too dark at X → dip below diagonal; too light at X → rise above.</li>
            <li><strong>Edit Mode tip</strong>: If Edit Mode is already ON, quadGEN now reseeds Smart key points from the measurement as soon as the file loads so the plotted curve updates immediately.</li>
          </ol>
        </li>
        <li>
          <p><strong>Option B — EDN workflow</strong></p>
          <ol>
            <li><strong>Load ACV/LUT</strong>: use the Load Data File in the Global Corrections panel to load the downloaded EDN <code>.acv</code> or <code>.cube</code>.</li>
            <li><strong>Interpretation</strong>: same graph semantics — Y = output ink %, X = input %; dips lighten, humps darken.</li>
          </ol>
        </li>
      </ul>
      <h3>7) Export Corrected <code>.quad</code></h3>
      <ul>
        <li>Export the corrected <code>.quad</code> for general use and archive it as your “reference” Linear profile.</li>
        <li>Keep this reference untouched; branch contrast variants by either baking presets with <strong>Apply Intent</strong> (when no LAB data is loaded) or doing the contrast move upstream in Photoshop before printing through the reference. Both paths land on the same tonal response.</li>
      </ul>
      <h3 id="helpEditModeSection">8) Enter Edit Mode for Fine Tuning (optional)</h3>
      <ul>
        <li><strong>Overview:</strong> Edit Mode converts the selected channel into Smart key points so you can make precise, point-by-point adjustments while every other enabled channel dims for context. Toggle it off when you want to lock the curve.</li>
        <li><strong>Toggle & visibility:</strong> Enable Edit Mode in the Edit Curves panel to expose the Smart controls; the selected channel renders on top and only it shows numbered key-point markers.</li>
        <li><strong>Calculate points:</strong>
          <ul>
            <li><strong>Max error %</strong>: Sets how closely the generated Smart points follow the underlying curve (lower = more points, tighter fit).</li>
            <li><strong>Max Points</strong>: Caps how many Smart points quadGEN will generate (2-21).</li>
            <li><strong>Recompute</strong>: Regenerates Smart key points from the currently plotted curve using the settings above—ideal for simplifying dense data from LAB or <code>.quad</code> loads.</li>
          </ul>
        </li>
        <li><strong>Editing tools:</strong>
          <ul>
            <li><strong>XY input</strong>: Type <code>X,Y</code> (Y is absolute after the channel End). The Up/Down nudges adjust absolute Y, and Left/Right nudges adjust X.</li>
            <li><strong>Point selection</strong>: Use the point selector arrows to step through Smart points in order; the label updates as you move.</li>
            <li><strong>Insert/Delete</strong>: Hover the chart to see a ring on the curve with its X, Y readout and “click to add point”; click to insert a Smart point there (Y always follows the curve). Clicking an existing marker selects it instead, and points too close to a neighbor are refused. Deleting endpoints is blocked; use Undo if a change goes too far.</li>
            <li><strong>Curve redraw</strong>: Smart points redraw the channel through PCHIP, so the curve can shift slightly (typically within Max error %) when you enter Edit Mode or make the first edit. Check the plot before exporting.</li>
            <li><strong>Undo / Redo</strong>: Every edit is logged in history, so you can step backwards or forwards as needed.</li>
          </ul>
        </li>
      </ul>
      <h3>9) Iterate Until Linear (optional)</h3>
      <ul>
        <li>Print the chart again with the new <code>.quad</code> and repeat from step 5 until corrections become negligible.</li>
        <li>There will be some noise in the measurements for every workflow. Expect diminishing returns on linearization.</li>
        <li>Prints and plates of the same <code>.quad</code> can differ by 1–2 L*. A correction built from one print follows that print's quirks, so combine several prints before building the next curve: add all their scans in Scan Chart, or put repeated readings in one LAB <code>.txt</code>. Steps where the prints disagree are smoothed more.</li>
      </ul>
      <h3>10) Choose a Contrast Intent (optional)</h3>
      <ul>
        <li>Use the <strong>Intent</strong> dropdown in Global Correction to pick a preset (Linear, Soft, Hard, Filmic) or choose <strong>Enter Custom…</strong> to open the modal.</li>
        <li><strong>Custom</strong>: apply sliders (Gamma or Filmic‑like) or <strong>Paste CSV/JSON</strong> data; the parser auto-validates pasted text.</li>
        <li>Intents shape the target curve only; ingestion and reconstruction are unchanged. Endpoints (0% and 100%) remain fixed — adjust ink limits/end values to move black/white points.</li>
        <li>When no LAB data is active, the <strong>Apply Intent</strong> button bakes the selected preset into the loaded <code>.quad</code>; use it to spin off contrast-specific variants directly from your reference.</li>
      </ul>
      <h3>Notes & Tips</h3>
      <ul>
        <li>Keep curves smooth, avoid kinks near endpoints.</li>
        <li>Use the +/− zoom control in the lower-left of the graph to blow up low ink-limit curves; the Y-axis labels reflect the displayed max and the chart auto-expands if a newly enabled channel exceeds it.</li>
        <li>For digital negatives, invert the image in your editor before printing with your <code>.quad</code>.</li>
      </ul>
      <h3>References</h3>
      <ul>
        <li><a href="https://www.quadtonerip.com/" target="_blank" rel="noopener">QuadToneRIP</a></li>
        <li><a href="https://www.quadtonerip.com/html/QTRoverview.html" target="_blank" rel="noopener">QTR Overview</a></li>
        <li><a href="https://www.quadtonerip.com/html/QTRprinttool.html" target="_blank" rel="noopener">Print‑Tool (macOS)</a></li>
        <li><a href="https://amzn.to/45R8rof" target="_blank" rel="noopener">Color Muse 2</a></li>
        <li><a href="https://amzn.to/4msSLOv" target="_blank" rel="noopener">Nix Spectro L</a></li>
      </ul>
    </section>
  `;
}
