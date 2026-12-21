import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  CheckCircle2,
  Compass,
  Droplets,
  ExternalLink,
  Factory,
  Gem,
  HelpCircle,
  Info,
  Layers,
  MapPin,
  Mountain,
  Navigation,
  RotateCcw,
  Search,
  ShieldCheck,
  Trees,
  X,
  XCircle,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import {
  MAP_ATTRIBUTION,
  MAP_HOTSPOTS,
  MAP_QUIZ_ITEMS,
  MAP_VIEWBOX_HEIGHT,
  MAP_VIEWBOX_WIDTH,
  MH_DIVISIONS,
  PROJECTED_DISTRICTS,
  projectLonLat,
  type DivisionId,
  type MapHotspotItem,
  type ProjectedDistrictFeature,
} from '../data/maharashtraMapData';
import {
  DEPTH_LAYER_META,
  ENHANCED_MAP_QUIZ_ITEMS,
  loadMaharashtraGeoFeatures,
  RIVER_BASIN_FILTERS,
  type DepthLayerId,
  type MaharashtraGeoCollection,
  type MaharashtraGeoFeature,
  type RiverBasinId,
  type RiverMapQuizQuestion,
} from '../data/maharashtraGeoFeatures';
import {
  computePathLabelPlacement,
  resolveLabelCollisions,
  type Box,
  type LabelCandidate,
} from '../utils/mapLabelPlacer';

const FEATURE_TYPE_LABELS_MR: Record<string, string> = {
  main_river: 'मुख्य नदी',
  tributary: 'उपनदी',
  confluence: 'नदी संगम',
  river_origin: 'नदी उगम',
  river_exit: 'नदी मुख / सीमा',
  mountain_range: 'डोंगररांग',
  peak: 'शिखर',
  ghat: 'घाट मार्ग',
  dam: 'धरण प्रकल्प',
  national_park_tiger_reserve: 'राष्ट्रीय उद्यान / व्याघ्र प्रकल्प',
  sanctuary: 'अभयारण्य',
  power_station: 'विद्युत केंद्र',
  mineral_belt: 'खनिज पट्टा',
  city: 'प्रमुख शहर',
};

interface MaharashtraMapsHubProps {
  language?: 'mr' | 'en';
  darkMode?: boolean;
  onBack: () => void;
}

const DIVISION_STYLE: Record<
  DivisionId,
  {
    fillLight: string;
    fillDark: string;
    activeFillLight: string;
    activeFillDark: string;
    strokeLight: string;
    strokeDark: string;
    dot: string;
  }
> = {
  konkan: {
    fillLight: '#DBEAFE',
    fillDark: '#1E3A5F',
    activeFillLight: '#93C5FD',
    activeFillDark: '#2563EB',
    strokeLight: '#1E40AF',
    strokeDark: '#60A5FA',
    dot: '#2563EB',
  },
  nashik: {
    fillLight: '#FEF3C7',
    fillDark: '#4A3718',
    activeFillLight: '#FDE68A',
    activeFillDark: '#B45309',
    strokeLight: '#B45309',
    strokeDark: '#FBBF24',
    dot: '#D97706',
  },
  pune: {
    fillLight: '#DCFCE7',
    fillDark: '#183D2D',
    activeFillLight: '#86EFAC',
    activeFillDark: '#1F6F50',
    strokeLight: '#15803D',
    strokeDark: '#4ADE80',
    dot: '#16A34A',
  },
  sambhajinagar: {
    fillLight: '#EDE9FE',
    fillDark: '#332559',
    activeFillLight: '#C4B5FD',
    activeFillDark: '#6D28D9',
    strokeLight: '#6D28D9',
    strokeDark: '#A78BFA',
    dot: '#7C3AED',
  },
  amravati: {
    fillLight: '#FCE7F3',
    fillDark: '#4E223A',
    activeFillLight: '#F9A8D4',
    activeFillDark: '#BE185D',
    strokeLight: '#BE185D',
    strokeDark: '#F472B6',
    dot: '#DB2777',
  },
  nagpur: {
    fillLight: '#E0E7FF',
    fillDark: '#232F5C',
    activeFillLight: '#A5B4FC',
    activeFillDark: '#4338CA',
    strokeLight: '#3730A3',
    strokeDark: '#818CF8',
    dot: '#4F46E5',
  },
};

const TO_DEVANAGARI_DIGITS = (val: string | number) =>
  String(val).replace(/[0-9]/g, (d) => '०१२३४५६७८९'[Number(d)]);

function getLayerIcon(id: DepthLayerId) {
  switch (id) {
    case 'districts':
      return <Compass className="h-3.5 w-3.5" />;
    case 'rivers':
      return <Droplets className="h-3.5 w-3.5" />;
    case 'mountains':
      return <Mountain className="h-3.5 w-3.5" />;
    case 'dams':
      return <Layers className="h-3.5 w-3.5" />;
    case 'parks':
      return <Trees className="h-3.5 w-3.5" />;
    case 'power':
      return <Factory className="h-3.5 w-3.5" />;
    case 'minerals':
      return <Gem className="h-3.5 w-3.5" />;
    case 'cities':
      return <Navigation className="h-3.5 w-3.5" />;
  }
}

type UnifiedSearchOption =
  | {
      kind: 'district';
      id: string;
      labelMr: string;
      labelEn: string;
      subMr: string;
      subEn: string;
      keywords: string;
      item: ProjectedDistrictFeature;
    }
  | {
      kind: 'division';
      id: string;
      labelMr: string;
      labelEn: string;
      subMr: string;
      subEn: string;
      keywords: string;
      item: (typeof MH_DIVISIONS)[number];
    }
  | {
      kind: 'geo';
      id: string;
      labelMr: string;
      labelEn: string;
      subMr: string;
      subEn: string;
      keywords: string;
      item: MaharashtraGeoFeature;
    }
  | {
      kind: 'hotspot';
      id: string;
      labelMr: string;
      labelEn: string;
      subMr: string;
      subEn: string;
      keywords: string;
      item: MapHotspotItem;
    };

type CombinedQuizItem =
  | { source: 'river'; data: RiverMapQuizQuestion }
  | { source: 'classic'; data: (typeof MAP_QUIZ_ITEMS)[number] };

function getGeoFeatureCenterLonLat(f: MaharashtraGeoFeature): [number, number] {
  if (f.geometry.type === 'Point') return f.geometry.coordinates;
  const pts = f.geometry.coordinates;
  return pts[Math.floor(pts.length / 2)] || [76.0, 19.5];
}

export function MaharashtraMapsHub({
  language,
  darkMode: propDarkMode,
  onBack,
}: MaharashtraMapsHubProps) {
  const { language: ctxLanguage, darkMode: ctxDarkMode } = useTheme();
  const isMr = (language ?? ctxLanguage) === 'mr';
  const isDark = propDarkMode ?? ctxDarkMode;

  // Multi-toggleable depth layers (districts alone loaded on first mount)
  const [enabledLayers, setEnabledLayers] = useState<Set<DepthLayerId>>(
    () => new Set<DepthLayerId>(['districts'])
  );
  // Tracks the latest focused layer so multi-layer mode shows only active layer + top base labels
  const [primaryActiveLayer, setPrimaryActiveLayer] =
    useState<DepthLayerId>('districts');
  const [riverBasinFilter, setRiverBasinFilter] = useState<RiverBasinId>('all');
  const [geoCollection, setGeoCollection] =
    useState<MaharashtraGeoCollection | null>(null);
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState(false);

  // Selection states
  const [selectedDistrictId, setSelectedDistrictId] = useState<string | null>(null);
  const [selectedDivisionFilter, setSelectedDivisionFilter] =
    useState<DivisionId | null>(null);
  const [selectedHotspotId, setSelectedHotspotId] = useState<string | null>('border-mp');
  const [selectedGeoFeatureId, setSelectedGeoFeatureId] = useState<string | null>(null);
  const [showReviewList, setShowReviewList] = useState(false);

  // Zoom & Pan (viewBox centered inside 840x704)
  const [zoom, setZoom] = useState<number>(1);
  const [panCenter, setPanCenter] = useState<{ x: number; y: number }>({
    x: MAP_VIEWBOX_WIDTH / 2,
    y: MAP_VIEWBOX_HEIGHT / 2,
  });

  // Search
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);

  // Unified Quiz Mode (Districts + Rivers & Sangams)
  const [quizMode, setQuizMode] = useState(false);
  const [quizTrackFilter, setQuizTrackFilter] = useState<'all' | 'rivers_only'>('rivers_only');
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [quizAttempts, setQuizAttempts] = useState(0);
  const [quizAnswerState, setQuizAnswerState] = useState<{
    status: 'correct' | 'wrong';
    pickedLabelMr: string;
    pickedLabelEn: string;
  } | null>(null);
  const [showQuizHint, setShowQuizHint] = useState(false);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const [fontsReady, setFontsReady] = useState<boolean>(
    () => typeof document === 'undefined' || !('fonts' in document)
  );
  const [viewportWidth, setViewportWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );
  const [svgClientWidth, setSvgClientWidth] = useState<number>(() =>
    typeof window !== 'undefined'
      ? window.innerWidth < 640
        ? Math.max(280, window.innerWidth - 56)
        : window.innerWidth < 1024
        ? 680
        : 700
      : 700
  );

  // Wait for Anek Devanagari (weights 500 & 700) before measuring & placing SVG labels
  useEffect(() => {
    if (typeof document === 'undefined' || !('fonts' in document)) {
      setFontsReady(true);
      return;
    }
    let active = true;
    const timer = window.setTimeout(() => {
      if (active) setFontsReady(true);
    }, 1500);
    Promise.allSettled([
      document.fonts.load('500 14px "Anek Devanagari"'),
      document.fonts.load('700 14px "Anek Devanagari"'),
      document.fonts.ready,
    ]).then(() => {
      window.clearTimeout(timer);
      if (active) setFontsReady(true);
    });
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    const updateSizes = () => {
      setViewportWidth(window.innerWidth);
      if (svgRef.current) {
        const w = svgRef.current.getBoundingClientRect().width;
        if (w > 100) setSvgClientWidth(w);
      }
    };
    updateSizes();
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && svgRef.current) {
      ro = new ResizeObserver((entries) => {
        for (const entry of entries) {
          if (entry.contentRect.width > 100) {
            setSvgClientWidth(entry.contentRect.width);
          }
        }
      });
      ro.observe(svgRef.current);
    }
    window.addEventListener('resize', updateSizes);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', updateSizes);
    };
  }, []);
  const dragStateRef = useRef<{
    active: boolean;
    startClientX: number;
    startClientY: number;
    startPanX: number;
    startPanY: number;
    moved: boolean;
  }>({
    active: false,
    startClientX: 0,
    startClientY: 0,
    startPanX: MAP_VIEWBOX_WIDTH / 2,
    startPanY: MAP_VIEWBOX_HEIGHT / 2,
    moved: false,
  });

  // Helper to lazily load unified GeoJSON whenever any extra depth layer, search, or quiz needs it
  const ensureGeoLoaded = async () => {
    if (geoCollection) return geoCollection;
    setGeoLoading(true);
    try {
      const data = await loadMaharashtraGeoFeatures();
      setGeoCollection(data);
      return data;
    } catch {
      setGeoError(true);
      return null;
    } finally {
      setGeoLoading(false);
    }
  };

  useEffect(() => {
    const needsGeo =
      Array.from(enabledLayers).some((l) => l !== 'districts') ||
      searchOpen ||
      quizMode ||
      showReviewList;
    if (needsGeo && !geoCollection && !geoLoading && !geoError) {
      void ensureGeoLoaded();
    }
  }, [enabledLayers, searchOpen, quizMode, showReviewList, geoCollection, geoLoading, geoError]);

  const combinedQuizDeck: CombinedQuizItem[] = useMemo(() => {
    const riverItems: CombinedQuizItem[] = ENHANCED_MAP_QUIZ_ITEMS.map((d) => ({
      source: 'river',
      data: d,
    }));
    if (quizTrackFilter === 'rivers_only') return riverItems;
    const districtItems: CombinedQuizItem[] = MAP_QUIZ_ITEMS.filter(
      (q) => q.layer === 'districts'
    ).map((d) => ({ source: 'classic', data: d }));
    return [...riverItems, ...districtItems];
  }, [quizTrackFilter]);

  const currentQuizEntry = combinedQuizDeck[quizIndex % combinedQuizDeck.length];

  const selectedDistrict = useMemo(
    () => PROJECTED_DISTRICTS.find((d) => d.id === selectedDistrictId) || null,
    [selectedDistrictId]
  );

  const selectedDivision = useMemo(
    () => MH_DIVISIONS.find((d) => d.id === selectedDivisionFilter) || null,
    [selectedDivisionFilter]
  );

  const selectedHotspot = useMemo(
    () => MAP_HOTSPOTS.find((h) => h.id === selectedHotspotId) || null,
    [selectedHotspotId]
  );

  const selectedGeoFeature = useMemo(
    () =>
      geoCollection?.features.find((f) => f.properties.id === selectedGeoFeatureId) ||
      null,
    [geoCollection, selectedGeoFeatureId]
  );

  const borderPins = useMemo(
    () => MAP_HOTSPOTS.filter((h) => h.layer === 'districts'),
    []
  );

  // Active features filtered from unified GeoJSON (only for layers currently toggled ON)
  const visibleGeoFeatures = useMemo(() => {
    if (!geoCollection) return [];
    return geoCollection.features.filter((f) => {
      const layer = f.properties.layer;
      if (!enabledLayers.has(layer)) return false;
      if (layer === 'rivers' && riverBasinFilter !== 'all') {
        // Keep markers belonging to filtered basin, or origin/exit linked to it
        if (f.properties.basin) {
          return f.properties.basin === riverBasinFilter;
        }
        return true;
      }
      return true;
    });
  }, [geoCollection, enabledLayers, riverBasinFilter]);

  const visibleGeoLines = useMemo(
    () => visibleGeoFeatures.filter((f) => f.geometry.type === 'LineString'),
    [visibleGeoFeatures]
  );

  const visibleGeoPoints = useMemo(
    () => visibleGeoFeatures.filter((f) => f.geometry.type === 'Point'),
    [visibleGeoFeatures]
  );

  // Zoom clamping helper
  const clampedPanCenter = (cx: number, cy: number, z: number) => {
    if (z <= 1.01) {
      return { x: MAP_VIEWBOX_WIDTH / 2, y: MAP_VIEWBOX_HEIGHT / 2 };
    }
    const vw = MAP_VIEWBOX_WIDTH / z;
    const vh = MAP_VIEWBOX_HEIGHT / z;
    const minX = vw / 2;
    const maxX = MAP_VIEWBOX_WIDTH - vw / 2;
    const minY = vh / 2;
    const maxY = MAP_VIEWBOX_HEIGHT - vh / 2;
    return {
      x: Math.max(minX, Math.min(maxX, cx)),
      y: Math.max(minY, Math.min(maxY, cy)),
    };
  };

  const adjustZoom = (delta: number) => {
    setZoom((prev) => {
      const next = Math.max(1, Math.min(4.5, Number((prev + delta).toFixed(2))));
      setPanCenter((pc) => clampedPanCenter(pc.x, pc.y, next));
      return next;
    });
  };

  const resetZoom = () => {
    setZoom(1);
    setPanCenter({ x: MAP_VIEWBOX_WIDTH / 2, y: MAP_VIEWBOX_HEIGHT / 2 });
  };

  const focusPoint = (x: number, y: number, targetZoom = 2.2) => {
    const nextZoom = Math.max(zoom, targetZoom);
    setZoom(nextZoom);
    setPanCenter(clampedPanCenter(x, y, nextZoom));
  };

  const focusLonLat = (lon: number, lat: number, targetZoom = 2.2) => {
    const [x, y] = projectLonLat(lon, lat);
    focusPoint(x, y, targetZoom);
  };

  const viewBoxBounds = useMemo(() => {
    const vw = MAP_VIEWBOX_WIDTH / zoom;
    const vh = MAP_VIEWBOX_HEIGHT / zoom;
    const vx = panCenter.x - vw / 2;
    const vy = panCenter.y - vh / 2;
    return { vx, vy, vw, vh };
  }, [zoom, panCenter]);

  const viewBoxStr = useMemo(
    () =>
      `${viewBoxBounds.vx.toFixed(1)} ${viewBoxBounds.vy.toFixed(1)} ${viewBoxBounds.vw.toFixed(
        1
      )} ${viewBoxBounds.vh.toFixed(1)}`,
    [viewBoxBounds]
  );

  // Screen-calibrated SVG scaling (+0.2px margin so toFixed/scrollbar rounding never dips below 13/14px)
  const isPhoneViewport = viewportWidth < 640;
  const minCssPx = isPhoneViewport ? 13.2 : 14.2;
  const svgUnitsPerCssPx =
    viewBoxBounds.vw / Math.max(240, svgClientWidth);

  const toggleLayer = (layer: DepthLayerId) => {
    setEnabledLayers((prev) => {
      const next = new Set(prev);
      if (next.has(layer)) {
        if (next.size > 1) {
          next.delete(layer);
          if (primaryActiveLayer === layer) {
            const fallback = Array.from(next).find((l) => l !== 'districts') ?? 'districts';
            setPrimaryActiveLayer(fallback);
          }
        }
      } else {
        next.add(layer);
        setPrimaryActiveLayer(layer);
      }
      return next;
    });
  };

  const activateSingleStudyPreset = (layer: DepthLayerId) => {
    setSelectedDistrictId(null);
    setSelectedDivisionFilter(null);
    setSelectedHotspotId(null);
    setSelectedGeoFeatureId(null);
    setPrimaryActiveLayer(layer);
    if (layer === 'districts') {
      setEnabledLayers(new Set(['districts']));
      setSelectedHotspotId('border-mp');
      return;
    }
    // Always keep soft district base visible underneath geography layers for clear orientation
    setEnabledLayers(new Set(['districts', layer]));
    void ensureGeoLoaded().then((col) => {
      const first = col?.features.find((f) => f.properties.layer === layer);
      if (first) setSelectedGeoFeatureId(first.properties.id);
    });
  };

  // Search across all 36 Districts, 6 Divisions, and all 126 GeoJSON features
  const allSearchOptions: UnifiedSearchOption[] = useMemo(() => {
    const opts: UnifiedSearchOption[] = [];
    for (const d of PROJECTED_DISTRICTS) {
      opts.push({
        kind: 'district',
        id: d.id,
        labelMr: `${d.nameMr} (जिल्हा)`,
        labelEn: `${d.nameEn} (District)`,
        subMr: d.meta.formedNoteMr,
        subEn: d.meta.formedNoteEn,
        keywords: `${d.nameMr} ${d.nameEn} ${d.aliases.join(' ')} ${d.meta.factMr}`.toLowerCase(),
        item: d,
      });
    }
    for (const div of MH_DIVISIONS) {
      opts.push({
        kind: 'division',
        id: div.id,
        labelMr: div.nameMr,
        labelEn: div.nameEn,
        subMr: `${TO_DEVANAGARI_DIGITS(div.districtsCount)} जिल्हे`,
        subEn: `${div.districtsCount} Districts`,
        keywords: `${div.nameMr} ${div.nameEn} ${div.districtsMr} ${div.districtsEn}`.toLowerCase(),
        item: div,
      });
    }
    if (geoCollection) {
      for (const f of geoCollection.features) {
        const p = f.properties;
        opts.push({
          kind: 'geo',
          id: p.id,
          labelMr: p.nameMr,
          labelEn: p.nameEn,
          subMr: `${p.featureType} • ${p.parent || p.layer}`,
          subEn: `${p.featureType} • ${p.parent || p.layer}`,
          keywords: `${p.nameMr} ${p.nameEn} ${p.parent || ''} ${p.factsMr || ''} ${p.factsEn || ''} ${p.townMr || ''} ${p.townEn || ''} ${p.districtMr || ''}`.toLowerCase(),
          item: f,
        });
      }
    }
    for (const h of borderPins) {
      opts.push({
        kind: 'hotspot',
        id: h.id,
        labelMr: h.titleMr,
        labelEn: h.titleEn,
        subMr: h.badgeMr,
        subEn: h.badgeEn,
        keywords: `${h.titleMr} ${h.titleEn} ${h.badgeMr} ${h.badgeEn}`.toLowerCase(),
        item: h,
      });
    }
    return opts;
  }, [geoCollection, borderPins]);

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return allSearchOptions.filter((o) => o.keywords.includes(q)).slice(0, 12);
  }, [searchQuery, allSearchOptions]);

  const handlePickSearchOption = (opt: UnifiedSearchOption) => {
    setSearchOpen(false);
    setSearchQuery('');
    if (quizMode) setQuizMode(false);

    if (opt.kind === 'district') {
      setEnabledLayers((prev) => new Set(prev).add('districts'));
      setSelectedDivisionFilter(null);
      setSelectedHotspotId(null);
      setSelectedGeoFeatureId(null);
      setSelectedDistrictId(opt.item.id);
      focusPoint(opt.item.centroidX, opt.item.centroidY, 2.25);
    } else if (opt.kind === 'division') {
      setEnabledLayers(new Set(['districts']));
      setSelectedDistrictId(null);
      setSelectedHotspotId(null);
      setSelectedGeoFeatureId(null);
      setSelectedDivisionFilter(opt.item.id);
      const [dx, dy] = projectLonLat(opt.item.labelLonLat[0], opt.item.labelLonLat[1]);
      focusPoint(dx, dy, 1.65);
    } else if (opt.kind === 'geo') {
      const f = opt.item;
      setEnabledLayers((prev) => new Set(prev).add('districts').add(f.properties.layer));
      setPrimaryActiveLayer(f.properties.layer);
      if (f.properties.layer === 'rivers') setRiverBasinFilter('all');
      setSelectedDistrictId(null);
      setSelectedDivisionFilter(null);
      setSelectedHotspotId(null);
      setSelectedGeoFeatureId(f.properties.id);
      const [lon, lat] = getGeoFeatureCenterLonLat(f);
      focusLonLat(lon, lat, 2.25);
    } else {
      setSelectedDistrictId(null);
      setSelectedDivisionFilter(null);
      setSelectedGeoFeatureId(null);
      setSelectedHotspotId(opt.item.id);
      focusPoint(opt.item.x, opt.item.y, 1.85);
    }
  };

  // Quiz setup
  const applyQuizQuestionContext = (entry: CombinedQuizItem) => {
    setQuizAnswerState(null);
    setShowQuizHint(false);
    setSelectedDistrictId(null);
    setSelectedDivisionFilter(null);
    setSelectedHotspotId(null);
    if (entry.source === 'river') {
      const q = entry.data;
      setEnabledLayers(new Set(['districts', ...q.requiredLayers]));
      setRiverBasinFilter(q.basinFilter || 'all');
      if (q.quizKind === 'tributary_parent' && q.targetFeatureId) {
        setSelectedGeoFeatureId(q.targetFeatureId);
        const feat = geoCollection?.features.find(
          (f) => f.properties.id === q.targetFeatureId
        );
        if (feat) {
          const [lo, la] = getGeoFeatureCenterLonLat(feat);
          focusLonLat(lo, la, 1.7);
        } else {
          resetZoom();
        }
      } else {
        setSelectedGeoFeatureId(null);
        resetZoom();
      }
    } else {
      setEnabledLayers(new Set(['districts']));
      setSelectedGeoFeatureId(null);
      resetZoom();
    }
  };

  const startQuizMode = (track: 'all' | 'rivers_only' = quizTrackFilter) => {
    setQuizTrackFilter(track);
    setQuizMode(true);
    setQuizIndex(0);
    setQuizScore(0);
    setQuizAttempts(0);
    void ensureGeoLoaded().then(() => {
      const first: CombinedQuizItem = {
        source: 'river',
        data: ENHANCED_MAP_QUIZ_ITEMS[0],
      };
      applyQuizQuestionContext(first);
    });
  };

  const advanceQuiz = () => {
    const nextIdx = (quizIndex + 1) % combinedQuizDeck.length;
    setQuizIndex(nextIdx);
    applyQuizQuestionContext(combinedQuizDeck[nextIdx]);
  };

  const handleDistrictTap = (dist: ProjectedDistrictFeature) => {
    if (dragStateRef.current.moved) return;
    if (quizMode && currentQuizEntry.source === 'classic') {
      if (quizAnswerState) return;
      const q = currentQuizEntry.data;
      setQuizAttempts((a) => a + 1);
      const isCorrect = q.targetType === 'district' && q.targetId === dist.id;
      if (isCorrect) setQuizScore((s) => s + 1);
      setSelectedDistrictId(isCorrect ? dist.id : q.targetId);
      setQuizAnswerState({
        status: isCorrect ? 'correct' : 'wrong',
        pickedLabelMr: dist.nameMr,
        pickedLabelEn: dist.nameEn,
      });
      return;
    }
    if (quizMode) return;
    setSelectedHotspotId(null);
    setSelectedDivisionFilter(null);
    setSelectedGeoFeatureId(null);
    setSelectedDistrictId(dist.id);
  };

  const handleGeoFeatureTap = (feat: MaharashtraGeoFeature) => {
    if (dragStateRef.current.moved) return;
    if (quizMode && currentQuizEntry.source === 'river') {
      const rq = currentQuizEntry.data;
      if (rq.quizKind !== 'tap_feature' || quizAnswerState) return;
      setQuizAttempts((a) => a + 1);
      const isCorrect = rq.targetFeatureId === feat.properties.id;
      if (isCorrect) setQuizScore((s) => s + 1);
      setSelectedGeoFeatureId(isCorrect ? feat.properties.id : rq.targetFeatureId || null);
      setQuizAnswerState({
        status: isCorrect ? 'correct' : 'wrong',
        pickedLabelMr: feat.properties.nameMr,
        pickedLabelEn: feat.properties.nameEn,
      });
      return;
    }
    setSelectedDistrictId(null);
    setSelectedDivisionFilter(null);
    setSelectedHotspotId(null);
    setSelectedGeoFeatureId(feat.properties.id);
  };

  const handleTributaryChoiceAnswer = (choice: {
    id: string;
    labelMr: string;
    labelEn: string;
  }) => {
    if (!quizMode || currentQuizEntry.source !== 'river' || quizAnswerState) return;
    const rq = currentQuizEntry.data;
    if (rq.quizKind !== 'tributary_parent') return;
    setQuizAttempts((a) => a + 1);
    const isCorrect = choice.id === rq.correctParentId;
    if (isCorrect) setQuizScore((s) => s + 1);
    if (rq.correctParentId) setSelectedGeoFeatureId(rq.correctParentId);
    setQuizAnswerState({
      status: isCorrect ? 'correct' : 'wrong',
      pickedLabelMr: choice.labelMr,
      pickedLabelEn: choice.labelEn,
    });
  };

  // Drag-to-pan handlers
  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    dragStateRef.current.moved = false;
    if (zoom <= 1.02) return;
    dragStateRef.current = {
      active: true,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startPanX: panCenter.x,
      startPanY: panCenter.y,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragStateRef.current.active || zoom <= 1.02 || !svgRef.current) return;
    const dxPx = e.clientX - dragStateRef.current.startClientX;
    const dyPx = e.clientY - dragStateRef.current.startClientY;
    if (Math.abs(dxPx) > 6 || Math.abs(dyPx) > 6) {
      dragStateRef.current.moved = true;
    }
    if (!dragStateRef.current.moved) return;

    const rect = svgRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const vw = MAP_VIEWBOX_WIDTH / zoom;
    const vh = MAP_VIEWBOX_HEIGHT / zoom;
    const dxSvg = (dxPx / rect.width) * vw;
    const dySvg = (dyPx / rect.height) * vh;

    setPanCenter(
      clampedPanCenter(
        dragStateRef.current.startPanX - dxSvg,
        dragStateRef.current.startPanY - dySvg,
        zoom
      )
    );
  };

  const handlePointerUp = () => {
    dragStateRef.current.active = false;
    window.setTimeout(() => {
      dragStateRef.current.moved = false;
    }, 30);
  };

  // Visual pin scale proportional to CSS pixel size (never too tiny on 390px phones)
  const pinScale = Math.max(1 / Math.sqrt(zoom), svgUnitsPerCssPx * 0.85);

  // Quiz rule: hide river & confluence labels during tap_feature river quizzes so user identifies unlabelled features
  const hideRiverLabelsForQuiz =
    quizMode &&
    currentQuizEntry.source === 'river' &&
    currentQuizEntry.data.quizKind === 'tap_feature' &&
    !quizAnswerState;

  // Unified collision-free label placement engine (>=13px phone, >=14px desktop, Anek Devanagari measured after font load)
  const { placedLabelsList, hiddenLabelCount } = useMemo(() => {
    if (!fontsReady) {
      return { placedLabelsList: [], hiddenLabelCount: 0 };
    }
    const cands: LabelCandidate[] = [];
    const markerBoxes: Box[] = [];
    const nonDistrictLayers = Array.from(enabledLayers).filter((l) => l !== 'districts');
    const hasDepthOverlays = nonDistrictLayers.length > 0;
    const focusedLayer: DepthLayerId =
      hasDepthOverlays && enabledLayers.has(primaryActiveLayer) && primaryActiveLayer !== 'districts'
        ? primaryActiveLayer
        : nonDistrictLayers[0] ?? 'districts';

    // Screen-pixel font sizing scaled gently with zoom & never below 13px (phone) / 14px (desktop)
    const primaryCssPx = Math.max(
      minCssPx,
      Math.min(18, (isPhoneViewport ? 13.5 : 14.5) + (zoom - 1) * 0.9)
    );
    const secondaryCssPx = Math.max(
      minCssPx,
      Math.min(16, minCssPx + (zoom - 1) * 0.65)
    );

    // 0. Context State & Sea labels routed through collision detection too so zero overlap at any viewport!
    const contextAnchors: Array<{ id: string; lonLat: [number, number]; mr: string; en: string }> = [
      { id: 'ctx-mp', lonLat: [76.8, 22.02], mr: '▲ मध्य प्रदेश', en: '▲ MADHYA PRADESH' },
      { id: 'ctx-gj', lonLat: [72.92, 21.15], mr: '↖ गुजरात', en: '↖ GUJARAT' },
      { id: 'ctx-cg', lonLat: [80.72, 20.38], mr: 'छत्तीसगड ▶', en: 'CG ▶' },
      { id: 'ctx-tg', lonLat: [78.9, 18.65], mr: 'तेलंगणा ↘', en: 'TELANGANA ↘' },
      { id: 'ctx-ka', lonLat: [75.6, 16.05], mr: '▼ कर्नाटक', en: '▼ KARNATAKA' },
      { id: 'ctx-sea', lonLat: [72.78, 17.75], mr: 'अरबी समुद्र', en: 'ARABIAN SEA' },
    ];
    for (const ctx of contextAnchors) {
      const [cx, cy] = projectLonLat(ctx.lonLat[0], ctx.lonLat[1]);
      cands.push({
        id: ctx.id,
        anchorX: cx,
        anchorY: cy,
        text: isMr ? ctx.mr : ctx.en,
        priority: 1.15,
        minZoom: 1,
        cssFontPx: minCssPx,
        preferredDir: 'center',
        compact: true,
      });
    }

    // Reserve compass rose area top-right so labels never enter it
    const fixedObstacles: Box[] = [
      {
        x1: MAP_VIEWBOX_WIDTH - 68,
        y1: 16,
        x2: MAP_VIEWBOX_WIDTH - 16,
        y2: 68,
      },
    ];

    // 1. Highest-priority base labels: Divisions in overview, or Districts when zoomed in
    if (enabledLayers.has('districts') && zoom < 1.55 && !hasDepthOverlays) {
      for (const div of MH_DIVISIONS) {
        const [dx, dy] = projectLonLat(div.labelLonLat[0], div.labelLonLat[1]);
        cands.push({
          id: `div-${div.id}`,
          anchorX: dx,
          anchorY: dy,
          text: isMr ? div.nameMr.replace(' विभाग', '').replace(' (पश्चिम विदर्भ)', '').replace(' (पूर्व विदर्भ)', '').replace(' (मराठवाडा)', '') : div.nameEn.replace(' Division', ''),
          priority: 1.05,
          minZoom: 1,
          cssFontPx: primaryCssPx,
          fontWeight: 700,
          preferredDir: 'center',
        });
      }
    }

    const distMinZoom = hasDepthOverlays ? 1.95 : 1.55;
    if (enabledLayers.has('districts') && !hideRiverLabelsForQuiz) {
      for (const dist of PROJECTED_DISTRICTS) {
        const isSel = selectedDistrictId === dist.id;
        cands.push({
          id: `dist-${dist.id}`,
          anchorX: dist.centroidX,
          anchorY: dist.centroidY,
          text: isMr ? dist.nameMr : dist.nameEn,
          priority: isSel ? 0 : 2.6,
          minZoom: isSel ? 1 : distMinZoom,
          cssFontPx: isSel ? primaryCssPx : secondaryCssPx,
          fontWeight: isSel ? 700 : 500,
          preferredDir: 'center',
          allowLeaderLine: true,
        });
      }
    }

    // 2. Border summary pins ONLY in pure Districts overview & desktop/tablet (skip clutter at 390px)
    if (enabledLayers.has('districts') && !hasDepthOverlays && !quizMode && !isPhoneViewport) {
      for (const bp of borderPins) {
        cands.push({
          id: `bp-${bp.id}`,
          anchorX: bp.x,
          anchorY: bp.y,
          text: isMr ? bp.badgeMr : bp.badgeEn,
          priority: selectedHotspotId === bp.id ? 0 : 1.8,
          minZoom: 1,
          cssFontPx: secondaryCssPx,
          allowLeaderLine: true,
          compact: true,
        });
      }
    }

    // 3. Reserve dot/marker exclusion zones & add Point labels for active layer + Priority-1 base landmarks
    const markRad = 6 * svgUnitsPerCssPx;
    for (const feat of visibleGeoPoints) {
      if (feat.geometry.type !== 'Point') continue;
      const p = feat.properties;
      const [px, py] = projectLonLat(feat.geometry.coordinates[0], feat.geometry.coordinates[1]);
      markerBoxes.push({ x1: px - markRad, y1: py - markRad, x2: px + markRad, y2: py + markRad });

      if (hideRiverLabelsForQuiz && p.layer === 'rivers') continue;
      const isSel = selectedGeoFeatureId === p.id;
      const isActiveLayer = p.layer === focusedLayer;
      // Layer clutter control: when multiple overlays are ON, suppress secondary-layer non-priority-1 labels
      if (!isSel && nonDistrictLayers.length > 1 && !isActiveLayer && p.priority > 1) {
        continue;
      }

      const text =
        (isMr ? p.shortLabelMr || p.nameMr : p.shortLabelEn || p.nameEn) || p.nameEn;
      cands.push({
        id: `pt-${p.id}`,
        anchorX: px,
        anchorY: py,
        text,
        priority: isSel ? 0 : p.priority + (isActiveLayer ? 0 : 0.4),
        minZoom: isSel ? 1 : p.minZoom,
        cssFontPx: p.priority === 1 ? primaryCssPx : secondaryCssPx,
        fontWeight: isSel || p.priority === 1 ? 700 : 500,
        allowLeaderLine: true,
        compact: true,
      });
    }

    // 4. River & Mountain Range Line labels: intact tangent-rotated Devanagari text (ZERO `<textPath>` glyph splitting!)
    if (!hideRiverLabelsForQuiz) {
      for (const f of visibleGeoLines) {
        if (f.geometry.type !== 'LineString' || f.geometry.coordinates.length < 2) continue;
        const p = f.properties;
        const isSel = selectedGeoFeatureId === p.id;
        const isActiveLayer = p.layer === focusedLayer;
        if (!isSel && nonDistrictLayers.length > 1 && !isActiveLayer && p.priority > 1) {
          continue;
        }
        const pts = f.geometry.coordinates.map(([lo, la]) => projectLonLat(lo, la));
        const guide = computePathLabelPlacement(pts, svgUnitsPerCssPx);
        const text =
          (isMr ? p.shortLabelMr || p.nameMr : p.shortLabelEn || p.nameEn) || p.nameEn;

        cands.push({
          id: `lpt-${p.id}`,
          anchorX: guide.midX,
          anchorY: guide.midY,
          text,
          priority: isSel ? 0 : (p.tier === 'main' || p.id === 'range-sahyadri' ? 0.95 : p.priority) + (isActiveLayer ? 0 : 0.45),
          minZoom: isSel ? 1 : p.minZoom,
          cssFontPx: p.tier === 'main' || p.layer === 'mountains' ? primaryCssPx : secondaryCssPx,
          fontWeight: isSel || p.tier === 'main' || p.id === 'range-sahyadri' ? 700 : 500,
          angleDeg: guide.arcLengthSvg * zoom >= 48 ? guide.angleDeg : 0,
          offsetX: guide.normalOffsetX,
          offsetY: guide.normalOffsetY,
          allowLeaderLine: false,
          compact: true,
        });
      }
    }

    const { placed, hiddenCount } = resolveLabelCollisions(
      cands,
      zoom,
      svgUnitsPerCssPx,
      viewBoxBounds,
      fixedObstacles,
      markerBoxes,
      isPhoneViewport && zoom < 1.5 ? 16 : 24
    );

    return {
      placedLabelsList: placed,
      hiddenLabelCount: hiddenCount,
    };
  }, [
    fontsReady,
    enabledLayers,
    primaryActiveLayer,
    zoom,
    isPhoneViewport,
    minCssPx,
    svgUnitsPerCssPx,
    viewBoxBounds,
    isMr,
    hideRiverLabelsForQuiz,
    selectedDistrictId,
    selectedHotspotId,
    selectedGeoFeatureId,
    quizMode,
    borderPins,
    visibleGeoPoints,
    visibleGeoLines,
  ]);

  return (
    <main className="font-anek-map mx-auto max-w-7xl space-y-4 px-4 py-4 pb-24 sm:px-6 sm:py-6 lg:pb-8">
      {/* Header + Search + Toggleable Layers */}
      <section className="paper-card rounded-2xl p-4 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onBack}
                data-testid="maps-back-btn"
                className="threeui-tideform-btn inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span className={isMr ? 'font-marathi' : ''}>
                  {isMr ? 'डॅशबोर्डवर परत जा' : 'Back to Dashboard'}
                </span>
              </button>
              <span className="inline-flex items-center gap-1 rounded-lg border border-[#1F6F50]/35 bg-[#1F6F50]/10 px-2.5 py-1 text-[11px] font-bold text-[#1F6F50] dark:border-[#346751]/50 dark:bg-[#346751]/25 dark:text-[#A7F3D0]">
                <Layers className="h-3 w-3" />
                {isMr ? 'अधिकृत ३६ जिल्हे + OSM GeoJSON' : '36 Districts + OSM GeoJSON'}
              </span>
              {geoLoading && (
                <span className="rounded-lg bg-[#002B5B]/10 px-2 py-0.5 text-[11px] font-bold text-[#002B5B] dark:text-[#ECDBBA]">
                  {isMr ? 'GeoJSON लोड होत आहे...' : 'Loading GeoJSON...'}
                </span>
              )}
            </div>
            <h1
              className={`pt-1 text-lg font-bold tracking-tight text-[#002B5B] dark:text-[#ECDBBA] sm:text-2xl ${
                isMr ? 'font-marathi' : 'font-display'
              }`}
            >
              {isMr
                ? 'महाराष्ट्र भूगोल संवादात्मक नकाशा व नदीप्रणाली'
                : 'Maharashtra Interactive Map, Rivers & Ranges'}
            </h1>
            <p
              className={`text-xs text-[#57534E] dark:text-[#A89F91] sm:text-sm ${
                isMr ? 'font-marathi' : ''
              }`}
            >
              {isMr
                ? '३६ जिल्हे, नदीखोरी (उपनद्या व संगम), डोंगररांगा, घाट, धरणे, उद्याने, वीज केंद्रे, खनिजे व शहरे — झूमनुसार स्पष्ट नावे.'
                : 'Districts, river basins (tributaries & sangams), mountain ranges, ghats, dams, parks, power stations & minerals with zero-overlap labels.'}
            </p>
          </div>

          <button
            type="button"
            data-testid="map-quiz-toggle-btn"
            onClick={() => {
              if (quizMode) {
                setQuizMode(false);
                setRiverBasinFilter('all');
              } else {
                startQuizMode('rivers_only');
              }
            }}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
              quizMode
                ? 'border-2 border-[#EA5455] bg-[#EA5455] text-white shadow-sm dark:border-[#C84B31] dark:bg-[#C84B31]'
                : 'threeui-keycap-crimson'
            } ${isMr ? 'font-marathi' : ''}`}
          >
            <Award className="h-4 w-4" />
            <span>
              {quizMode
                ? isMr
                  ? 'अभ्यास मोडवर परत जा'
                  : 'Exit Quiz Mode'
                : isMr
                ? 'नदी–संगम व नकाशा सराव (Quiz)'
                : 'River & Map Quiz Mode'}
            </span>
          </button>
        </div>

        {/* Quiz Banner */}
        {quizMode && currentQuizEntry && (
          <div
            data-testid="map-quiz-banner"
            className="mt-4 rounded-2xl border-2 border-[#002B5B]/25 bg-[#F9F5EB] p-4 dark:border-[#C84B31]/55 dark:bg-[#1B1B1B]"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-lg bg-[#002B5B] px-2.5 py-1 text-[11px] font-bold text-[#F9F5EB] dark:bg-[#C84B31] ${
                    isMr ? 'font-marathi' : 'font-mono-tabular'
                  }`}
                >
                  {isMr
                    ? `प्रश्न ${TO_DEVANAGARI_DIGITS(quizIndex + 1)} / ${TO_DEVANAGARI_DIGITS(combinedQuizDeck.length)}`
                    : `Question ${quizIndex + 1} / ${combinedQuizDeck.length}`}
                </span>
                <button
                  type="button"
                  onClick={() => startQuizMode('rivers_only')}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                    quizTrackFilter === 'rivers_only'
                      ? 'bg-[#1D4ED8] text-white'
                      : 'border border-[#E4DCCF] bg-white text-[#002B5B] dark:border-[#3A3A3A] dark:bg-[#222222] dark:text-[#ECDBBA]'
                  }`}
                >
                  {isMr ? 'नद्या व संगम सराव' : 'Rivers & Sangams'}
                </button>
                <button
                  type="button"
                  onClick={() => startQuizMode('all')}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                    quizTrackFilter === 'all'
                      ? 'bg-[#1D4ED8] text-white'
                      : 'border border-[#E4DCCF] bg-white text-[#002B5B] dark:border-[#3A3A3A] dark:bg-[#222222] dark:text-[#ECDBBA]'
                  }`}
                >
                  {isMr ? 'जिल्हे + नद्या सर्व' : 'All (Districts + Rivers)'}
                </button>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono-tabular rounded-lg border border-[#1F6F50]/40 bg-[#1F6F50]/10 px-2.5 py-1 text-xs font-bold text-[#1F6F50] dark:border-[#346751] dark:bg-[#346751]/25 dark:text-[#A7F3D0]">
                  {isMr
                    ? `गुण: ${TO_DEVANAGARI_DIGITS(quizScore)}/${TO_DEVANAGARI_DIGITS(quizAttempts)}`
                    : `Score: ${quizScore}/${quizAttempts}`}
                </span>
                <button
                  type="button"
                  onClick={() => setShowQuizHint((v) => !v)}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#E4DCCF] bg-white px-2.5 py-1 text-[11px] font-bold text-[#002B5B] hover:border-[#002B5B] dark:border-[#3A3A3A] dark:bg-[#222222] dark:text-[#ECDBBA]"
                >
                  <HelpCircle className="h-3.5 w-3.5 text-[#D97706]" />
                  <span>{isMr ? 'इशारा (Hint)' : 'Hint'}</span>
                </button>
              </div>
            </div>

            <p
              className={`mt-2.5 text-sm font-bold text-[#002B5B] dark:text-[#ECDBBA] sm:text-base ${
                isMr ? 'font-marathi' : ''
              }`}
            >
              {isMr ? currentQuizEntry.data.promptMr : currentQuizEntry.data.promptEn}
            </p>

            {/* Tributary parent choices when quizKind === 'tributary_parent' */}
            {currentQuizEntry.source === 'river' &&
              currentQuizEntry.data.quizKind === 'tributary_parent' &&
              currentQuizEntry.data.parentChoices && (
                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {currentQuizEntry.data.parentChoices.map((ch) => (
                    <button
                      key={ch.id}
                      type="button"
                      disabled={Boolean(quizAnswerState)}
                      onClick={() => handleTributaryChoiceAnswer(ch)}
                      className={`min-h-[42px] rounded-xl border px-3 py-2 text-xs font-bold transition ${
                        isMr ? 'font-marathi' : ''
                      } ${
                        quizAnswerState && ch.id === currentQuizEntry.data.correctParentId
                          ? 'border-[#1F6F50] bg-[#1F6F50] text-white'
                          : 'border-[#E4DCCF] bg-white text-[#002B5B] hover:border-[#002B5B] dark:border-[#3A3A3A] dark:bg-[#222222] dark:text-[#ECDBBA]'
                      }`}
                    >
                      {isMr ? ch.labelMr : ch.labelEn}
                    </button>
                  ))}
                </div>
              )}

            {showQuizHint && (
              <p
                className={`mt-1.5 text-xs font-semibold text-[#D97706] dark:text-[#FBBF24] ${
                  isMr ? 'font-marathi' : ''
                }`}
              >
                {isMr
                  ? `इशारा: ${currentQuizEntry.data.hintMr}`
                  : `Hint: ${currentQuizEntry.data.hintEn}`}
              </p>
            )}

            {quizAnswerState && (
              <div
                className={`mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3 ${
                  quizAnswerState.status === 'correct'
                    ? 'border-[#1F6F50] bg-[#1F6F50]/10 dark:border-[#346751] dark:bg-[#346751]/25'
                    : 'border-[#EA5455] bg-[#EA5455]/10 dark:border-[#C84B31] dark:bg-[#C84B31]/20'
                }`}
              >
                <div className="space-y-1 text-xs sm:text-sm">
                  <div
                    className={`flex items-center gap-1.5 font-bold ${
                      quizAnswerState.status === 'correct'
                        ? 'text-[#1F6F50] dark:text-[#A7F3D0]'
                        : 'text-[#B91C1C] dark:text-[#FCA5A5]'
                    } ${isMr ? 'font-marathi' : ''}`}
                  >
                    {quizAnswerState.status === 'correct' ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                    ) : (
                      <XCircle className="h-4 w-4 shrink-0" />
                    )}
                    <span>
                      {quizAnswerState.status === 'correct'
                        ? isMr
                          ? `अचूक! (${quizAnswerState.pickedLabelMr})`
                          : `Correct! (${quizAnswerState.pickedLabelEn})`
                        : isMr
                        ? `चुकीचे निवडले: ${quizAnswerState.pickedLabelMr}`
                        : `Picked ${quizAnswerState.pickedLabelEn}`}
                    </span>
                  </div>
                  <p
                    className={`text-xs text-[#002B5B] dark:text-[#ECDBBA] ${
                      isMr ? 'font-marathi' : ''
                    }`}
                  >
                    {isMr
                      ? currentQuizEntry.data.explainMr
                      : currentQuizEntry.data.explainEn}
                  </p>
                </div>

                <button
                  type="button"
                  data-testid="map-quiz-next-btn"
                  onClick={advanceQuiz}
                  className="threeui-keycap-crimson inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold"
                >
                  <span>{isMr ? 'पुढील प्रश्न →' : 'Next Question →'}</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Search + Quick Jump Bar */}
        <div className="relative mt-4">
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#57534E] dark:text-[#A89F91]" />
            <input
              type="text"
              data-testid="map-search-input"
              value={searchQuery}
              onFocus={() => setSearchOpen(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchOpen(true);
              }}
              placeholder={
                isMr
                  ? 'नदी, संगम (कराड, टोका), डोंगररांग, घाट, धरण, उद्यान, वीज केंद्र किंवा जिल्हा शोधा...'
                  : 'Search river, sangam, range, ghat, dam, park, power station, city or district...'
              }
              className={`min-h-[44px] w-full rounded-xl border border-[#E4DCCF] bg-[#F9F5EB] py-2.5 pl-10 pr-10 text-sm text-[#002B5B] placeholder:text-[#57534E]/75 focus:border-[#002B5B] focus:outline-none dark:border-[#3A3A3A] dark:bg-[#161616] dark:text-[#ECDBBA] dark:placeholder:text-[#A89F91]/70 dark:focus:border-[#C84B31] ${
                isMr ? 'font-marathi' : ''
              }`}
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setSearchQuery('');
                  setSearchOpen(false);
                }}
                className="absolute right-2.5 inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#57534E] hover:bg-black/5 dark:text-[#A89F91] dark:hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {searchOpen && searchMatches.length > 0 && (
            <div
              data-testid="map-search-results"
              className="absolute z-40 mt-1.5 max-h-72 w-full overflow-y-auto rounded-2xl border border-[#E4DCCF] bg-white p-1.5 shadow-xl dark:border-[#3A3A3A] dark:bg-[#1F1F1F]"
            >
              {searchMatches.map((opt) => (
                <button
                  key={`${opt.kind}-${opt.id}`}
                  type="button"
                  onClick={() => handlePickSearchOption(opt)}
                  className="flex w-full items-start justify-between gap-2 rounded-xl px-3 py-2.5 text-left hover:bg-[#F9F5EB] dark:hover:bg-[#2A2A2A]"
                >
                  <div>
                    <div
                      className={`text-xs font-bold text-[#002B5B] dark:text-[#ECDBBA] sm:text-sm ${
                        isMr ? 'font-marathi' : ''
                      }`}
                    >
                      {isMr ? opt.labelMr : opt.labelEn}
                    </div>
                    <div
                      className={`text-[11px] text-[#57534E] dark:text-[#A89F91] ${
                        isMr ? 'font-marathi' : ''
                      }`}
                    >
                      {isMr ? opt.subMr : opt.subEn}
                    </div>
                  </div>
                  <span className="shrink-0 rounded bg-[#002B5B]/10 px-2 py-0.5 text-[10px] font-bold uppercase text-[#002B5B] dark:bg-[#ECDBBA]/15 dark:text-[#ECDBBA]">
                    {opt.kind}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Depth Layer Toggles (Lazy-loaded, Multi-combinable) */}
        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold text-[#57534E] dark:text-[#A89F91]">
            <span className={isMr ? 'font-marathi' : ''}>
              {isMr
                ? 'थर निवडा (एकापेक्षा जास्त थर एकत्र सुरू करू शकता):'
                : 'Toggle Map Layers (combine any layers on demand):'}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">
            {DEPTH_LAYER_META.map((tab) => {
              const active = enabledLayers.has(tab.id);
              return (
                <button
                  key={tab.id}
                  type="button"
                  data-testid={`layer-toggle-${tab.id}`}
                  onClick={() => toggleLayer(tab.id)}
                  onDoubleClick={() => activateSingleStudyPreset(tab.id)}
                  className={`flex min-h-[48px] flex-col items-start justify-between rounded-xl border p-2 text-left transition ${
                    active
                      ? 'border-[#002B5B] bg-[#002B5B] text-[#F9F5EB] shadow-sm dark:border-[#C84B31] dark:bg-[#C84B31] dark:text-white'
                      : 'border-[#E4DCCF] bg-[#F9F5EB]/70 text-[#002B5B] hover:border-[#002B5B]/50 dark:border-[#333333] dark:bg-[#1B1B1B] dark:text-[#ECDBBA]'
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span className={active ? 'text-[#FDE68A]' : 'text-[#EA5455] dark:text-[#F28B82]'}>
                      {getLayerIcon(tab.id)}
                    </span>
                    <span className="text-[10px] font-bold opacity-80">
                      {active ? 'ON' : 'OFF'}
                    </span>
                  </div>
                  <span
                    className={`mt-1 line-clamp-2 text-[11px] font-bold leading-tight ${
                      isMr ? 'font-marathi' : ''
                    }`}
                  >
                    {isMr ? tab.labelMr : tab.labelEn}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Basin Filter & Legend when Rivers layer is ON */}
        {enabledLayers.has('rivers') && (
          <div className="mt-3 space-y-2 rounded-xl border border-[#1D4ED8]/25 bg-[#1D4ED8]/[0.05] px-3 py-2.5 dark:border-[#3B82F6]/30 dark:bg-[#1D4ED8]/10">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-bold text-[#002B5B] dark:text-[#ECDBBA]">
                {isMr ? 'नदी खोरे:' : 'Basin:'}
              </span>
              {RIVER_BASIN_FILTERS.map((b) => {
                const active = riverBasinFilter === b.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    data-testid={`basin-filter-${b.id}`}
                    onClick={() => setRiverBasinFilter(b.id)}
                    className={`min-h-[30px] rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                      isMr ? 'font-marathi' : ''
                    } ${
                      active
                        ? 'bg-[#1D4ED8] text-white shadow-sm'
                        : 'border border-[#E4DCCF] bg-white text-[#002B5B] dark:border-[#333333] dark:bg-[#1B1B1B] dark:text-[#ECDBBA]'
                    }`}
                  >
                    {isMr ? b.labelMr : b.labelEn}
                  </button>
                );
              })}
            </div>
            {/* River Map Legend */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[#57534E] dark:text-[#A89F91]">
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-1 w-5 rounded bg-[#1E40AF]" />
                <span>{isMr ? 'मुख्य नदी (गडद)' : 'Main River (darker)'}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-0.5 w-5 rounded bg-[#60A5FA]" />
                <span>{isMr ? 'उपनदी (फिकट)' : 'Tributary (lighter)'}</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="inline-block h-2.5 w-2.5 rounded-full border border-white bg-[#2563EB]" />
                <span>{isMr ? 'संगम (Sangam)' : 'Confluence (Sangam)'}</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="text-[#16A34A]">▲</span>
                <span>{isMr ? 'उगम' : 'Origin'}</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="text-[#EA5455]">◆</span>
                <span>{isMr ? 'मुख / राज्याबाहेर' : 'Mouth / Exit'}</span>
              </span>
              <span className="font-mono-tabular">→ {isMr ? 'प्रवाह दिशा' : 'Flow dir'}</span>
            </div>
          </div>
        )}
      </section>

      {/* Main Split: Interactive SVG Map (7 cols) + Inspector (5 cols) */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Map Canvas Card */}
        <div className="paper-card relative rounded-2xl p-3 sm:p-4 lg:col-span-7">
          {/* Toolbar: Zoom, Crowd Region Quick Focus, Reset */}
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                data-testid="zoom-preset-all"
                onClick={resetZoom}
                className="min-h-[44px] sm:min-h-[36px] rounded-lg border border-[#E4DCCF] bg-[#F9F5EB] px-2.5 py-1 text-xs font-bold text-[#002B5B] hover:border-[#002B5B] dark:border-[#3A3A3A] dark:bg-[#1B1B1B] dark:text-[#ECDBBA]"
              >
                {isMr ? 'महाराष्ट्र' : 'Full MH'}
              </button>
              <button
                type="button"
                data-testid="zoom-preset-pune"
                onClick={() => focusLonLat(73.856, 18.52, 2.4)}
                className="min-h-[44px] sm:min-h-[36px] rounded-lg border border-[#E4DCCF] bg-[#F9F5EB] px-2.5 py-1 text-xs font-bold text-[#002B5B] hover:border-[#002B5B] dark:border-[#3A3A3A] dark:bg-[#1B1B1B] dark:text-[#ECDBBA]"
              >
                {isMr ? 'पुणे झूम' : 'Pune'}
              </button>
              <button
                type="button"
                data-testid="zoom-preset-mumbai"
                onClick={() => focusLonLat(73.15, 19.2, 2.6)}
                className="min-h-[44px] sm:min-h-[36px] rounded-lg border border-[#E4DCCF] bg-[#F9F5EB] px-2.5 py-1 text-xs font-bold text-[#002B5B] hover:border-[#002B5B] dark:border-[#3A3A3A] dark:bg-[#1B1B1B] dark:text-[#ECDBBA]"
              >
                {isMr ? 'मुंबई–ठाणे' : 'Mumbai–Thane'}
              </button>
              <button
                type="button"
                data-testid="zoom-preset-nashik"
                onClick={() => focusLonLat(73.82, 20.15, 2.35)}
                className="min-h-[44px] sm:min-h-[36px] rounded-lg border border-[#E4DCCF] bg-[#F9F5EB] px-2.5 py-1 text-xs font-bold text-[#002B5B] hover:border-[#002B5B] dark:border-[#3A3A3A] dark:bg-[#1B1B1B] dark:text-[#ECDBBA]"
              >
                {isMr ? 'नाशिक' : 'Nashik'}
              </button>
              <button
                type="button"
                data-testid="zoom-preset-kolhapur"
                onClick={() => focusLonLat(74.35, 16.95, 2.45)}
                className="min-h-[44px] sm:min-h-[36px] rounded-lg border border-[#E4DCCF] bg-[#F9F5EB] px-2.5 py-1 text-xs font-bold text-[#002B5B] hover:border-[#002B5B] dark:border-[#3A3A3A] dark:bg-[#1B1B1B] dark:text-[#ECDBBA]"
              >
                {isMr ? 'कोल्हापूर–सांगली' : 'Kolhapur–Sangli'}
              </button>
              <button
                type="button"
                data-testid="zoom-preset-vidarbha"
                onClick={() => focusLonLat(79.15, 20.35, 2.15)}
                className="min-h-[44px] sm:min-h-[36px] rounded-lg border border-[#E4DCCF] bg-[#F9F5EB] px-2.5 py-1 text-xs font-bold text-[#002B5B] hover:border-[#002B5B] dark:border-[#3A3A3A] dark:bg-[#1B1B1B] dark:text-[#ECDBBA]"
              >
                {isMr ? 'विदर्भ नद्या' : 'Vidarbha Rivers'}
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              {hiddenLabelCount > 0 && (
                <span className="hidden rounded-md bg-amber-500/15 px-2 py-1 text-[11px] font-bold text-amber-800 dark:text-amber-300 sm:inline">
                  {isMr
                    ? `झूम करा (+${TO_DEVANAGARI_DIGITS(hiddenLabelCount)} नावे)`
                    : `Zoom in (+${hiddenLabelCount} labels)`}
                </span>
              )}
              <button
                type="button"
                onClick={() => adjustZoom(-0.4)}
                disabled={zoom <= 1}
                aria-label="Zoom out"
                className="inline-flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center rounded-xl border border-[#E4DCCF] bg-[#F9F5EB] text-[#002B5B] disabled:opacity-40 dark:border-[#3A3A3A] dark:bg-[#1B1B1B] dark:text-[#ECDBBA]"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <span className="font-mono-tabular min-w-[44px] text-center text-xs font-bold text-[#002B5B] dark:text-[#ECDBBA]">
                {zoom.toFixed(1)}x
              </span>
              <button
                type="button"
                onClick={() => adjustZoom(0.45)}
                disabled={zoom >= 4.5}
                aria-label="Zoom in"
                className="inline-flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center rounded-xl border border-[#E4DCCF] bg-[#F9F5EB] text-[#002B5B] disabled:opacity-40 dark:border-[#3A3A3A] dark:bg-[#1B1B1B] dark:text-[#ECDBBA]"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={resetZoom}
                className="inline-flex h-11 sm:h-9 items-center gap-1 rounded-xl border border-[#E4DCCF] bg-[#F9F5EB] px-2.5 text-xs font-bold text-[#002B5B] dark:border-[#3A3A3A] dark:bg-[#1B1B1B] dark:text-[#ECDBBA]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{isMr ? 'मूळ' : 'Reset'}</span>
              </button>
            </div>
          </div>

          {/* 6 Divisions Quick Pills (when Districts enabled) */}
          {enabledLayers.has('districts') && (
            <div className="mb-2.5 flex flex-wrap gap-1.5">
              {MH_DIVISIONS.map((div) => {
                const st = DIVISION_STYLE[div.id];
                const active = selectedDivisionFilter === div.id;
                return (
                  <button
                    key={div.id}
                    type="button"
                    onClick={() => {
                      setSelectedDistrictId(null);
                      setSelectedHotspotId(null);
                      setSelectedGeoFeatureId(null);
                      setSelectedDivisionFilter(active ? null : div.id);
                    }}
                    className={`inline-flex min-h-[30px] items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold transition ${
                      isMr ? 'font-marathi' : ''
                    } ${
                      active
                        ? 'border-[#002B5B] bg-[#002B5B] text-[#F9F5EB] dark:border-[#C84B31] dark:bg-[#C84B31] dark:text-white'
                        : 'border-[#E4DCCF] bg-[#F9F5EB] text-[#002B5B] dark:border-[#3A3A3A] dark:bg-[#1B1B1B] dark:text-[#ECDBBA]'
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: st.dot }}
                    />
                    <span>{isMr ? div.nameMr.replace(' विभाग', '') : div.nameEn.replace(' Division', '')}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* SVG Geographic Canvas + Fixed Compass Rose */}
          <div className="relative">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-2.5 top-2.5 z-10 flex h-9 w-9 flex-col items-center justify-center rounded-full border border-[#CBD5E1] bg-white/95 shadow-sm dark:border-[#3A3A3A] dark:bg-[#1F1F1F]/95"
            >
              <span className="text-[9px] leading-none text-[#EA5455]">▲</span>
              <span className="font-mono-tabular text-[11px] font-extrabold leading-tight text-[#002B5B] dark:text-[#ECDBBA]">
                N
              </span>
            </div>
            <svg
              ref={svgRef}
              viewBox={viewBoxStr}
              role="img"
              aria-label="Maharashtra Official Districts & Geography Map"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              className={`w-full select-none rounded-xl border border-[#E4DCCF] bg-[#EEF5FA] dark:border-[#333333] dark:bg-[#111820] ${
                zoom > 1.02 ? 'cursor-grab active:cursor-grabbing touch-none' : ''
              }`}
            >
              <defs>
                {/* River directional flow arrowheads */}
                <marker
                  id="arrow-main-river"
                  viewBox="0 0 10 10"
                  refX="6"
                  refY="5"
                  markerWidth="5"
                  markerHeight="5"
                  orient="auto"
                >
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#1E3A8A" />
                </marker>
                <marker
                  id="arrow-trib-river"
                  viewBox="0 0 10 10"
                  refX="6"
                  refY="5"
                  markerWidth="4.5"
                  markerHeight="4.5"
                  orient="auto"
                >
                  <path d="M 0 2 L 8 5 L 0 8 z" fill="#2563EB" />
                </marker>
                {/* Smooth directional flow markers */}
              </defs>

            {/* 36 District Polygons (always visible as gentle geographic canvas; richer when Districts layer ON) */}
            <g>
              {PROJECTED_DISTRICTS.map((dist) => {
                const st = DIVISION_STYLE[dist.division];
                const isSelected = selectedDistrictId === dist.id;
                const matchesDivFilter =
                  !selectedDivisionFilter || dist.division === selectedDivisionFilter;
                const softBase = enabledLayers.size > 1 && enabledLayers.has('rivers');
                const dimmed = selectedDivisionFilter && !matchesDivFilter;

                return (
                  <path
                    key={dist.id}
                    d={dist.path}
                    data-testid={`district-poly-${dist.id}`}
                    onClick={() => handleDistrictTap(dist)}
                    className={`cursor-pointer transition-opacity duration-150 ${
                      dimmed ? 'opacity-25' : softBase ? 'opacity-55' : 'opacity-100'
                    }`}
                    fill={
                      isSelected
                        ? '#EA5455'
                        : softBase
                        ? isDark
                          ? '#1E293B'
                          : '#F8FAFC'
                        : isDark
                        ? st.fillDark
                        : st.fillLight
                    }
                    stroke={
                      isSelected
                        ? '#7F1D1D'
                        : isDark
                        ? st.strokeDark
                        : st.strokeLight
                    }
                    strokeWidth={
                      (isSelected ? 2.2 : 0.85) / Math.sqrt(zoom)
                    }
                  />
                );
              })}
            </g>

            {/* LineString Features (Mountain Ranges first, Rivers on top with directional arrowheads) */}
            <g>
              {visibleGeoLines.map((feat) => {
                if (feat.geometry.type !== 'LineString') return null;
                const p = feat.properties;
                const pts = feat.geometry.coordinates.map(([lo, la]) =>
                  projectLonLat(lo, la)
                );
                const pointsStr = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
                const isSel = selectedGeoFeatureId === p.id;
                const isRange = p.layer === 'mountains';
                const isMainRiver = p.layer === 'rivers' && p.tier === 'main';
                const strokeColor = isSel
                  ? '#EA5455'
                  : p.stroke || (isMainRiver ? '#1E40AF' : '#60A5FA');
                const baseWidth = isRange
                  ? isSel
                    ? 6.2
                    : 4.5
                  : isMainRiver
                  ? isSel
                    ? 4.6
                    : 3.1
                  : isSel
                  ? 3.4
                  : 1.85;

                // Place a mid flow chevron for directional clarity on long rivers
                const midIdx = Math.floor(pts.length / 2);
                const midA = pts[Math.max(0, midIdx - 1)];
                const midB = pts[Math.min(pts.length - 1, midIdx)];
                const flowAngle =
                  midA && midB
                    ? (Math.atan2(midB[1] - midA[1], midB[0] - midA[0]) * 180) / Math.PI
                    : 0;

                return (
                  <g
                    key={`line-${p.id}`}
                    data-testid={`geo-line-${p.id}`}
                    className="cursor-pointer"
                    onClick={() => handleGeoFeatureTap(feat)}
                  >
                    {/* Wide invisible hit target for easy touch tapping */}
                    <polyline
                      points={pointsStr}
                      fill="none"
                      stroke="transparent"
                      strokeWidth={14 * pinScale}
                    />
                    <polyline
                      points={pointsStr}
                      fill="none"
                      stroke={strokeColor}
                      strokeWidth={baseWidth * pinScale}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray={isRange ? '7 4' : undefined}
                      strokeOpacity={isRange ? 0.85 : isMainRiver ? 0.96 : 0.85}
                      markerEnd={
                        p.layer === 'rivers'
                          ? isMainRiver
                            ? 'url(#arrow-main-river)'
                            : 'url(#arrow-trib-river)'
                          : undefined
                      }
                    />
                    {/* Mid-river flow chevron */}
                    {p.layer === 'rivers' && midB && pts.length >= 4 && (
                      <polygon
                        points="-4,-2.5 5,0 -4,2.5"
                        fill={strokeColor}
                        transform={`translate(${midB[0].toFixed(1)}, ${midB[1].toFixed(
                          1
                        )}) rotate(${flowAngle.toFixed(1)}) scale(${pinScale})`}
                      />
                    )}
                  </g>
                );
              })}
            </g>

            {/* Interactive Point Markers (Confluences, Origins, Exits, Peaks, Ghats, Dams, Parks, Power, Minerals, Cities) */}
            <g>
              {visibleGeoPoints.map((feat) => {
                if (feat.geometry.type !== 'Point') return null;
                const p = feat.properties;
                // Zoom filter on minor pins unless selected or quiz active
                const isSel = selectedGeoFeatureId === p.id;
                if (!isSel && !quizMode && zoom < Math.max(1, p.minZoom - 0.15)) {
                  // Still render confluences/peaks softly even slightly before label zoom so tappable
                  if (p.priority > 2) return null;
                }
                const [px, py] = projectLonLat(
                  feat.geometry.coordinates[0],
                  feat.geometry.coordinates[1]
                );

                // Visual shape by type
                if (p.featureType === 'confluence') {
                  return (
                    <g
                      key={`mk-${p.id}`}
                      data-testid={`geo-point-${p.id}`}
                      className="cursor-pointer"
                      onClick={() => handleGeoFeatureTap(feat)}
                    >
                      <circle r={12 * pinScale} cx={px} cy={py} fill="transparent" />
                      <circle
                        cx={px}
                        cy={py}
                        r={(isSel ? 6.5 : 4.6) * pinScale}
                        fill={isSel ? '#EA5455' : '#2563EB'}
                        stroke="#FFFFFF"
                        strokeWidth={1.7 * pinScale}
                      />
                    </g>
                  );
                }
                if (p.markerKind === 'origin') {
                  return (
                    <g
                      key={`mk-${p.id}`}
                      data-testid={`geo-point-${p.id}`}
                      className="cursor-pointer"
                      onClick={() => handleGeoFeatureTap(feat)}
                    >
                      <polygon
                        points={`${px},${py - 5.5 * pinScale} ${px + 5 * pinScale},${
                          py + 4 * pinScale
                        } ${px - 5 * pinScale},${py + 4 * pinScale}`}
                        fill={isSel ? '#EA5455' : '#16A34A'}
                        stroke="#FFFFFF"
                        strokeWidth={1.3 * pinScale}
                      />
                    </g>
                  );
                }
                if (p.markerKind === 'mouth') {
                  return (
                    <g
                      key={`mk-${p.id}`}
                      data-testid={`geo-point-${p.id}`}
                      className="cursor-pointer"
                      onClick={() => handleGeoFeatureTap(feat)}
                    >
                      <polygon
                        points={`${px},${py - 5.5 * pinScale} ${px + 5.5 * pinScale},${py} ${px},${
                          py + 5.5 * pinScale
                        } ${px - 5.5 * pinScale},${py}`}
                        fill="#EA5455"
                        stroke="#FFFFFF"
                        strokeWidth={1.3 * pinScale}
                      />
                    </g>
                  );
                }

                const dotFill =
                  p.layer === 'mountains'
                    ? p.featureType === 'ghat'
                      ? '#D97706'
                      : '#991B1B'
                    : p.layer === 'dams'
                    ? '#0284C7'
                    : p.layer === 'parks'
                    ? '#15803D'
                    : p.layer === 'power'
                    ? '#B45309'
                    : p.layer === 'minerals'
                    ? '#7C2D12'
                    : '#4338CA';

                return (
                  <g
                    key={`mk-${p.id}`}
                    data-testid={`geo-point-${p.id}`}
                    className="cursor-pointer"
                    onClick={() => handleGeoFeatureTap(feat)}
                  >
                    <circle r={11 * pinScale} cx={px} cy={py} fill="transparent" />
                    <circle
                      cx={px}
                      cy={py}
                      r={(isSel ? 6 : 4.2) * pinScale}
                      fill={isSel ? '#EA5455' : dotFill}
                      stroke="#FFFFFF"
                      strokeWidth={1.5 * pinScale}
                    />
                  </g>
                );
              })}
            </g>

            {/* Collision-Resolved Non-Overlapping Labels (min 12px phone / 13px desktop, intact Devanagari, WCAG AA halo) */}
            <g className="pointer-events-none">
              {placedLabelsList.map((lbl) => {
                const isDiv = lbl.id.startsWith('div-');
                const isDist = lbl.id.startsWith('dist-');
                const isCtx = lbl.id.startsWith('ctx-');
                const isSea = lbl.id === 'ctx-sea';
                const isBp = lbl.id.startsWith('bp-');
                const isSangam = lbl.id.startsWith('pt-sangam-');
                const isLineRiver = lbl.id.startsWith('lpt-river-');
                const isLineRange = lbl.id.startsWith('lpt-range-');

                const fillClass = isSea
                  ? 'fill-[#075985] dark:fill-[#7DD3FC]'
                  : isCtx
                  ? 'fill-[#334155] dark:fill-[#CBD5E1]'
                  : isSangam || isLineRiver
                  ? 'fill-[#1E3A8A] dark:fill-[#93C5FD]'
                  : isLineRange
                  ? 'fill-[#7C2D12] dark:fill-[#FDBA74]'
                  : isBp
                  ? 'fill-[#991B1B] dark:fill-[#FCA5A5]'
                  : isDist
                  ? 'fill-[#002B5B] dark:fill-[#F8FAFC]'
                  : 'fill-[#0F172A] dark:fill-[#FFFFFF]';

                return (
                  <g key={`lbl-${lbl.id}`}>
                    {lbl.needsLeaderLine && (
                      <line
                        x1={lbl.anchorX}
                        y1={lbl.anchorY}
                        x2={lbl.labelX}
                        y2={lbl.labelY}
                        stroke={isSangam || isLineRiver ? '#1D4ED8' : '#475569'}
                        strokeWidth={1.1 * svgUnitsPerCssPx}
                        strokeDasharray={`${3 * svgUnitsPerCssPx} ${2 * svgUnitsPerCssPx}`}
                        opacity={0.85}
                      />
                    )}
                    <text
                      x={0}
                      y={0}
                      transform={`translate(${lbl.labelX.toFixed(1)}, ${lbl.labelY.toFixed(
                        1
                      )}) rotate(${lbl.angleDeg})`}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fontSize={lbl.svgFontSize.toFixed(1)}
                      fontFamily="'Anek Devanagari', 'Noto Sans Devanagari', system-ui, sans-serif"
                      fontWeight={lbl.fontWeight}
                      paintOrder="stroke"
                      strokeWidth={3.4 * svgUnitsPerCssPx}
                      strokeLinejoin="round"
                      className={`stroke-white dark:stroke-[#0F172A] ${fillClass}`}
                    >
                      {lbl.displayText}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>
          </div>

          {/* Attribution, Licenses, Survey of India Notice & Needs Review Disclosure */}
          <div
            data-testid="map-attribution-bar"
            className="mt-3 flex flex-col gap-1.5 rounded-xl border border-[#E4DCCF] bg-[#F9F5EB]/70 px-3 py-2.5 text-[11px] text-[#57534E] dark:border-[#333333] dark:bg-[#161616] dark:text-[#A89F91]"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#1F6F50] dark:text-[#6EE7B7]" />
                <span className="font-semibold">
                  {isMr ? 'स्रोत (Open Data): ' : 'Open Data Sources: '}
                </span>
                <a
                  href={MAP_ATTRIBUTION.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-bold text-[#002B5B] underline dark:text-[#ECDBBA]"
                >
                  <span>36 Districts LGD</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
                <span>• OpenStreetMap (ODbL 1.0) • Natural Earth (Public Domain)</span>
              </div>
              <button
                type="button"
                data-testid="needs-review-toggle"
                onClick={() => setShowReviewList((v) => !v)}
                className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:text-amber-300"
              >
                <AlertTriangle className="h-3 w-3" />
                <span>
                  {isMr
                    ? `पुनरावलोकन सूची (Needs Review: ${
                        geoCollection?.metadata.needsReviewCount ?? 11
                      })`
                    : `Needs Review List (${
                        geoCollection?.metadata.needsReviewCount ?? 11
                      })`}
                </span>
              </button>
            </div>
            <p className={isMr ? 'font-marathi' : ''}>
              {isMr
                ? MAP_ATTRIBUTION.surveyOfIndiaNoticeMr
                : MAP_ATTRIBUTION.surveyOfIndiaNoticeEn}
            </p>
            {showReviewList && geoCollection && (
              <div
                data-testid="needs-review-drawer"
                className="mt-1.5 max-h-48 space-y-1.5 overflow-y-auto rounded-lg border border-amber-500/30 bg-white/80 p-2.5 text-[11px] dark:bg-[#1E1E1E]"
              >
                <div className="font-bold text-[#002B5B] dark:text-[#ECDBBA]">
                  {isMr
                    ? 'अधिकृत पडताळणी / मार्ग अचूकता नोंदी (Needs Review):'
                    : 'Items Marked "Needs Review" for Accuracy:'}
                </div>
                {geoCollection.metadata.needsReviewItems.map((nr) => (
                  <button
                    key={nr.id}
                    type="button"
                    onClick={() => {
                      const feat = geoCollection.features.find(
                        (f) => f.properties.id === nr.id
                      );
                      if (feat) {
                        setEnabledLayers((prev) =>
                          new Set(prev).add('districts').add(feat.properties.layer)
                        );
                        setSelectedGeoFeatureId(nr.id);
                        setSelectedDistrictId(null);
                        const [lo, la] = getGeoFeatureCenterLonLat(feat);
                        focusLonLat(lo, la, 1.9);
                      }
                    }}
                    className="block w-full rounded-md border border-[#E4DCCF] px-2 py-1 text-left hover:bg-[#F9F5EB] dark:border-[#333333] dark:hover:bg-[#2A2A2A]"
                  >
                    <span className="font-bold text-[#002B5B] dark:text-[#ECDBBA]">
                      [{nr.layer}] {isMr ? nr.nameMr : nr.nameEn}:{' '}
                    </span>
                    <span>{nr.reviewNote}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Rich Detail Inspector Panel */}
        <aside
          data-testid="map-inspector-panel"
          className="paper-card flex flex-col justify-between rounded-2xl p-4 sm:p-5 lg:col-span-5"
        >
          {selectedGeoFeature ? (
            <div className="space-y-3.5">
              <div className="flex items-start justify-between gap-2 border-b border-[#E4DCCF] pb-3 dark:border-[#333333]">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded bg-[#002B5B]/10 px-2 py-0.5 text-[11px] font-bold text-[#002B5B] dark:bg-[#C84B31]/25 dark:text-[#FDBA74]">
                      <MapPin className="h-3 w-3 shrink-0" />
                      {isMr
                        ? FEATURE_TYPE_LABELS_MR[selectedGeoFeature.properties.featureType] ||
                          selectedGeoFeature.properties.featureType
                        : selectedGeoFeature.properties.featureType.replace(/_/g, ' ')}
                    </span>
                    {selectedGeoFeature.properties.verified ? (
                      <span className="inline-flex items-center gap-1 rounded bg-[#1F6F50]/15 px-2 py-0.5 text-[10px] font-bold text-[#1F6F50] dark:text-[#6EE7B7]">
                        ✓ {isMr ? 'पडताळलेले' : 'Verified'}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:text-amber-300">
                        ⚠ {isMr ? 'पुनरावलोकन (Needs Review)' : 'Needs Review'}
                      </span>
                    )}
                  </div>
                  <h2
                    className={`mt-2 break-words text-lg font-bold leading-snug text-[#002B5B] dark:text-[#ECDBBA] ${
                      isMr ? 'font-marathi' : 'font-display'
                    }`}
                  >
                    {isMr
                      ? selectedGeoFeature.properties.nameMr
                      : selectedGeoFeature.properties.nameEn}
                  </h2>
                  {selectedGeoFeature.properties.parent && (
                    <p className="mt-1 text-xs font-semibold text-[#57534E] dark:text-[#A89F91]">
                      {isMr ? 'मुख्य नदी / प्रणाली: ' : 'Parent / System: '}
                      {selectedGeoFeature.properties.parent}
                      {selectedGeoFeature.properties.bankSide &&
                        selectedGeoFeature.properties.bankSide !== 'main' &&
                        selectedGeoFeature.properties.bankSide !== 'konkan' &&
                        ` (${
                          selectedGeoFeature.properties.bankSide === 'left'
                            ? isMr
                              ? 'डावा तीर'
                              : 'Left Bank'
                            : isMr
                            ? 'उजवा तीर'
                            : 'Right Bank'
                        })`}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const [lo, la] = getGeoFeatureCenterLonLat(selectedGeoFeature);
                    focusLonLat(lo, la, 2.35);
                  }}
                  className="threeui-tideform-btn inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold"
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                  <span>{isMr ? 'झूम' : 'Focus'}</span>
                </button>
              </div>

              {/* Confluence details */}
              {selectedGeoFeature.properties.featureType === 'confluence' && (
                <div className="space-y-2 rounded-xl border border-[#2563EB]/30 bg-[#2563EB]/[0.06] p-3 text-xs sm:text-sm">
                  <div className="font-bold text-[#1E40AF] dark:text-[#93C5FD]">
                    {isMr ? 'संगम तपशील (Confluence):' : 'Confluence Details:'}
                  </div>
                  <p className={isMr ? 'font-marathi' : ''}>
                    <strong>{isMr ? 'नद्या: ' : 'Rivers: '}</strong>
                    {isMr
                      ? selectedGeoFeature.properties.riversJoinedMr
                      : selectedGeoFeature.properties.riversJoinedEn}
                  </p>
                  <p className={isMr ? 'font-marathi' : ''}>
                    <strong>{isMr ? 'ठिकाण व जिल्हा: ' : 'Nearest Town & District: '}</strong>
                    {isMr
                      ? `${selectedGeoFeature.properties.townMr}, ${selectedGeoFeature.properties.districtMr}`
                      : `${selectedGeoFeature.properties.townEn}, ${selectedGeoFeature.properties.districtEn}`}
                  </p>
                </div>
              )}

              {/* Origin & Exit for Rivers */}
              {(selectedGeoFeature.properties.originMr ||
                selectedGeoFeature.properties.mouthOrExitMr) && (
                <div className="space-y-2 rounded-xl border border-[#E4DCCF] bg-[#F9F5EB]/85 p-3 text-xs dark:border-[#333333] dark:bg-[#161616]">
                  {selectedGeoFeature.properties.originMr && (
                    <p className={isMr ? 'font-marathi' : ''}>
                      <strong className="text-[#16A34A]">▲ {isMr ? 'उगम: ' : 'Origin: '}</strong>
                      {isMr
                        ? selectedGeoFeature.properties.originMr
                        : selectedGeoFeature.properties.originEn}
                    </p>
                  )}
                  {selectedGeoFeature.properties.mouthOrExitMr && (
                    <p className={isMr ? 'font-marathi' : ''}>
                      <strong className="text-[#EA5455]">◆ {isMr ? 'मुख / संगम / सीमा: ' : 'End / Exit: '}</strong>
                      {isMr
                        ? selectedGeoFeature.properties.mouthOrExitMr
                        : selectedGeoFeature.properties.mouthOrExitEn}
                    </p>
                  )}
                </div>
              )}

              {/* Left Bank vs Right Bank Tributaries Separated */}
              {(selectedGeoFeature.properties.leftBankTributariesMr ||
                selectedGeoFeature.properties.rightBankTributariesMr) && (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <div className="rounded-xl border border-[#E4DCCF] bg-[#F9F5EB]/80 p-3 text-xs dark:border-[#333333] dark:bg-[#161616]">
                    <div className="font-bold text-[#002B5B] dark:text-[#ECDBBA]">
                      {isMr ? 'डाव्या तीराच्या उपनद्या' : 'Left-Bank Tributaries'}
                    </div>
                    <ul className="mt-1 list-disc space-y-0.5 pl-4">
                      {(
                        (isMr
                          ? selectedGeoFeature.properties.leftBankTributariesMr
                          : selectedGeoFeature.properties.leftBankTributariesEn) || []
                      ).map((t, i) => (
                        <li key={i}>{t}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-xl border border-[#E4DCCF] bg-[#F9F5EB]/80 p-3 text-xs dark:border-[#333333] dark:bg-[#161616]">
                    <div className="font-bold text-[#002B5B] dark:text-[#ECDBBA]">
                      {isMr ? 'उजव्या तीराच्या उपनद्या' : 'Right-Bank Tributaries'}
                    </div>
                    <ul className="mt-1 list-disc space-y-0.5 pl-4">
                      {(
                        (isMr
                          ? selectedGeoFeature.properties.rightBankTributariesMr
                          : selectedGeoFeature.properties.rightBankTributariesEn) || []
                      ).map((t, i) => (
                        <li key={i}>{t}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {/* Mountain Range details */}
              {selectedGeoFeature.properties.districtsCrossedMr && (
                <div className="space-y-1.5 rounded-xl border border-[#E4DCCF] bg-[#F9F5EB]/85 p-3 text-xs dark:border-[#333333] dark:bg-[#161616]">
                  <p className={isMr ? 'font-marathi' : ''}>
                    <strong>{isMr ? 'जिल्हे: ' : 'Districts: '}</strong>
                    {isMr
                      ? selectedGeoFeature.properties.districtsCrossedMr
                      : selectedGeoFeature.properties.districtsCrossedEn}
                  </p>
                  {selectedGeoFeature.properties.peaksMr && (
                    <p className={isMr ? 'font-marathi' : ''}>
                      <strong>{isMr ? 'प्रमुख शिखरे: ' : 'Key Peaks: '}</strong>
                      {selectedGeoFeature.properties.peaksMr}
                    </p>
                  )}
                  {selectedGeoFeature.properties.riversMr && (
                    <p className={isMr ? 'font-marathi' : ''}>
                      <strong>{isMr ? 'उगम पावणाऱ्या नद्या: ' : 'Originating Rivers: '}</strong>
                      {selectedGeoFeature.properties.riversMr}
                    </p>
                  )}
                </div>
              )}

              {/* General Key Facts */}
              {(selectedGeoFeature.properties.factsMr ||
                selectedGeoFeature.properties.factsEn) && (
                <div className="rounded-xl border border-[#E4DCCF] bg-[#F9F5EB]/85 p-3 text-xs leading-relaxed text-[#002B5B] dark:border-[#333333] dark:bg-[#161616] dark:text-[#ECDBBA] sm:text-sm">
                  {isMr
                    ? selectedGeoFeature.properties.factsMr
                    : selectedGeoFeature.properties.factsEn}
                </div>
              )}

              {/* Exam Tip Box */}
              {(selectedGeoFeature.properties.examTipMr ||
                selectedGeoFeature.properties.examTipEn) && (
                <div className="rounded-xl border-l-4 border-[#EA5455] bg-[#EA5455]/[0.08] p-3 dark:border-[#C84B31] dark:bg-[#C84B31]/20">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#EA5455] dark:text-[#FDBA74]">
                    <Info className="h-3.5 w-3.5" />
                    <span>{isMr ? 'MPSC परीक्षा टीप (Exam Tip)' : 'MPSC Exam Tip'}</span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#002B5B] dark:text-[#ECDBBA]">
                    {isMr
                      ? selectedGeoFeature.properties.examTipMr
                      : selectedGeoFeature.properties.examTipEn}
                  </p>
                </div>
              )}

              {selectedGeoFeature.properties.reviewNote && (
                <p className="rounded-lg border border-amber-500/35 bg-amber-500/10 p-2 text-[11px] text-amber-900 dark:text-amber-200">
                  ⚠ {selectedGeoFeature.properties.reviewNote}
                </p>
              )}

              <p className="text-[11px] text-[#57534E] dark:text-[#A89F91]">
                {isMr ? 'स्रोत: ' : 'Source: '}
                {selectedGeoFeature.properties.source}
              </p>
            </div>
          ) : selectedDistrict ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2 border-b border-[#E4DCCF] pb-3 dark:border-[#333333]">
                <div>
                  <span className="rounded bg-[#002B5B]/10 px-2 py-0.5 text-[11px] font-bold text-[#002B5B] dark:bg-[#C84B31]/25 dark:text-[#FDBA74]">
                    {isMr
                      ? MH_DIVISIONS.find((d) => d.id === selectedDistrict.division)?.nameMr
                      : MH_DIVISIONS.find((d) => d.id === selectedDistrict.division)?.nameEn}
                  </span>
                  <h2
                    className={`mt-2 text-lg font-bold text-[#002B5B] dark:text-[#ECDBBA] sm:text-xl ${
                      isMr ? 'font-marathi' : 'font-display'
                    }`}
                  >
                    {isMr ? selectedDistrict.nameMr : selectedDistrict.nameEn}
                  </h2>
                  <p className="mt-1 text-xs font-semibold text-[#57534E] dark:text-[#A89F91]">
                    {isMr
                      ? selectedDistrict.meta.formedNoteMr
                      : selectedDistrict.meta.formedNoteEn}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    focusPoint(selectedDistrict.centroidX, selectedDistrict.centroidY, 2.35)
                  }
                  className="threeui-tideform-btn inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold"
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                  <span>{isMr ? 'झूम' : 'Focus'}</span>
                </button>
              </div>
              <div className="rounded-xl border border-[#E4DCCF] bg-[#F9F5EB]/85 p-3.5 dark:border-[#333333] dark:bg-[#161616]">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#002B5B] dark:text-[#ECDBBA]">
                  <Compass className="h-3.5 w-3.5 text-[#EA5455]" />
                  <span>{isMr ? 'सीमावर्ती जिल्हे / राज्ये' : 'Borders & Neighbours'}</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed sm:text-sm">
                  {isMr ? selectedDistrict.meta.bordersMr : selectedDistrict.meta.bordersEn}
                </p>
              </div>
              <div className="rounded-xl border border-[#E4DCCF] bg-[#F9F5EB]/85 p-3.5 dark:border-[#333333] dark:bg-[#161616]">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#002B5B] dark:text-[#ECDBBA]">
                  <Info className="h-3.5 w-3.5 text-[#1F6F50]" />
                  <span>{isMr ? 'प्रमुख MPSC भूगोल तथ्ये' : 'Key MPSC Facts'}</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed sm:text-sm">
                  {isMr ? selectedDistrict.meta.factMr : selectedDistrict.meta.factEn}
                </p>
              </div>
              {(selectedDistrict.meta.trapMr || selectedDistrict.meta.trapEn) && (
                <div className="rounded-xl border-l-4 border-[#EA5455] bg-[#EA5455]/[0.08] p-3 dark:border-[#C84B31] dark:bg-[#C84B31]/20">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#EA5455] dark:text-[#FDBA74]">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    <span>{isMr ? 'MPSC -०.२५ टीप' : 'Exam Tip'}</span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed">
                    {isMr ? selectedDistrict.meta.trapMr : selectedDistrict.meta.trapEn}
                  </p>
                </div>
              )}
            </div>
          ) : selectedDivision ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2 border-b border-[#E4DCCF] pb-3 dark:border-[#333333]">
                <div>
                  <span className="rounded bg-[#002B5B]/10 px-2 py-0.5 text-[11px] font-bold">
                    {isMr
                      ? `${TO_DEVANAGARI_DIGITS(selectedDivision.districtsCount)} जिल्हे`
                      : `${selectedDivision.districtsCount} Districts`}
                  </span>
                  <h2 className="mt-2 text-lg font-bold">
                    {isMr ? selectedDivision.nameMr : selectedDivision.nameEn}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDivisionFilter(null);
                    resetZoom();
                  }}
                  className="threeui-tideform-btn rounded-lg px-2.5 py-1 text-[11px] font-bold"
                >
                  {isMr ? 'सर्व दाखवा' : 'Show All'}
                </button>
              </div>
              <p className="text-xs leading-relaxed sm:text-sm">
                {isMr ? selectedDivision.districtsMr : selectedDivision.districtsEn}
              </p>
            </div>
          ) : selectedHotspot ? (
            <div className="space-y-3">
              <span className="inline-flex items-center gap-1 rounded border border-[#EA5455]/35 bg-[#EA5455]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#EA5455]">
                <MapPin className="h-3 w-3" />
                {isMr ? selectedHotspot.badgeMr : selectedHotspot.badgeEn}
              </span>
              <h2 className="text-lg font-bold">
                {isMr ? selectedHotspot.titleMr : selectedHotspot.titleEn}
              </h2>
              <ul className="space-y-2 text-xs sm:text-sm">
                {(isMr ? selectedHotspot.detailsMr : selectedHotspot.detailsEn).map(
                  (line, i) => (
                    <li
                      key={i}
                      className="rounded-xl border border-[#E4DCCF] bg-[#F9F5EB]/80 p-3 dark:border-[#333333] dark:bg-[#161616]"
                    >
                      {line}
                    </li>
                  )
                )}
              </ul>
            </div>
          ) : (
            <div className="rounded-xl border border-[#E4DCCF] bg-[#F9F5EB]/70 p-4 text-xs leading-relaxed dark:border-[#333333] dark:bg-[#161616]">
              {isMr
                ? 'नकाशातील कोणत्याही जिल्ह्यावर, नदीवर, संगमावर (निळा बिंदू), डोंगररांगेवर, घाटावर किंवा केंद्रावर टॅप करून संपूर्ण माहिती पहा.'
                : 'Tap any district, river, blue Sangam dot, mountain range, ghat, dam, park, or power station to inspect details and MPSC Exam Tips.'}
            </div>
          )}

          <div className="mt-4 rounded-xl border border-[#E4DCCF] bg-[#F9F5EB]/60 px-3 py-2 text-[11px] text-[#57534E] dark:border-[#333333] dark:bg-[#161616]/60 dark:text-[#A89F91]">
            {isMr
              ? 'टिप: गर्दीच्या भागात (पुणे, मुंबई–ठाणे, नाशिक) झूम बटण वापरून लीडर-लाईनसह स्पष्ट उपनद्या व संगम पहा.'
              : 'Tip: Use Pune / Mumbai–Thane / Nashik zoom presets to inspect dense tributaries & Sangam markers with zero label overlap.'}
          </div>
        </aside>
      </section>
    </main>
  );
}
