import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Compass,
  Droplets,
  Gem,
  Info,
  Layers,
  MapPin,
  Mountain,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import {
  MAP_HOTSPOTS,
  MAP_LAYER_TABS,
  MH_DIVISIONS,
  type DivisionRegion,
  type MapHotspotItem,
  type MapLayerId,
} from '../data/maharashtraMapData';
import { TO_DEVANAGARI_DIGITS } from '../i18n/translations';

interface MaharashtraMapsHubProps {
  onBack: () => void;
}

function getLayerIcon(layer: MapLayerId) {
  switch (layer) {
    case 'borders':
      return Compass;
    case 'rivers':
      return Droplets;
    case 'ranges':
      return Mountain;
    case 'minerals':
      return Gem;
  }
}

export function MaharashtraMapsHub({ onBack }: MaharashtraMapsHubProps) {
  const { language, darkMode } = useTheme();
  const isMr = language === 'mr';

  const [activeLayer, setActiveLayer] = useState<MapLayerId>('borders');
  const [selectedHotspotId, setSelectedHotspotId] = useState<string>('border-mp');
  const [selectedDivision, setSelectedDivision] = useState<DivisionRegion | null>(null);

  const currentTab = useMemo(
    () => MAP_LAYER_TABS.find((t) => t.id === activeLayer) ?? MAP_LAYER_TABS[0],
    [activeLayer]
  );

  const layerHotspots = useMemo(
    () => MAP_HOTSPOTS.filter((h) => h.layer === activeLayer),
    [activeLayer]
  );

  const selectedHotspot: MapHotspotItem | undefined = useMemo(
    () =>
      layerHotspots.find((h) => h.id === selectedHotspotId) ?? layerHotspots[0],
    [layerHotspots, selectedHotspotId]
  );

  const handleSelectLayer = (layer: MapLayerId) => {
    setActiveLayer(layer);
    setSelectedDivision(null);
    const first = MAP_HOTSPOTS.find((h) => h.layer === layer);
    if (first) setSelectedHotspotId(first.id);
  };

  return (
    <main
      data-testid="maps-hub-view"
      className="safe-bottom mx-auto max-w-7xl space-y-4 px-4 py-5 pb-24 sm:space-y-6 sm:px-6 sm:py-6 sm:pb-8"
    >
      {/* Top Header + Layer Selector */}
      <section className="paper-card rounded-2xl p-4 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onBack}
                data-testid="maps-back-btn"
                className="threeui-tideform-btn inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span className={isMr ? 'font-marathi leading-none' : ''}>
                  {isMr ? 'डॅशबोर्डवर परत जा' : 'Back to Dashboard'}
                </span>
              </button>
              <span className="inline-flex items-center gap-1 rounded border border-[#1F6F50]/35 bg-[#1F6F50]/10 px-2.5 py-1 text-[11px] font-bold text-[#1F6F50] dark:border-[#346751]/50 dark:bg-[#346751]/25 dark:text-[#6EE7B7]">
                <Layers className="h-3 w-3" />
                {isMr ? '४ संवादात्मक नकाशे • ३६ जिल्हे' : '4 Interactive MPSC Maps • 36 Districts'}
              </span>
            </div>

            <h1
              data-testid="maps-hub-title"
              className={`pt-1 text-lg font-bold tracking-tight text-[#002B5B] dark:text-[#ECDBBA] sm:text-2xl ${
                isMr ? 'font-marathi' : 'font-display'
              }`}
            >
              {isMr
                ? 'महाराष्ट्र भूगोल संवादात्मक नकाशे व शॉर्टकट्स'
                : 'Maharashtra Geography Interactive MPSC Maps'}
            </h1>
            <p
              className={`text-xs text-[#57534E] dark:text-[#A89F91] sm:text-sm ${
                isMr ? 'font-marathi' : ''
              }`}
            >
              {isMr
                ? 'नकाशातील विभाग किंवा पिनवर क्लिक करा — सीमावर्ती जिल्हे, नद्या, शिखरे, घाट आणि खनिज साठे त्वरित पहा.'
                : 'Tap any Maharashtra division or map pin to inspect bordering districts, river systems, mountain peaks, ghats, and mineral belts.'}
            </p>
          </div>
        </div>

        {/* 2x2 Bento Layer Switcher on Mobile / Row Tabs on Desktop */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {MAP_LAYER_TABS.map((tab) => {
            const Icon = getLayerIcon(tab.id);
            const active = activeLayer === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                data-testid={`map-layer-tab-${tab.id}`}
                onClick={() => handleSelectLayer(tab.id)}
                className={`flex flex-col justify-between gap-2 rounded-2xl border p-3 text-left transition active:scale-[0.98] ${
                  active
                    ? 'border-[#002B5B] bg-[#002B5B] text-[#F9F5EB] shadow-sm dark:border-[#C84B31] dark:bg-[#C84B31] dark:text-[#ECDBBA]'
                    : 'border-[#E4DCCF] bg-white text-[#002B5B] hover:border-[#002B5B]/60 dark:border-[#333333] dark:bg-[#222222] dark:text-[#ECDBBA]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <Icon
                    className={`h-4 w-4 ${
                      active ? 'text-[#ECDBBA]' : 'text-[#EA5455] dark:text-[#C84B31]'
                    }`}
                  />
                  <span className="font-mono-tabular text-[10px] font-bold uppercase opacity-75">
                    {tab.id}
                  </span>
                </div>
                <span
                  className={`text-xs font-bold leading-snug ${
                    isMr ? 'font-marathi' : ''
                  }`}
                >
                  <span className="sm:hidden">{isMr ? tab.shortMr : tab.shortEn}</span>
                  <span className="hidden sm:inline">{isMr ? tab.titleMr : tab.titleEn}</span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Layer Mnemonic Strip */}
        <div
          className={`mt-3 rounded-xl border border-[#002B5B]/20 bg-[#F9F5EB] px-3.5 py-2.5 text-xs font-semibold text-[#002B5B] dark:border-[#ECDBBA]/20 dark:bg-[#161616] dark:text-[#ECDBBA] ${
            isMr ? 'font-marathi' : ''
          }`}
        >
          {isMr ? currentTab.mnemonicMr : currentTab.mnemonicEn}
        </div>
      </section>

      {/* Interactive SVG Map Canvas + Inspector Panel */}
      <section className="grid gap-4 lg:grid-cols-12">
        {/* Left/Top: Interactive Maharashtra SVG Map */}
        <div className="paper-card relative overflow-hidden rounded-2xl p-3 sm:p-4 lg:col-span-7">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-[#57534E] dark:text-[#A89F91]">
            <span className={isMr ? 'font-marathi' : 'font-mono-tabular'}>
              {isMr
                ? 'विस्तार: १५°४४′–२२°०६′ उ. | ७२°३६′–८०°५४′ पू. | ८००×७२० किमी'
                : 'Extent: 15°44′–22°06′ N | 72°36′–80°54′ E | 800×720 km'}
            </span>
            <span className={isMr ? 'font-marathi' : 'font-mono-tabular'}>
              {isMr ? 'अरबी समुद्र किनारा: ७२० किमी' : 'Arabian Coast: 720 km'}
            </span>
          </div>

          <svg
            viewBox="0 0 800 540"
            data-testid="maharashtra-svg-map"
            role="img"
            aria-label="Interactive Map of Maharashtra for MPSC"
            className="h-auto w-full rounded-xl border border-[#E4DCCF] bg-[#F5F8FC] dark:border-[#333333] dark:bg-[#14181F]"
          >
            {/* Arabian Sea Label */}
            <text
              x="54"
              y="320"
              transform="rotate(-76, 54, 320)"
              className="fill-[#2563EB]/65 text-[14px] font-bold tracking-[0.28em]"
            >
              {isMr ? 'अरबी समुद्र (७२० किमी)' : 'ARABIAN SEA (720 km)'}
            </text>

            {/* Compass Rose */}
            <g transform="translate(742, 46)">
              <circle cx="0" cy="0" r="18" fill="none" stroke="currentColor" strokeOpacity="0.25" />
              <path d="M0,-14 L4,0 L0,-3 L-4,0 Z" fill="#EA5455" />
              <text x="-4" y="-19" className="fill-current text-[10px] font-bold">N</text>
            </g>

            {/* Neighbouring State Direction Labels */}
            <text x="360" y="34" className="fill-current text-[11px] font-bold opacity-70">
              {isMr ? '▲ मध्य प्रदेश (८ जिल्हे)' : '▲ MADHYA PRADESH (8)'}
            </text>
            <text x="64" y="64" className="fill-current text-[11px] font-bold opacity-70">
              {isMr ? '↖ गुजरात' : '↖ GUJARAT'}
            </text>
            <text x="742" y="214" textAnchor="middle" className="fill-current text-[10.5px] font-bold opacity-70">
              {isMr ? 'छत्तीसगड ▶' : 'CG (2) ▶'}
            </text>
            <text x="530" y="346" className="fill-current text-[11px] font-bold opacity-70">
              {isMr ? '↘ तेलंगणा (४)' : '↘ TELANGANA (4)'}
            </text>
            <text x="320" y="486" className="fill-current text-[11px] font-bold opacity-70">
              {isMr ? '▼ कर्नाटक (७ जिल्हे)' : '▼ KARNATAKA (7)'}
            </text>
            <text x="114" y="512" className="fill-[#EA5455] text-[11px] font-bold">
              {isMr ? 'गोवा (१: सिंधुदुर्ग)' : 'GOA (1: Sindhudurg)'}
            </text>

            {/* 6 Administrative Divisions */}
            {MH_DIVISIONS.map((div) => {
              const isSelected = selectedDivision?.id === div.id;
              return (
                <g
                  key={div.id}
                  onClick={() => setSelectedDivision(div)}
                  className="cursor-pointer"
                >
                  <path
                    d={div.path}
                    fill={darkMode ? div.fillDark : div.fillLight}
                    stroke={isSelected ? '#EA5455' : darkMode ? '#9CA3AF' : '#002B5B'}
                    strokeWidth={isSelected ? 3 : 1.5}
                    className="transition-all hover:opacity-90"
                  />
                  <text
                    x={div.labelX}
                    y={div.labelY}
                    textAnchor="middle"
                    className="pointer-events-none fill-current text-[11px] font-bold"
                  >
                    {isMr ? div.nameMr.replace(' विभाग', '') : div.nameEn.replace(' Division', '')}
                  </text>
                  <text
                    x={div.labelX}
                    y={div.labelY + 15}
                    textAnchor="middle"
                    className="pointer-events-none fill-current text-[10px] font-semibold opacity-80"
                  >
                    {activeLayer === 'minerals'
                      ? `${div.mineralSharePct}%`
                      : `${isMr ? TO_DEVANAGARI_DIGITS(div.districtsCount) : div.districtsCount} ${
                          isMr ? 'जिल्हे' : 'Dists'
                        }`}
                  </text>
                </g>
              );
            })}

            {/* Layer 2 Overlay: Rivers Flow Paths */}
            {activeLayer === 'rivers' && (
              <g className="pointer-events-none">
                {/* Sahyadri Water Divide Ridge */}
                <path
                  d="M158,136 L172,226 L186,320 L198,442"
                  fill="none"
                  stroke="#EA5455"
                  strokeWidth="4"
                  strokeDasharray="6 4"
                />
                {/* Tapi flowing West */}
                <path
                  d="M446,112 Q325,96 196,108"
                  fill="none"
                  stroke="#D97706"
                  strokeWidth="3.5"
                />
                {/* Godavari flowing East-Southeast */}
                <path
                  d="M180,192 Q340,214 480,262 T624,292"
                  fill="none"
                  stroke="#2563EB"
                  strokeWidth="4"
                />
                {/* Bhima flowing Southeast */}
                <path
                  d="M184,296 Q296,336 392,404"
                  fill="none"
                  stroke="#0284C7"
                  strokeWidth="3.2"
                />
                {/* Krishna flowing South-East */}
                <path
                  d="M192,374 Q246,418 326,448"
                  fill="none"
                  stroke="#059669"
                  strokeWidth="3.5"
                />
                {/* Wardha + Wainganga -> Pranhita flowing South */}
                <path
                  d="M524,114 Q572,188 614,256"
                  fill="none"
                  stroke="#7C3AED"
                  strokeWidth="3"
                />
                <path
                  d="M652,110 Q636,184 614,256 L622,298"
                  fill="none"
                  stroke="#7C3AED"
                  strokeWidth="3.5"
                />
              </g>
            )}

            {/* Layer 3 Overlay: Alternating Mountain Ranges */}
            {activeLayer === 'ranges' && (
              <g className="pointer-events-none">
                {/* Satpura */}
                <path d="M214,72 Q355,64 510,82" fill="none" stroke="#9A3412" strokeWidth="5" />
                {/* Satmala-Ajanta */}
                <path d="M216,174 Q326,184 446,192" fill="none" stroke="#B45309" strokeWidth="5" />
                {/* Harishchandra-Balaghat */}
                <path d="M192,258 Q298,284 410,308" fill="none" stroke="#C2410C" strokeWidth="5" />
                {/* Shambhu-Mahadeo */}
                <path d="M204,358 Q266,388 320,414" fill="none" stroke="#DC2626" strokeWidth="5" />
              </g>
            )}

            {/* Clickable Layer Hotspot Pins */}
            {layerHotspots.map((spot) => {
              const active = selectedHotspot?.id === spot.id && !selectedDivision;
              const pillColor =
                spot.accent === 'crimson'
                  ? '#EA5455'
                  : spot.accent === 'green'
                  ? '#1F6F50'
                  : spot.accent === 'amber'
                  ? '#D97706'
                  : '#002B5B';

              return (
                <g
                  key={spot.id}
                  role="button"
                  tabIndex={0}
                  data-testid={`map-pin-${spot.id}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedDivision(null);
                    setSelectedHotspotId(spot.id);
                  }}
                  className="cursor-pointer"
                >
                  <circle cx={spot.x} cy={spot.y} r="18" fill="transparent" />
                  <circle
                    cx={spot.x}
                    cy={spot.y}
                    r={active ? 11 : 8}
                    fill={pillColor}
                    stroke="#FFFFFF"
                    strokeWidth="2.5"
                  />
                  <rect
                    x={spot.x - 52}
                    y={spot.y - 30}
                    width="104"
                    height="18"
                    rx="6"
                    fill={active ? pillColor : darkMode ? '#1F2937' : '#FFFFFF'}
                    stroke={pillColor}
                    strokeWidth="1.2"
                  />
                  <text
                    x={spot.x}
                    y={spot.y - 18}
                    textAnchor="middle"
                    fill={active ? '#FFFFFF' : darkMode ? '#F3F4F6' : '#002B5B'}
                    className="pointer-events-none text-[9.5px] font-bold"
                  >
                    {isMr ? spot.badgeMr : spot.badgeEn}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Quick Horizontal Chips to jump to any Pin on Mobile */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {layerHotspots.map((spot) => {
              const active = selectedHotspot?.id === spot.id && !selectedDivision;
              return (
                <button
                  key={`chip-${spot.id}`}
                  type="button"
                  onClick={() => {
                    setSelectedDivision(null);
                    setSelectedHotspotId(spot.id);
                  }}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
                    isMr ? 'font-marathi' : ''
                  } ${
                    active
                      ? 'border-[#EA5455] bg-[#EA5455] text-white dark:border-[#C84B31] dark:bg-[#C84B31]'
                      : 'border-[#E4DCCF] bg-[#F9F5EB] text-[#002B5B] dark:border-[#333333] dark:bg-[#161616] dark:text-[#ECDBBA]'
                  }`}
                >
                  <MapPin className="h-3 w-3" />
                  <span>{isMr ? spot.badgeMr : spot.badgeEn}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right/Bottom: Rich Exam-Oriented Map Inspector Panel */}
        <aside
          data-testid="map-inspector-panel"
          className="paper-card flex flex-col justify-between rounded-2xl p-4 sm:p-5 lg:col-span-5"
        >
          {selectedDivision ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2 border-b border-[#E4DCCF] pb-3 dark:border-[#333333]">
                <div>
                  <span className="rounded bg-[#002B5B]/10 px-2 py-0.5 text-[11px] font-bold text-[#002B5B] dark:bg-[#ECDBBA]/15 dark:text-[#ECDBBA]">
                    {isMr
                      ? `${TO_DEVANAGARI_DIGITS(selectedDivision.districtsCount)} जिल्हे • खनिज वाटा ${TO_DEVANAGARI_DIGITS(selectedDivision.mineralSharePct)}%`
                      : `${selectedDivision.districtsCount} Districts • Mineral Share ${selectedDivision.mineralSharePct}%`}
                  </span>
                  <h2
                    className={`mt-2 text-lg font-bold text-[#002B5B] dark:text-[#ECDBBA] ${
                      isMr ? 'font-marathi' : 'font-display'
                    }`}
                  >
                    {isMr ? selectedDivision.nameMr : selectedDivision.nameEn}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedDivision(null)}
                  className="threeui-tideform-btn rounded-lg px-2.5 py-1 text-[11px] font-bold"
                >
                  {isMr ? 'पिन पहा' : 'Show Pin'}
                </button>
              </div>

              <div className="rounded-xl border border-[#E4DCCF] bg-[#F9F5EB]/85 p-3.5 dark:border-[#333333] dark:bg-[#161616]">
                <div
                  className={`flex items-center gap-1.5 text-xs font-bold text-[#002B5B] dark:text-[#ECDBBA] ${
                    isMr ? 'font-marathi' : ''
                  }`}
                >
                  <Info className="h-3.5 w-3.5 text-[#EA5455] dark:text-[#C84B31]" />
                  <span>{isMr ? 'समाविष्ट जिल्हे' : 'Districts Included'}</span>
                </div>
                <p
                  className={`mt-1.5 text-sm leading-relaxed text-[#002B5B] dark:text-[#ECDBBA] ${
                    isMr ? 'font-marathi' : ''
                  }`}
                >
                  {isMr ? selectedDivision.districtsMr : selectedDivision.districtsEn}
                </p>
              </div>
            </div>
          ) : selectedHotspot ? (
            <div className="space-y-4">
              <div className="border-b border-[#E4DCCF] pb-3 dark:border-[#333333]">
                <span className="inline-flex items-center gap-1 rounded border border-[#EA5455]/35 bg-[#EA5455]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#EA5455] dark:border-[#C84B31]/45 dark:bg-[#C84B31]/20 dark:text-[#FDBA74]">
                  <MapPin className="h-3 w-3" />
                  {isMr ? selectedHotspot.badgeMr : selectedHotspot.badgeEn}
                </span>
                <h2
                  className={`mt-2 text-lg font-bold leading-snug text-[#002B5B] dark:text-[#ECDBBA] ${
                    isMr ? 'font-marathi' : 'font-display'
                  }`}
                >
                  {isMr ? selectedHotspot.titleMr : selectedHotspot.titleEn}
                </h2>
                <p
                  className={`mt-1 text-xs font-semibold text-[#57534E] dark:text-[#A89F91] ${
                    isMr ? 'font-marathi' : ''
                  }`}
                >
                  {isMr ? selectedHotspot.subtitleMr : selectedHotspot.subtitleEn}
                </p>
              </div>

              <ul
                className={`space-y-2 text-xs leading-relaxed text-[#002B5B] dark:text-[#ECDBBA] sm:text-sm ${
                  isMr ? 'font-marathi' : ''
                }`}
              >
                {(isMr ? selectedHotspot.detailsMr : selectedHotspot.detailsEn).map((line, i) => (
                  <li
                    key={i}
                    className="rounded-xl border border-[#E4DCCF] bg-[#F9F5EB]/80 p-3 dark:border-[#333333] dark:bg-[#161616]"
                  >
                    {line}
                  </li>
                ))}
              </ul>

              {(selectedHotspot.trapMr || selectedHotspot.trapEn) && (
                <div className="rounded-xl border-l-4 border-[#EA5455] bg-[#EA5455]/[0.08] p-3 dark:border-[#C84B31] dark:bg-[#C84B31]/18">
                  <div
                    className={`flex items-center gap-1.5 text-xs font-bold text-[#EA5455] dark:text-[#FDBA74] ${
                      isMr ? 'font-marathi' : ''
                    }`}
                  >
                    <AlertTriangle className="h-3.5 w-3.5" />
                    <span>{isMr ? 'MPSC -०.२५ सापळा सूचना' : 'MPSC -0.25 Trap Alert'}</span>
                  </div>
                  <p
                    className={`mt-1 text-xs leading-relaxed text-[#002B5B] dark:text-[#ECDBBA] ${
                      isMr ? 'font-marathi' : ''
                    }`}
                  >
                    {isMr ? selectedHotspot.trapMr : selectedHotspot.trapEn}
                  </p>
                </div>
              )}
            </div>
          ) : null}

          <div
            className={`mt-4 rounded-xl border border-[#E4DCCF] bg-[#F9F5EB]/60 px-3 py-2 text-[11px] text-[#57534E] dark:border-[#333333] dark:bg-[#161616]/60 dark:text-[#A89F91] ${
              isMr ? 'font-marathi' : ''
            }`}
          >
            {isMr
              ? 'टिप: भूगोलात १० पैकी ६–७ प्रश्न महाराष्ट्राच्या नकाशा-आधारित तथ्यांवर (नद्या, घाट, सीमा, खनिजे) विचारले जातात.'
              : 'Tip: 6–7 out of 10 Geography MCQs directly test Maharashtra map facts (borders, river sequences, peaks, ghats & minerals).'}
          </div>
        </aside>
      </section>
    </main>
  );
}
