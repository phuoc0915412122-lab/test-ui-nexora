import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Building2,
  Compass,
  ExternalLink,
  Loader2,
  MapPin,
  RotateCcw,
  Send,
} from 'lucide-react';
import {
  getActiveMapCampuses,
  type CampusCategory,
  type CampusCoordinateEntry,
} from '../../data/institutionCoordinates';
import { getCampusesForInstitution } from '../../data/campusNetworkCatalog';
import {
  VIETNAM_BORDER_GEOJSON,
  VIETNAM_MAJOR_ISLANDS,
  VIETNAM_MASK_GEOJSON,
} from '../../data/vietnamBoundaryGeoJson';
import {
  VIETNAM_OVERVIEW_CAMERA,
  resolveCampusMapSearch,
  type CampusMapCameraAction,
  type CampusMapIntent,
  type CampusMapResultItem,
} from '../../services/campusMapSearchService';
import { SectionHeader } from '../../ui/SectionHeader';
import { EmptyStateBanner } from '../../ui/EmptyStateBanner';

interface CampusMapPageProps {
  onSelectSchool: (code: string, campusId?: string) => void;
}

const SAMPLE_PROMPTS = [
  'Vị trí Đại học FPT Cần Thơ',
  'Các trường đào tạo Y khoa',
  'Trường CNTT ở Đà Nẵng',
  'Tìm trường ở Bình Định',
  'Các trường Công an khu vực phía Nam',
];

const CATEGORY_META: Record<CampusCategory, { label: string; color: string }> = {
  PUBLIC: { label: 'Công lập / ĐHQG', color: '#004A99' },
  PRIVATE: { label: 'Tư thục / Quốc tế', color: '#B45309' },
  MILITARY_POLICE: { label: 'Công an / Quân đội', color: '#991B1B' },
  BRANCH: { label: 'Phân hiệu / Cơ sở', color: '#15803D' },
};

function toDefaultResultItems(campuses: CampusCoordinateEntry[]): CampusMapResultItem[] {
  return campuses.map((c) => ({
    ...c,
    matchedMajors: [],
    matchReason: c.province,
  }));
}

function buildPopupElement(
  item: CampusMapResultItem,
  onSelectSchool: (code: string, campusId?: string) => void
): HTMLElement {
  const catMeta = CATEGORY_META[item.category];
  const root = document.createElement('div');
  root.style.minWidth = '230px';
  root.style.maxWidth = '290px';
  root.style.fontFamily = "'Be Vietnam Pro', 'Roboto', system-ui, sans-serif";
  root.style.fontSize = '12px';
  root.style.lineHeight = '1.45';

  const badgeRow = document.createElement('div');
  badgeRow.style.display = 'flex';
  badgeRow.style.flexWrap = 'wrap';
  badgeRow.style.gap = '6px';
  badgeRow.style.marginBottom = '6px';

  const resolveMapBadge = (entry: CampusCoordinateEntry): string => {
    const branch = getCampusesForInstitution(entry.institutionCode).find((c) => c.campusId === entry.campusId);
    return branch?.branchBadge || entry.institutionCode;
  };

  const codePill = document.createElement('span');
  codePill.textContent = resolveMapBadge(item);
  codePill.style.fontFamily = 'ui-monospace, monospace';
  codePill.style.fontWeight = '700';
  codePill.style.fontSize = '11px';
  codePill.style.padding = '2px 7px';
  codePill.style.borderRadius = '4px';
  codePill.style.background = catMeta.color;
  codePill.style.color = '#FFFFFF';
  badgeRow.appendChild(codePill);

  const catPill = document.createElement('span');
  catPill.textContent = catMeta.label;
  catPill.style.fontSize = '11px';
  catPill.style.fontWeight = '600';
  catPill.style.padding = '2px 7px';
  catPill.style.borderRadius = '4px';
  catPill.style.border = '1px solid #CBD5E1';
  catPill.style.color = '#0F172A';
  badgeRow.appendChild(catPill);
  root.appendChild(badgeRow);

  const titleEl = document.createElement('div');
  titleEl.textContent = item.campusName;
  titleEl.style.fontWeight = '700';
  titleEl.style.fontSize = '13px';
  titleEl.style.color = '#004A99';
  titleEl.style.marginBottom = '4px';
  root.appendChild(titleEl);

  const addrEl = document.createElement('div');
  addrEl.textContent = `${item.address}${
    item.province && !item.address.includes(item.province) ? ` · ${item.province}` : ''
  }`;
  addrEl.style.fontSize = '11.5px';
  addrEl.style.color = '#475569';
  addrEl.style.marginBottom = '6px';
  root.appendChild(addrEl);

  if (item.matchedMajors && item.matchedMajors.length > 0) {
    const majorBox = document.createElement('div');
    majorBox.textContent = `Ngành khớp: ${item.matchedMajors.slice(0, 3).join(', ')}`;
    majorBox.style.fontSize = '11px';
    majorBox.style.padding = '4px 7px';
    majorBox.style.borderRadius = '4px';
    majorBox.style.marginBottom = '6px';
    majorBox.style.background = '#EFF6FF';
    majorBox.style.color = '#004A99';
    majorBox.style.fontWeight = '600';
    root.appendChild(majorBox);
  }

  const actionsRow = document.createElement('div');
  actionsRow.style.display = 'flex';
  actionsRow.style.gap = '6px';
  actionsRow.style.marginTop = '8px';

  const profileBtn = document.createElement('button');
  profileBtn.type = 'button';
  profileBtn.textContent = 'Xem hồ sơ trường';
  profileBtn.style.flex = '1';
  profileBtn.style.padding = '6px 8px';
  profileBtn.style.borderRadius = '4px';
  profileBtn.style.border = 'none';
  profileBtn.style.background = '#0B66B2';
  profileBtn.style.color = '#FFFFFF';
  profileBtn.style.fontWeight = '700';
  profileBtn.style.fontSize = '11px';
  profileBtn.style.cursor = 'pointer';
  profileBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    onSelectSchool(item.institutionCode, item.campusId);
  });
  actionsRow.appendChild(profileBtn);

  const gmapLink = document.createElement('a');
  gmapLink.href = `https://www.google.com/maps/search/?api=1&query=${item.lat},${item.lng}`;
  gmapLink.target = '_blank';
  gmapLink.rel = 'noopener noreferrer';
  gmapLink.textContent = 'Google Maps';
  gmapLink.style.flex = '1';
  gmapLink.style.padding = '6px 8px';
  gmapLink.style.borderRadius = '4px';
  gmapLink.style.border = '1px solid #CBD5E1';
  gmapLink.style.background = '#F8FAFC';
  gmapLink.style.color = '#0F172A';
  gmapLink.style.fontWeight = '600';
  gmapLink.style.fontSize = '11px';
  gmapLink.style.textAlign = 'center';
  gmapLink.style.textDecoration = 'none';
  actionsRow.appendChild(gmapLink);

  root.appendChild(actionsRow);
  return root;
}

function createPinIcon(category: CampusCategory, isSelected: boolean): L.DivIcon {
  const color = CATEGORY_META[category].color;
  const size = isSelected ? 18 : 13;
  const ring = isSelected
    ? 'box-shadow: 0 0 0 4px rgba(11, 102, 178, 0.35), 0 2px 8px rgba(0,0,0,0.35);'
    : 'box-shadow: 0 2px 5px rgba(0,0,0,0.3);';
  return L.divIcon({
    className: 'nx-pin-wrapper',
    iconSize: [size + 4, size + 4],
    iconAnchor: [(size + 4) / 2, (size + 4) / 2],
    html: `<span style="display:block;width:${size}px;height:${size}px;border-radius:9999px;background:${color};border:2px solid #ffffff;${ring}"></span>`,
  });
}

export const CampusMapPage: React.FC<CampusMapPageProps> = ({ onSelectSchool }) => {
  const defaultItems = useMemo(() => toDefaultResultItems(getActiveMapCampuses()), []);
  const [displayedItems, setDisplayedItems] = useState<CampusMapResultItem[]>(defaultItems);
  const [statusMessage, setStatusMessage] = useState<string>(
    `Hiển thị ${defaultItems.length} cơ sở đại học trên toàn quốc.`
  );
  const [aliasNotice, setAliasNotice] = useState<string | undefined>(undefined);
  const [emptyState, setEmptyState] = useState<{
    reason: string;
    nationwideCount?: number;
  } | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [queryText, setQueryText] = useState('');
  const [selectedCampusId, setSelectedCampusId] = useState<string | null>(null);
  const [tileFallbackActive, setTileFallbackActive] = useState(false);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markerLayerRef = useRef<L.LayerGroup | null>(null);
  const markerByCampusIdRef = useRef<Map<string, L.Marker>>(new Map());

  // 1. Initialize Leaflet Map locked to Vietnam Territory + Hoàng Sa & Trường Sa
  useEffect(() => {
    const el = mapContainerRef.current;
    if (!el || mapInstanceRef.current) return;

    const vietnamMaxBounds = L.latLngBounds([6.5, 100.5], [24.5, 118.5]);
    const map = L.map(el, {
      center: VIETNAM_OVERVIEW_CAMERA.center,
      zoom: VIETNAM_OVERVIEW_CAMERA.zoom,
      zoomSnap: 0.5,
      minZoom: 5,
      maxZoom: 18,
      maxBounds: vietnamMaxBounds,
      maxBoundsViscosity: 0.92,
      worldCopyJump: false,
    });

    const maskPane = map.createPane('vietnamMaskPane');
    maskPane.style.zIndex = '350';
    maskPane.style.pointerEvents = 'none';

    L.geoJSON(VIETNAM_MASK_GEOJSON as unknown as GeoJSON.GeoJsonObject, {
      pane: 'vietnamMaskPane',
      interactive: false,
      style: {
        fillRule: 'evenodd',
        fillOpacity: 1,
        stroke: false,
        fillColor: '#D8E6F0',
      },
    }).addTo(map);

    L.geoJSON(VIETNAM_BORDER_GEOJSON as unknown as GeoJSON.GeoJsonObject, {
      pane: 'vietnamMaskPane',
      interactive: false,
      style: {
        fill: false,
        color: '#004A99',
        weight: 1.5,
        opacity: 0.8,
      },
    }).addTo(map);

    const markerLayer = L.layerGroup().addTo(map);
    const sovLayer = L.layerGroup().addTo(map);
    const coastalIslandLayer = L.layerGroup();

    for (const island of VIETNAM_MAJOR_ISLANDS) {
      const targetLayer = island.isArchipelago ? sovLayer : coastalIslandLayer;
      L.marker([island.lat, island.lng], {
        interactive: false,
        keyboard: false,
        icon: L.divIcon({
          className: 'nx-sovereignty-wrapper',
          iconSize: island.isArchipelago ? [196, 22] : [116, 18],
          iconAnchor: island.isArchipelago ? [98, 11] : [58, 9],
          html: `<span class="${island.isArchipelago ? 'nx-sovereignty-label' : 'nx-island-label'}">${island.name}</span>`,
        }),
      }).addTo(targetLayer);
    }

    const syncCoastalIslands = () => {
      if (map.getZoom() >= 7) {
        if (!map.hasLayer(coastalIslandLayer)) coastalIslandLayer.addTo(map);
      } else if (map.hasLayer(coastalIslandLayer)) {
        map.removeLayer(coastalIslandLayer);
      }
    };
    syncCoastalIslands();
    map.on('zoomend', syncCoastalIslands);

    mapInstanceRef.current = map;
    markerLayerRef.current = markerLayer;

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => map.invalidateSize({ animate: false }));
      ro.observe(el);
    }

    return () => {
      map.off('zoomend', syncCoastalIslands);
      ro?.disconnect();
      map.remove();
      mapInstanceRef.current = null;
      tileLayerRef.current = null;
      markerLayerRef.current = null;
    };
  }, []);

  // 2. OpenStreetMap Tile Layer
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
      tileLayerRef.current = null;
    }
    const osmStandard = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
    const osmHot = 'https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png';
    const layer = L.tileLayer(tileFallbackActive ? osmHot : osmStandard, {
      subdomains: 'abc',
      maxZoom: 19,
      noWrap: true,
      attribution: '&copy; OpenStreetMap contributors',
    });
    let errCount = 0;
    layer.on('tileerror', () => {
      errCount += 1;
      if (!tileFallbackActive && errCount >= 3) setTileFallbackActive(true);
    });
    layer.addTo(map);
    tileLayerRef.current = layer;
  }, [tileFallbackActive]);

  // 3. Render Markers + Screen-Space Clustering
  useEffect(() => {
    const map = mapInstanceRef.current;
    const markerLayer = markerLayerRef.current;
    if (!map || !markerLayer) return;

    const renderPins = () => {
      markerLayer.clearLayers();
      markerByCampusIdRef.current.clear();

      const zoom = map.getZoom();
      const shouldCluster = zoom < 11 && displayedItems.length > 18;

      if (!shouldCluster) {
        for (const item of displayedItems) {
          const marker = L.marker([item.lat, item.lng], {
            icon: createPinIcon(item.category, item.campusId === selectedCampusId),
          });
          marker.bindPopup(buildPopupElement(item, onSelectSchool), {
            className: 'nx-map-popup',
            maxWidth: 310,
          });
          marker.on('click', () => setSelectedCampusId(item.campusId));
          marker.addTo(markerLayer);
          markerByCampusIdRef.current.set(item.campusId, marker);
        }
        return;
      }

      const cellPx = 42;
      const buckets = new Map<string, CampusMapResultItem[]>();
      for (const item of displayedItems) {
        const pt = map.latLngToLayerPoint([item.lat, item.lng]);
        const key = `${Math.floor(pt.x / cellPx)}_${Math.floor(pt.y / cellPx)}`;
        if (!buckets.has(key)) buckets.set(key, []);
        buckets.get(key)!.push(item);
      }

      for (const group of buckets.values()) {
        if (group.length === 1) {
          const item = group[0];
          const marker = L.marker([item.lat, item.lng], {
            icon: createPinIcon(item.category, item.campusId === selectedCampusId),
          });
          marker.bindPopup(buildPopupElement(item, onSelectSchool), {
            className: 'nx-map-popup',
            maxWidth: 310,
          });
          marker.on('click', () => setSelectedCampusId(item.campusId));
          marker.addTo(markerLayer);
          markerByCampusIdRef.current.set(item.campusId, marker);
        } else {
          const avgLat = group.reduce((s, x) => s + x.lat, 0) / group.length;
          const avgLng = group.reduce((s, x) => s + x.lng, 0) / group.length;
          const clusterMarker = L.marker([avgLat, avgLng], {
            icon: L.divIcon({
              className: 'nx-cluster-wrapper',
              iconSize: [30, 30],
              iconAnchor: [15, 15],
              html: `<span class="nx-cluster-badge">${group.length}</span>`,
            }),
          });
          clusterMarker.on('click', () => {
            const bounds = L.latLngBounds(group.map((g) => [g.lat, g.lng] as [number, number]));
            map.fitBounds(bounds.pad(0.25), { maxZoom: 14 });
          });
          clusterMarker.addTo(markerLayer);
        }
      }
    };

    renderPins();
    map.on('zoomend', renderPins);
    return () => {
      map.off('zoomend', renderPins);
    };
  }, [displayedItems, selectedCampusId, onSelectSchool]);

  const applyCameraAction = (camera: CampusMapCameraAction) => {
    const map = mapInstanceRef.current;
    if (!map) return;
    if (camera.type === 'flyTo' && camera.center) {
      map.flyTo(camera.center, camera.zoom || 15, { duration: 0.7 });
    } else if (camera.type === 'fitBounds' && camera.bounds) {
      map.fitBounds(camera.bounds, { padding: [36, 36], maxZoom: 13 });
    } else {
      map.setView(VIETNAM_OVERVIEW_CAMERA.center, VIETNAM_OVERVIEW_CAMERA.zoom);
    }
  };

  const handleSearch = async (raw?: string) => {
    const q = (raw ?? queryText).trim();
    if (!q) return;
    if (raw) setQueryText(raw);
    setIsSearching(true);
    setEmptyState(null);
    setAliasNotice(undefined);

    try {
      const res = await resolveCampusMapSearch(q);
      setAliasNotice(res.aliasNotice);
      if (res.status === 'empty') {
        setDisplayedItems([]);
        setEmptyState({
          reason: res.emptyReason || 'Không tìm thấy cơ sở phù hợp.',
          nationwideCount: res.nationwideCount,
        });
        setStatusMessage(res.emptyReason || 'Không có kết quả.');
      } else {
        setDisplayedItems(res.items);
        setStatusMessage(
          `Tìm thấy ${res.items.length} cơ sở phù hợp (${res.intent === 'major_only' ? 'toàn quốc' : 'theo bộ lọc'}).`
        );
        applyCameraAction(res.camera);
        if (res.items.length === 1) {
          setSelectedCampusId(res.items[0].campusId);
        }
      }
    } finally {
      setIsSearching(false);
    }
  };

  const handleReset = () => {
    setQueryText('');
    setDisplayedItems(defaultItems);
    setEmptyState(null);
    setAliasNotice(undefined);
    setSelectedCampusId(null);
    setStatusMessage(`Hiển thị ${defaultItems.length} cơ sở đại học trên toàn quốc.`);
    mapInstanceRef.current?.setView(VIETNAM_OVERVIEW_CAMERA.center, VIETNAM_OVERVIEW_CAMERA.zoom);
  };

  const focusCampusCard = (item: CampusMapResultItem) => {
    setSelectedCampusId(item.campusId);
    mapInstanceRef.current?.flyTo([item.lat, item.lng], 15, { duration: 0.6 });
    const marker = markerByCampusIdRef.current.get(item.campusId);
    marker?.openPopup();
  };

  return (
    <div id="nx-campus-map-root" className="max-w-7xl mx-auto px-3 sm:px-6 pt-8 pb-6 sm:py-8 space-y-5 text-xs text-[#0F172A] scroll-mt-14">
      <SectionHeader
        as="h1"
        title={`BẢN ĐỒ ${defaultItems.length} CƠ SỞ ĐẠI HỌC VIỆT NAM (34 TỈNH/THÀNH & QUẦN ĐẢO)`}
        subtitle="Hỗ trợ tìm kiếm theo tên trường, phân hiệu, ngành học, 34 tỉnh/thành mới và tên tỉnh cũ (Bình Định, Sóc Trăng, Thừa Thiên Huế...)."
        rightSlot={
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[#004A99] font-bold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Toàn Việt Nam</span>
          </button>
        }
      />

      {/* Search & Sample Prompts */}
      <div className="rounded-[2px] border border-hairline bg-[#F8FAFC] p-4 space-y-2.5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSearch();
          }}
          className="flex flex-col sm:flex-row gap-2"
        >
          <input
            type="text"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Nhập truy vấn bản đồ (VD: Vị trí Đại học FPT Cần Thơ, Trường CNTT ở Đà Nẵng, Tìm trường ở Bình Định)..."
            className="flex-1 px-3 py-2 rounded-md border border-[#B8C4D0] bg-white text-xs"
          />
          <button
            type="submit"
            disabled={isSearching}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md text-white font-bold cursor-pointer disabled:opacity-60"
            style={{ backgroundColor: 'var(--nx-accent, #0B66B2)' }}
          >
            {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            <span>Tìm trên bản đồ</span>
          </button>
        </form>

        <div className="flex flex-wrap gap-1.5">
          {SAMPLE_PROMPTS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => handleSearch(p)}
              className="px-2.5 py-1 rounded bg-white border border-[#93C5FD] hover:bg-[#EFF6FF] text-[#004A99] font-semibold text-[11px] cursor-pointer"
            >
              {p}
            </button>
          ))}
        </div>

        {aliasNotice && (
          <div className="p-2.5 rounded bg-[#EFF6FF] border border-[#93C5FD] text-[#004A99] font-semibold">
            {aliasNotice}
          </div>
        )}
      </div>

      {/* Map + Results Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-8 rounded-[2px] border border-[#B8C4D0] overflow-hidden bg-white flex flex-col">
          <div
            ref={mapContainerRef}
            className="nx-leaflet-container w-full h-[460px] lg:h-[560px]"
            aria-label="Bản đồ cơ sở đại học Việt Nam"
          />
          <div className="px-3.5 py-2 bg-[#F8FAFC] border-t border-[#D8DDE2] flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <span className="font-semibold text-[#004A99]">{statusMessage}</span>
            <div className="flex flex-wrap gap-3">
              {Object.entries(CATEGORY_META).map(([k, v]) => (
                <span key={k} className="inline-flex items-center gap-1">
                  <span
                    className="w-2.5 h-2.5 rounded-full inline-block"
                    style={{ backgroundColor: v.color }}
                    aria-hidden="true"
                  />
                  <span>{v.label}</span>
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 rounded-[2px] border border-hairline bg-white flex flex-col max-h-[600px]">
          <div className="px-3.5 py-2.5 bg-brand-deep text-white font-bold uppercase flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Compass className="w-4 h-4" aria-hidden="true" />
              <span>Danh sách Cơ sở ({displayedItems.length})</span>
            </span>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-[#D8DDE2] p-2.5 space-y-1.5">
            {emptyState ? (
              <EmptyStateBanner
                variant="empty"
                title="Không có cơ sở khớp tại khu vực này"
                description={
                  emptyState.nationwideCount
                    ? `${emptyState.reason} (Có ${emptyState.nationwideCount} trường đào tạo ngành này trên toàn quốc).`
                    : emptyState.reason
                }
                actionLabel="Hiển thị toàn quốc"
                onAction={handleReset}
              />
            ) : (
              displayedItems.slice(0, 60).map((item) => {
                const selected = selectedCampusId === item.campusId;
                return (
                  <div
                    key={item.campusId}
                    onClick={() => focusCampusCard(item)}
                    className={`p-3 rounded border cursor-pointer space-y-1 ${
                      selected
                        ? 'bg-[#EFF6FF] border-[#0B66B2]'
                        : 'bg-white border-[#D8DDE2] hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="px-2 py-0.5 rounded text-white font-mono font-bold text-[10px]"
                        style={{ backgroundColor: CATEGORY_META[item.category].color }}
                      >
                        {getCampusesForInstitution(item.institutionCode).find((c) => c.campusId === item.campusId)?.branchBadge ||
                          item.institutionCode}
                      </span>
                      <span className="text-[11px] font-semibold text-[#475569]">{item.province}</span>
                    </div>
                    <div className="font-bold text-[#0F172A]">{item.campusName}</div>
                    <div className="text-[11px] text-[#475569] flex items-start gap-1">
                      <MapPin className="w-3 h-3 text-[#0B66B2] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{item.address}</span>
                    </div>
                    <div className="pt-1 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectSchool(item.institutionCode, item.campusId);
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0B66B2] hover:underline cursor-pointer"
                      >
                        <Building2 className="w-3 h-3" aria-hidden="true" />
                        <span>Hồ sơ trường</span>
                      </button>
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${item.lat},${item.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 text-[11px] text-[#475569] hover:text-[#004A99]"
                      >
                        <span>Chỉ đường</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
