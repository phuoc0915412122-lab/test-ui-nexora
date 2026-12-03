import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { motion, AnimatePresence } from 'motion/react';
import {
  Compass,
  Loader2,
  MapPin,
  Navigation,
  RotateCcw,
  Send,
  Sparkles,
  Trash2,
  WifiOff,
  Building2,
  ExternalLink
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { MajorPixelReveal } from './MajorPixelReveal';
import {
  getActiveMapCampuses,
  type CampusCategory,
  type CampusCoordinateEntry
} from '../data/institutionCoordinates';
import {
  VIETNAM_BORDER_GEOJSON,
  VIETNAM_MAJOR_ISLANDS,
  VIETNAM_MASK_GEOJSON
} from '../data/vietnamBoundaryGeoJson';
import {
  resolveCampusMapSearch,
  VIETNAM_OVERVIEW_CAMERA,
  type CampusMapCameraAction,
  type CampusMapIntent,
  type CampusMapResultItem
} from '../services/campusMapSearchService';
import { sfx } from '../services/soundEffects';

interface CampusMapWorkspaceProps {
  onSelectSchool: (code: string, campusId?: string) => void;
}

type CampusMapViewState =
  | { status: 'idle'; items: CampusMapResultItem[]; summary: string }
  | { status: 'loading'; query: string; previousItems: CampusMapResultItem[] }
  | {
      status: 'success';
      intent: CampusMapIntent;
      items: CampusMapResultItem[];
      summary: string;
      usedFallback: boolean;
      fallbackNotice?: string;
    }
  | {
      status: 'empty';
      intent: CampusMapIntent;
      reason: string;
      nationwideCount?: number;
      usedFallback: boolean;
      originalQuery: string;
    };

interface MapChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  items?: CampusMapResultItem[];
  emptyReason?: string;
  nationwideCount?: number;
  originalQuery?: string;
  usedFallback?: boolean;
  fallbackNotice?: string;
  aliasNotice?: string;
}

const SAMPLE_PROMPTS = [
  'Vị trí ĐH FPT Cần Thơ',
  'Các trường đào tạo Y khoa',
  'Trường CNTT ở Đà Nẵng',
  'Các trường Công an khu vực phía Nam'
];

const CATEGORY_META: Record<CampusCategory, { label: string; color: string; badgeBg: string; badgeText: string }> = {
  PUBLIC: {
    label: 'Công lập / ĐHQG',
    color: '#2563EB',
    badgeBg: 'rgba(37, 99, 235, 0.16)',
    badgeText: '#60A5FA'
  },
  PRIVATE: {
    label: 'Tư thục / Quốc tế',
    color: '#D97706',
    badgeBg: 'rgba(217, 119, 6, 0.16)',
    badgeText: '#FBBF24'
  },
  MILITARY_POLICE: {
    label: 'Công an / Quân đội',
    color: '#DC2626',
    badgeBg: 'rgba(220, 38, 38, 0.16)',
    badgeText: '#F87171'
  },
  BRANCH: {
    label: 'Phân hiệu / Cơ sở',
    color: '#059669',
    badgeBg: 'rgba(5, 150, 105, 0.16)',
    badgeText: '#34D399'
  }
};

function toDefaultResultItems(campuses: CampusCoordinateEntry[]): CampusMapResultItem[] {
  return campuses.map((c) => ({
    ...c,
    matchedMajors: [],
    matchReason: c.province
  }));
}

function buildInitialGreeting(): MapChatMessage {
  return {
    id: 'welcome',
    role: 'assistant',
    text: 'Nhập tên trường, phân hiệu, tỉnh/thành phố hoặc ngành học để tìm vị trí chính xác trên bản đồ Việt Nam (hỗ trợ cả 3 kịch bản: theo địa điểm/trường, theo ngành toàn quốc hoặc kết hợp cả hai).'
  };
}

/**
 * Xây dựng nội dung Popup an toàn bằng DOM thuần và textContent (tránh chèn markup thô)
 */
function buildPopupElement(
  item: CampusMapResultItem,
  isLight: boolean,
  onSelectSchool: (code: string, campusId?: string) => void
): HTMLElement {
  const catMeta = CATEGORY_META[item.category];
  const root = document.createElement('div');
  root.style.minWidth = '240px';
  root.style.maxWidth = '300px';
  root.style.fontFamily = "'Be Vietnam Pro', 'Roboto', system-ui, sans-serif";
  root.style.fontSize = '12px';
  root.style.lineHeight = '1.45';
  root.style.padding = '4px 2px';

  // Header badges
  const badgeRow = document.createElement('div');
  badgeRow.style.display = 'flex';
  badgeRow.style.flexWrap = 'wrap';
  badgeRow.style.alignItems = 'center';
  badgeRow.style.gap = '6px';
  badgeRow.style.marginBottom = '6px';

  const codePill = document.createElement('span');
  codePill.textContent = item.institutionCode;
  codePill.style.fontFamily = 'ui-monospace, SFMono-Regular, monospace';
  codePill.style.fontWeight = '700';
  codePill.style.fontSize = '11px';
  codePill.style.padding = '2px 7px';
  codePill.style.borderRadius = '6px';
  codePill.style.background = catMeta.color;
  codePill.style.color = '#FFFFFF';
  badgeRow.appendChild(codePill);

  const catPill = document.createElement('span');
  catPill.textContent = catMeta.label;
  catPill.style.fontSize = '11px';
  catPill.style.fontWeight = '600';
  catPill.style.padding = '2px 7px';
  catPill.style.borderRadius = '6px';
  catPill.style.border = `1px solid ${isLight ? '#D8C8B0' : '#334155'}`;
  catPill.style.color = isLight ? '#5C4F42' : '#CBD5E1';
  badgeRow.appendChild(catPill);
  root.appendChild(badgeRow);

  // Title
  const titleEl = document.createElement('div');
  titleEl.textContent = item.campusName;
  titleEl.style.fontWeight = '700';
  titleEl.style.fontSize = '13.5px';
  titleEl.style.marginBottom = '4px';
  titleEl.style.color = isLight ? '#1F1A15' : '#FFFFFF';
  root.appendChild(titleEl);

  // Address
  const addrEl = document.createElement('div');
  addrEl.textContent = `${item.address}${item.province && !item.address.includes(item.province) ? ` · ${item.province}` : ''}`;
  addrEl.style.fontSize = '11.5px';
  addrEl.style.color = isLight ? '#5C4F42' : '#CBD5E1';
  addrEl.style.marginBottom = '6px';
  root.appendChild(addrEl);

  // Matched majors if present
  if (item.matchedMajors && item.matchedMajors.length > 0) {
    const majorBox = document.createElement('div');
    majorBox.textContent = `Ngành khớp: ${item.matchedMajors.slice(0, 3).join(', ')}`;
    majorBox.style.fontSize = '11px';
    majorBox.style.padding = '4px 7px';
    majorBox.style.borderRadius = '6px';
    majorBox.style.marginBottom = '6px';
    majorBox.style.background = isLight ? '#EFE7D8' : 'rgba(37, 99, 235, 0.16)';
    majorBox.style.color = isLight ? '#1E3A5F' : '#93C5FD';
    majorBox.style.fontWeight = '600';
    root.appendChild(majorBox);
  }

  // Fallback precision note
  if (item.precision === 'district_fallback') {
    const precNote = document.createElement('div');
    precNote.textContent = 'Tọa độ ước lượng theo khu vực';
    precNote.style.fontSize = '10.5px';
    precNote.style.fontStyle = 'italic';
    precNote.style.color = isLight ? '#9A551C' : '#FBBF24';
    precNote.style.marginBottom = '8px';
    root.appendChild(precNote);
  }

  // Action buttons
  const actionsRow = document.createElement('div');
  actionsRow.style.display = 'flex';
  actionsRow.style.gap = '6px';
  actionsRow.style.marginTop = '8px';

  const profileBtn = document.createElement('button');
  profileBtn.type = 'button';
  profileBtn.textContent = 'Xem hồ sơ trường';
  profileBtn.style.flex = '1';
  profileBtn.style.padding = '6px 8px';
  profileBtn.style.borderRadius = '8px';
  profileBtn.style.border = 'none';
  profileBtn.style.background = isLight ? '#1E3A5F' : '#2563EB';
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
  gmapLink.textContent = 'Chỉ đường Google Maps';
  gmapLink.style.flex = '1';
  gmapLink.style.padding = '6px 8px';
  gmapLink.style.borderRadius = '8px';
  gmapLink.style.border = `1px solid ${isLight ? '#D8C8B0' : '#334155'}`;
  gmapLink.style.background = isLight ? '#F4EDE0' : '#1E293B';
  gmapLink.style.color = isLight ? '#1F1A15' : '#E2E8F0';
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
  const ring = isSelected ? 'box-shadow: 0 0 0 4px rgba(56, 189, 248, 0.45), 0 2px 8px rgba(0,0,0,0.45);' : 'box-shadow: 0 2px 6px rgba(0,0,0,0.4);';
  return L.divIcon({
    className: 'nx-pin-wrapper',
    iconSize: [size + 4, size + 4],
    iconAnchor: [(size + 4) / 2, (size + 4) / 2],
    html: `<span style="display:block;width:${size}px;height:${size}px;border-radius:9999px;background:${color};border:2px solid #ffffff;${ring}transition:transform 0.15s ease;"></span>`
  });
}

export const CampusMapWorkspace: React.FC<CampusMapWorkspaceProps> = ({ onSelectSchool }) => {
  const { isLightSurface: isLight } = useTheme();

  const defaultItems = useMemo(() => toDefaultResultItems(getActiveMapCampuses()), []);
  const [mapState, setMapState] = useState<CampusMapViewState>({
    status: 'idle',
    items: defaultItems,
    summary: `Hiển thị ${defaultItems.length} cơ sở đại học trên toàn quốc.`
  });
  const [messages, setMessages] = useState<MapChatMessage[]>([buildInitialGreeting()]);
  const [inputValue, setInputValue] = useState('');
  const [selectedCampusId, setSelectedCampusId] = useState<string | null>(null);
  const [expandedListMsgIds, setExpandedListMsgIds] = useState<Record<string, boolean>>({});
  const [tileFallbackActive, setTileFallbackActive] = useState(false);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const maskLayerRef = useRef<L.GeoJSON | null>(null);
  const borderLayerRef = useRef<L.GeoJSON | null>(null);
  const markerLayerRef = useRef<L.LayerGroup | null>(null);
  const sovereigntyLayerRef = useRef<L.LayerGroup | null>(null);
  const markerByCampusIdRef = useRef<Map<string, L.Marker>>(new Map());
  const chatScrollRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  const displayedItems = useMemo(() => {
    if (mapState.status === 'loading') return mapState.previousItems;
    if (mapState.status === 'empty') return [];
    return mapState.items;
  }, [mapState]);

  const uniqueSchoolCount = useMemo(
    () => new Set(displayedItems.map((i) => i.institutionCode)).size,
    [displayedItems]
  );

  // 1. Khởi tạo bản đồ Leaflet chỉ hiển thị lãnh thổ & hải đảo Việt Nam (Mặt nạ đảo ngược che quốc gia ngoài VN)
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
      worldCopyJump: false
    });

    // Pane riêng cho mặt nạ nằm trên tilePane (200) và dưới overlay/marker/popup (400+)
    const maskPane = map.createPane('vietnamMaskPane');
    maskPane.style.zIndex = '350';
    maskPane.style.pointerEvents = 'none';

    const maskLayer = L.geoJSON(VIETNAM_MASK_GEOJSON as unknown as GeoJSON.GeoJsonObject, {
      pane: 'vietnamMaskPane',
      interactive: false,
      style: {
        fillRule: 'evenodd',
        fillOpacity: 1,
        stroke: false,
        fillColor: isLight ? '#D8E6F0' : '#0B1220'
      }
    }).addTo(map);

    const borderLayer = L.geoJSON(VIETNAM_BORDER_GEOJSON as unknown as GeoJSON.GeoJsonObject, {
      pane: 'vietnamMaskPane',
      interactive: false,
      style: {
        fill: false,
        color: isLight ? '#1E3A5F' : '#3B82F6',
        weight: 1.4,
        opacity: isLight ? 0.72 : 0.78
      }
    }).addTo(map);

    const markerLayer = L.layerGroup().addTo(map);
    const sovLayer = L.layerGroup().addTo(map);

    // Gắn nhãn chủ quyền Hoàng Sa, Trường Sa & các đảo lớn thuộc chủ quyền Việt Nam
    for (const island of VIETNAM_MAJOR_ISLANDS) {
      L.marker([island.lat, island.lng], {
        interactive: false,
        keyboard: false,
        icon: L.divIcon({
          className: 'nx-sovereignty-wrapper',
          iconSize: island.isArchipelago ? [196, 22] : [116, 18],
          iconAnchor: island.isArchipelago ? [98, 11] : [58, 9],
          html: `<span class="${island.isArchipelago ? 'nx-sovereignty-label' : 'nx-island-label'}">${island.name}</span>`
        })
      }).addTo(sovLayer);
    }

    mapInstanceRef.current = map;
    maskLayerRef.current = maskLayer;
    borderLayerRef.current = borderLayer;
    markerLayerRef.current = markerLayer;
    sovereigntyLayerRef.current = sovLayer;

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => {
        map.invalidateSize({ animate: false });
      });
      ro.observe(el);
    }

    return () => {
      ro?.disconnect();
      map.remove();
      mapInstanceRef.current = null;
      tileLayerRef.current = null;
      maskLayerRef.current = null;
      borderLayerRef.current = null;
      markerLayerRef.current = null;
      sovereigntyLayerRef.current = null;
    };
  }, []);

  // 2. Lớp bản đồ nền OpenStreetMap & đồng bộ màu mặt nạ Việt Nam theo Light / Dark Mode
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    const containerEl = map.getContainer();
    if (isLight) {
      containerEl.classList.remove('nx-leaflet-dark-tiles');
    } else {
      containerEl.classList.add('nx-leaflet-dark-tiles');
    }

    if (maskLayerRef.current) {
      maskLayerRef.current.setStyle({
        fillColor: isLight ? '#D8E6F0' : '#0B1220',
        fillOpacity: 1,
        stroke: false
      });
    }
    if (borderLayerRef.current) {
      borderLayerRef.current.setStyle({
        color: isLight ? '#1E3A5F' : '#3B82F6',
        weight: 1.4,
        opacity: isLight ? 0.72 : 0.78,
        fill: false
      });
    }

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
      attribution: '&copy; OpenStreetMap contributors'
    });

    let errCount = 0;
    layer.on('tileerror', () => {
      errCount += 1;
      if (!tileFallbackActive && errCount >= 3) {
        setTileFallbackActive(true);
      }
    });

    layer.addTo(map);
    tileLayerRef.current = layer;
  }, [isLight, tileFallbackActive]);

  const triggerArrivalRing = (lat: number, lng: number) => {
    const map = mapInstanceRef.current;
    const layer = sovereigntyLayerRef.current;
    if (!map || !layer) return;
    const reducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const ringMarker = L.marker([lat, lng], {
      interactive: false,
      keyboard: false,
      zIndexOffset: 850,
      icon: L.divIcon({
        className: 'nx-arrival-wrapper',
        iconSize: [36, 36],
        iconAnchor: [18, 18],
        html: '<div class="nx-map-arrival-ring"></div>'
      })
    }).addTo(layer);

    window.setTimeout(() => {
      if (layer.hasLayer(ringMarker)) {
        layer.removeLayer(ringMarker);
      }
    }, 820);
  };

  // 3. Render markers + thuật toán gom cụm screen-space pixel grid theo mức zoom
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layer = markerLayerRef.current;
    if (!map || !layer) return;

    const renderClusteredMarkers = () => {
      layer.clearLayers();
      markerByCampusIdRef.current.clear();

      if (displayedItems.length === 0) return;

      const zoom = map.getZoom();
      // Khi chỉ có <= 25 điểm hoặc đã zoom cận cảnh (>= 12.5), hiển thị trực tiếp từng marker để bấm & mở Popup nhanh
      const useClustering = zoom < 12.5 && displayedItems.length > 25;

      if (!useClustering) {
        for (const item of displayedItems) {
          const isSel = selectedCampusId === item.campusId;
          const marker = L.marker([item.lat, item.lng], {
            icon: createPinIcon(item.category, isSel),
            zIndexOffset: isSel ? 900 : 100
          });
          marker.bindPopup(() => buildPopupElement(item, isLight, onSelectSchool), {
            className: 'nx-map-popup',
            maxWidth: 320
          });
          marker.on('click', () => {
            setSelectedCampusId(item.campusId);
            requestAnimationFrame(() => {
              const target = markerByCampusIdRef.current.get(item.campusId);
              target?.openPopup();
            });
            const cardEl = cardRefs.current.get(item.campusId);
            if (cardEl) {
              cardEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
          });
          marker.addTo(layer);
          markerByCampusIdRef.current.set(item.campusId, marker);
        }
        return;
      }

      // Gom cụm theo ô pixel 46x46 trên khung chiếu hiện tại
      const CELL_SIZE = 46;
      const buckets = new Map<string, CampusMapResultItem[]>();

      for (const item of displayedItems) {
        // Luôn tách riêng điểm đang được chọn khỏi cụm
        if (selectedCampusId === item.campusId) {
          const marker = L.marker([item.lat, item.lng], {
            icon: createPinIcon(item.category, true),
            zIndexOffset: 900
          });
          marker.bindPopup(() => buildPopupElement(item, isLight, onSelectSchool), {
            className: 'nx-map-popup',
            maxWidth: 320
          });
          marker.addTo(layer);
          markerByCampusIdRef.current.set(item.campusId, marker);
          continue;
        }
        const pt = map.latLngToLayerPoint([item.lat, item.lng]);
        const key = `${Math.floor(pt.x / CELL_SIZE)}:${Math.floor(pt.y / CELL_SIZE)}`;
        const group = buckets.get(key);
        if (group) group.push(item);
        else buckets.set(key, [item]);
      }

      for (const group of buckets.values()) {
        if (group.length === 1) {
          const item = group[0];
          const marker = L.marker([item.lat, item.lng], {
            icon: createPinIcon(item.category, false)
          });
          marker.bindPopup(() => buildPopupElement(item, isLight, onSelectSchool), {
            className: 'nx-map-popup',
            maxWidth: 320
          });
          marker.on('click', () => {
            setSelectedCampusId(item.campusId);
            requestAnimationFrame(() => {
              const target = markerByCampusIdRef.current.get(item.campusId);
              target?.openPopup();
            });
            const cardEl = cardRefs.current.get(item.campusId);
            if (cardEl) {
              cardEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
          });
          marker.addTo(layer);
          markerByCampusIdRef.current.set(item.campusId, marker);
        } else {
          const avgLat = group.reduce((s, g) => s + g.lat, 0) / group.length;
          const avgLng = group.reduce((s, g) => s + g.lng, 0) / group.length;
          const diameter = group.length >= 50 ? 40 : group.length >= 15 ? 34 : 28;
          const clusterMarker = L.marker([avgLat, avgLng], {
            icon: L.divIcon({
              className: 'nx-cluster-wrapper',
              iconSize: [diameter, diameter],
              iconAnchor: [diameter / 2, diameter / 2],
              html: `<div class="nx-cluster-badge" style="width:${diameter}px;height:${diameter}px;">${group.length}</div>`
            })
          });
          clusterMarker.on('click', () => {
            const bounds = L.latLngBounds(group.map((g) => [g.lat, g.lng] as [number, number]));
            map.fitBounds(bounds.pad(0.18), { maxZoom: 14, animate: true });
          });
          clusterMarker.addTo(layer);
        }
      }
    };

    renderClusteredMarkers();
    map.on('zoomend', renderClusteredMarkers);
    return () => {
      map.off('zoomend', renderClusteredMarkers);
    };
  }, [displayedItems, selectedCampusId, isLight, onSelectSchool]);

  const applyCameraAction = (camera: CampusMapCameraAction, items: CampusMapResultItem[]) => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (camera.type === 'vietnamOverview') {
      map.flyTo(camera.center, camera.zoom, { duration: 0.7 });
      return;
    }

    if (camera.type === 'flyTo') {
      setSelectedCampusId(camera.targetCampusId);
      map.flyTo(camera.center, camera.zoom, { duration: 0.8 });
      const targetItem = items.find((i) => i.campusId === camera.targetCampusId) || items[0];
      if (targetItem) {
        triggerArrivalRing(targetItem.lat, targetItem.lng);
        setTimeout(() => {
          const m = markerByCampusIdRef.current.get(targetItem.campusId);
          if (m) m.openPopup();
        }, 420);
      }
      return;
    }

    if (camera.type === 'fitBounds') {
      const bounds = L.latLngBounds(camera.bounds[0], camera.bounds[1]);
      map.fitBounds(bounds, { maxZoom: camera.maxZoom, padding: [36, 36], animate: true });
    }
  };

  const handleFocusCampus = (item: CampusMapResultItem) => {
    sfx.playUiSelect();
    setSelectedCampusId(item.campusId);
    const map = mapInstanceRef.current;
    if (!map) return;

    map.flyTo([item.lat, item.lng], 15, { duration: 0.75 });
    triggerArrivalRing(item.lat, item.lng);
    setTimeout(() => {
      const m = markerByCampusIdRef.current.get(item.campusId);
      if (m) {
        m.openPopup();
      } else {
        const retryMarker = markerByCampusIdRef.current.get(item.campusId);
        if (retryMarker) retryMarker.openPopup();
      }
    }, 520);
  };

  const handleResetToVietnam = () => {
    sfx.playUiClick();
    setSelectedCampusId(null);
    setMapState({
      status: 'idle',
      items: defaultItems,
      summary: `Hiển thị ${defaultItems.length} cơ sở đại học trên toàn quốc.`
    });
    const map = mapInstanceRef.current;
    if (map) {
      map.closePopup();
      map.flyTo(VIETNAM_OVERVIEW_CAMERA.center, VIETNAM_OVERVIEW_CAMERA.zoom, { duration: 0.7 });
    }
  };

  const handleClearChat = () => {
    sfx.playUiClick();
    setMessages([buildInitialGreeting()]);
    setExpandedListMsgIds({});
    handleResetToVietnam();
  };

  const handleRunQuery = async (queryText: string) => {
    const trimmed = queryText.trim();
    if (!trimmed || mapState.status === 'loading') return;

    sfx.playUiClick();
    setInputValue('');
    setSelectedCampusId(null);

    const prevItems = displayedItems;
    const userMsg: MapChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed
    };

    setMessages((prev) => [...prev, userMsg]);
    setMapState({
      status: 'loading',
      query: trimmed,
      previousItems: prevItems
    });

    const result = await resolveCampusMapSearch(trimmed);

    if (result.status === 'empty') {
      const assistantMsg: MapChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: result.summary,
        emptyReason: result.emptyReason,
        nationwideCount: result.nationwideCount,
        originalQuery: trimmed,
        usedFallback: result.usedFallback,
        fallbackNotice: result.fallbackNotice,
        aliasNotice: result.aliasNotice
      };
      setMessages((prev) => [...prev, assistantMsg]);
      setMapState({
        status: 'empty',
        intent: result.intent,
        reason: result.emptyReason || result.summary,
        nationwideCount: result.nationwideCount,
        usedFallback: result.usedFallback,
        originalQuery: trimmed
      });
      return;
    }

    const assistantMsg: MapChatMessage = {
      id: `a-${Date.now()}`,
      role: 'assistant',
      text: result.summary,
      items: result.items,
      usedFallback: result.usedFallback,
      fallbackNotice: result.fallbackNotice,
      aliasNotice: result.aliasNotice
    };
    setMessages((prev) => [...prev, assistantMsg]);
    setMapState({
      status: 'success',
      intent: result.intent,
      items: result.items,
      summary: result.summary,
      usedFallback: result.usedFallback,
      fallbackNotice: result.fallbackNotice
    });

    applyCameraAction(result.camera, result.items);
  };

  useEffect(() => {
    const el = chatScrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages.length, mapState.status]);

  return (
    <div className="max-w-[1440px] mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-4">
      {/* Compact Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2 text-[11px] font-mono text-blue-400 font-bold uppercase tracking-wider">
            <Compass className="w-3.5 h-3.5" />
            <span>Bản Đồ Cơ Sở Đào Tạo Việt Nam · Tìm Kiếm Vị Trí Kết Hợp AI</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight font-sans">
            Bản Đồ Địa Điểm 300 Đại Học &amp; Phân Hiệu
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
          <span className="px-2.5 py-1 rounded-full bg-[#121723] border border-slate-700 text-slate-200">
            Đang hiển thị: <strong className="text-cyan-300">{displayedItems.length}</strong> cơ sở ({uniqueSchoolCount} trường)
          </span>
        </div>
      </div>

      {/* Split View: Left 62% Leaflet Map + Right 38% AI Location Chat */}
      <div className="flex flex-col lg:flex-row gap-4 items-stretch">
        {/* KHUNG 1: BẢN ĐỒ TƯƠNG TÁC */}
        <div className="w-full lg:w-[62%] rounded-2xl border border-slate-800 bg-[#0D1119] overflow-hidden flex flex-col shadow-xl">
          <div className="relative h-[420px] sm:h-[520px] lg:h-[calc(100dvh-225px)] min-h-[420px]">
            <div ref={mapContainerRef} className="nx-leaflet-container w-full h-full z-10" />

            {/* Floating top-right action button */}
            <div className="absolute top-3 right-3 z-[450] flex items-center gap-2">
              {mapState.status === 'loading' && (
                <div className="px-3 py-1.5 rounded-xl bg-[#0F141F]/95 border border-blue-500/40 text-xs font-medium text-blue-200 flex items-center gap-1.5 shadow-lg">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-400" />
                  <span>Đang phân tích vị trí...</span>
                </div>
              )}
              <button
                type="button"
                onClick={handleResetToVietnam}
                className="px-3 py-1.5 rounded-xl bg-[#0F141F]/95 hover:bg-[#1E293B] border border-slate-700 text-xs font-bold text-white flex items-center gap-1.5 shadow-lg cursor-pointer transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5 text-cyan-400" />
                <span>Về toàn cảnh Việt Nam</span>
              </button>
            </div>

            {/* Empty Overlay Card inside Map when 0 results */}
            {mapState.status === 'empty' && (
              <div className="absolute inset-x-4 bottom-4 z-[450] rounded-xl border border-amber-500/40 bg-[#121622]/98 p-3.5 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="space-y-0.5 text-xs">
                  <div className="font-bold text-amber-300">Không có cơ sở khớp điều kiện tại khu vực đang lọc</div>
                  <p className="text-slate-300 leading-relaxed">{mapState.reason}</p>
                </div>
                <button
                  type="button"
                  onClick={handleResetToVietnam}
                  className="shrink-0 px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/50 text-amber-200 font-bold text-xs cursor-pointer"
                >
                  Đặt lại bản đồ
                </button>
              </div>
            )}
          </div>

          {/* Map Color Legend Bar */}
          <div className="px-4 py-2.5 border-t border-slate-800 bg-[#111520] flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <div className="flex flex-wrap items-center gap-3">
              {(Object.keys(CATEGORY_META) as CampusCategory[]).map((cat) => (
                <span key={cat} className="inline-flex items-center gap-1.5 text-slate-300 font-medium">
                  <span
                    className="w-2.5 h-2.5 rounded-full inline-block border border-white/80"
                    style={{ backgroundColor: CATEGORY_META[cat].color }}
                  />
                  <span>{CATEGORY_META[cat].label}</span>
                </span>
              ))}
            </div>
            <span className="text-slate-400 font-mono">
              Tâm VN: 16.05°N, 108.21°E · Zoom ≥ 13 tách cụm tự động
            </span>
          </div>
        </div>

        {/* KHUNG 2: KHUNG CHAT TÌM KIẾM VỊ TRÍ AI */}
        <div className="w-full lg:w-[38%] rounded-2xl border border-slate-800 bg-[#0F131D] flex flex-col h-[500px] lg:h-[calc(100dvh-181px)] min-h-[460px] shadow-xl overflow-hidden">
          {/* Chat Header */}
          <div className="px-4 py-3 border-b border-slate-800 bg-[#141926] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-blue-600/20 border border-blue-500/40 flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4 text-blue-400" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-white truncate">Tìm Kiếm Vị Trí Bằng AI</div>
                <div className="text-[11px] text-slate-400 truncate">Hỗ trợ trường, phân hiệu, tỉnh/miền &amp; ngành học</div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleClearChat}
              title="Xóa lịch sử chat và đặt lại bản đồ"
              className="px-2.5 py-1.5 rounded-lg border border-slate-700 hover:border-slate-500 bg-[#0F131D] text-[11px] font-semibold text-slate-300 hover:text-white flex items-center gap-1 cursor-pointer shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Xóa lịch sử</span>
            </button>
          </div>

          {/* Sample Prompt Chips */}
          <div className="px-3.5 py-2.5 border-b border-slate-800/80 bg-[#111622] flex flex-nowrap lg:flex-wrap gap-1.5 overflow-x-auto no-scrollbar shrink-0">
            {SAMPLE_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={mapState.status === 'loading'}
                onClick={() => void handleRunQuery(prompt)}
                className="shrink-0 whitespace-nowrap px-2.5 py-1 rounded-full bg-[#182032] hover:bg-blue-600/25 border border-slate-700 hover:border-blue-500/50 text-[11px] font-medium text-slate-200 hover:text-white transition-colors cursor-pointer disabled:opacity-50"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Chat Message History */}
          <div
            ref={chatScrollRef}
            data-lenis-prevent="true"
            className="flex-1 overflow-y-auto p-3.5 space-y-3.5 overscroll-contain"
          >
            <AnimatePresence initial={false}>
              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                const totalItems = msg.items?.length ?? 0;
                const isExpanded = !!expandedListMsgIds[msg.id];
                const visibleItems = msg.items ? (isExpanded ? msg.items : msg.items.slice(0, 8)) : [];

                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                    className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} space-y-2`}
                  >
                    <div
                      className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed ${
                        isUser
                          ? 'bg-blue-600 text-white rounded-br-sm font-medium'
                          : 'bg-[#161C2A] border border-slate-800 text-slate-100 rounded-bl-sm'
                      }`}
                    >
                      <p>{msg.text}</p>

                      {msg.aliasNotice && (
                        <div className="mt-1.5 text-[11px] font-medium text-sky-400">
                          {msg.aliasNotice}
                        </div>
                      )}

                      {msg.usedFallback && msg.fallbackNotice && (
                        <div className="mt-2 pt-1.5 border-t border-slate-700/60 flex items-center gap-1.5 text-[11px] text-slate-400">
                          <WifiOff className="w-3 h-3 shrink-0" />
                          <span>{msg.fallbackNotice}</span>
                        </div>
                      )}

                      {msg.emptyReason && (
                        <div className="mt-2 pt-2 border-t border-amber-500/30 space-y-2">
                          <p className="text-xs text-amber-200">{msg.emptyReason}</p>
                          <div className="flex flex-wrap gap-2">
                            {msg.nationwideCount && msg.nationwideCount > 0 && msg.originalQuery && (
                              <button
                                type="button"
                                onClick={() => {
                                  const cleanedMajor = msg.originalQuery!.replace(/\b(ở|tại|khu vực|miền|phía)\s+.+$/i, '').trim();
                                  void handleRunQuery(cleanedMajor || msg.originalQuery!);
                                }}
                                className="px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-bold cursor-pointer"
                              >
                                Xem cả nước ({msg.nationwideCount} cơ sở)
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={handleResetToVietnam}
                              className="px-2.5 py-1 rounded-lg border border-slate-600 bg-[#0F131D] hover:bg-slate-800 text-slate-200 text-[11px] font-semibold cursor-pointer"
                            >
                              Đặt lại bản đồ
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Compact School Cards Linked 2-Way to Map */}
                    {visibleItems.length > 0 && (
                      <div className="w-full space-y-1.5 pl-1">
                        {visibleItems.map((item, cardIdx) => {
                          const isSelected = selectedCampusId === item.campusId;
                          const cat = CATEGORY_META[item.category];
                          return (
                            <MajorPixelReveal
                              key={`${msg.id}-${item.campusId}`}
                              revealKey={`${msg.id}-${item.campusId}`}
                              cardIndex={cardIdx}
                              variant="compact"
                              className="rounded-xl"
                            >
                              <div
                                ref={(el) => {
                                  if (el) cardRefs.current.set(item.campusId, el);
                                  else cardRefs.current.delete(item.campusId);
                                }}
                                className={`w-full p-2.5 rounded-xl border transition-all flex items-start justify-between gap-2 ${
                                  isSelected
                                    ? 'bg-blue-950/50 border-blue-400 ring-1 ring-blue-400/60 shadow-md'
                                    : 'bg-[#121723] hover:bg-[#171E2E] border-slate-800 hover:border-slate-600'
                                }`}
                              >
                                <button
                                  type="button"
                                  onClick={() => handleFocusCampus(item)}
                                  className="min-w-0 space-y-1 flex-1 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 rounded-lg"
                                >
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span
                                      className="px-1.5 py-0.5 rounded text-[11px] font-mono font-bold text-white shrink-0"
                                      style={{ backgroundColor: cat.color }}
                                    >
                                      {item.institutionCode}
                                    </span>
                                    <span className="text-xs font-bold text-white truncate">
                                      {item.campusName}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-1 text-[11px] text-slate-400 truncate">
                                    <MapPin className="w-3 h-3 text-cyan-400 shrink-0" />
                                    <span className="truncate">{item.address}</span>
                                  </div>
                                  {item.matchedMajors.length > 0 && (
                                    <div className="text-[11px] text-emerald-300 font-medium truncate">
                                      Ngành: {item.matchedMajors.slice(0, 2).join(', ')}
                                    </div>
                                  )}
                                </button>
                                <div className="flex flex-col items-end gap-1.5 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => handleFocusCampus(item)}
                                    className="text-[11px] font-mono text-cyan-300 font-semibold inline-flex items-center gap-0.5 hover:underline cursor-pointer"
                                  >
                                    <Navigation className="w-3 h-3" />
                                    <span>Định vị</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => onSelectSchool(item.institutionCode, item.campusId)}
                                    className="text-[11px] text-blue-300 hover:underline inline-flex items-center gap-0.5 cursor-pointer"
                                  >
                                    <Building2 className="w-3 h-3" />
                                    <span>Hồ sơ</span>
                                    <ExternalLink className="w-2.5 h-2.5" />
                                  </button>
                                </div>
                              </div>
                            </MajorPixelReveal>
                          );
                        })}

                        {totalItems > 8 && (
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedListMsgIds((prev) => ({
                                ...prev,
                                [msg.id]: !prev[msg.id]
                              }))
                            }
                            className="w-full py-1.5 rounded-lg border border-slate-700 bg-[#121723] hover:bg-slate-800 text-[11px] font-bold text-cyan-300 cursor-pointer"
                          >
                            {isExpanded
                              ? 'Thu gọn danh sách'
                              : `Xem thêm ${totalItems - 8} cơ sở khác (${totalItems})`}
                          </button>
                        )}
                      </div>
                    )}
                  </motion.div>
                );
              })}

              {mapState.status === 'loading' && (
                <motion.div
                  key="loading-bubble"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="max-w-[85%] rounded-2xl border border-slate-800 bg-[#161C2A] p-3 space-y-2"
                >
                  <div className="flex items-center gap-2 text-xs text-cyan-300 font-medium">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Đang phân tích vị trí &amp; đối chiếu CSDL 300 trường...</span>
                  </div>
                  <div className="h-3 w-4/5 rounded bg-slate-800 animate-pulse" />
                  <div className="h-3 w-3/5 rounded bg-slate-800 animate-pulse" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleRunQuery(inputValue);
            }}
            className="p-3 border-t border-slate-800 bg-[#141926] flex items-center gap-2"
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              disabled={mapState.status === 'loading'}
              placeholder="VD: Vị trí ĐH FPT Cần Thơ, Y khoa, CNTT Đà Nẵng..."
              className="flex-1 min-h-10 rounded-xl border border-slate-700 bg-[#0D1119] px-3.5 text-xs sm:text-sm text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || mapState.status === 'loading'}
              aria-label="Tìm vị trí trên bản đồ"
              className="h-10 px-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-45 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors shrink-0 border border-blue-400/50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Tìm</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
