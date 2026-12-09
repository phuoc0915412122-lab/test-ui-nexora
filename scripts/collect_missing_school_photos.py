#!/usr/bin/env python3
"""
Collects verified local campus/university photos for all empty entries in
src/data/schoolPhotoGalleries.json, prioritizing each school's own official
website (`official_scheme_or_cutoff_url`) with Vietnamese Wikipedia & Wikimedia
Commons API fallback.

Saves optimized RGB JPEGs (<= 960px wide) to `public/images/campuses/<code_lower>.jpg`
so hero galleries load instantaneously without brittle external hotlinks.
"""

from __future__ import annotations

import argparse
from concurrent.futures import ThreadPoolExecutor, as_completed
from html.parser import HTMLParser
import hashlib
import io
import json
import os
from pathlib import Path
import re
import ssl
import sys
import threading
import unicodedata
import urllib.error
import urllib.parse
import urllib.request

from PIL import Image, ImageOps, ImageStat

ROOT_DIR = Path(__file__).resolve().parent.parent
INSTITUTIONS_PATH = ROOT_DIR / "src" / "data" / "audited_dist" / "02_institutions.json"
GALLERIES_PATH = ROOT_DIR / "src" / "data" / "schoolPhotoGalleries.json"
CAMPUSES_DIR = ROOT_DIR / "public" / "images" / "campuses"
DEFAULT_REPORT_PATH = Path(
    r"C:\Users\Admin\.gemini\antigravity\brain\cd51795f-553a-4894-b4ea-c2c9b5fae2e1\scratch\photo_collection_report.json"
)

USER_AGENT = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
)
WIKI_USER_AGENT = "NexoraEduCatalog/1.0 (https://test-ui-nexora.vercel.app; contact@nexora.edu.vn)"

CAPTCHA_RE = re.compile(
    r"cf-turnstile|g-recaptcha|hcaptcha|just a moment\.\.\.|attention required!\s*\|\s*cloudflare|verify you are human",
    re.IGNORECASE,
)

BAD_URL_RE = re.compile(
    r"logo|icon|favicon|avatar|badge|flag|qr[-_]?code|\bzalo\b|facebook|youtube|tiktok|twitter|instagram|"
    r"partner|sponsor|\bads?\b|loading|spinner|placeholder|no[-_]?image|bo[-_]?cong[-_]?thuong|dmca|"
    r"thong[-_]?bao[-_]?bct|gov[-_]?badge|plekhanov|ulaanbaatar|rathaus|east_clock_tower|ubnd_x|"
    r"dummy\.png|pickleball|cityu|dong_duong|indochina|\.svg(\?|$)|\.ico(\?|$)|\.gif(\?|$)|^data:",
    re.IGNORECASE,
)

GOOD_HINT_RE = re.compile(
    r"slider|slide|banner|hero|campus|truong|co[-_]?so|khuon[-_]?vien|gioi[-_]?thieu|gallery|"
    r"toan[-_]?canh|toa[-_]?nha|giang[-_]?duong|library|thu[-_]?vien|tuyen[-_]?sinh|cover|featured|main|intro",
    re.IGNORECASE,
)

WIKI_BAD_FILE_RE = re.compile(
    r"logo|emblem|seal|coat[_\s-]?of[_\s-]?arms|crest|flag|map|diagram|chart|signature|icon|favicon|"
    r"stamp|certificate|diploma|portrait|headshot|avatar|plekhanov|ulaanbaatar|rathaus|commons-logo|"
    r"wikipedia-logo|ambox|rank|insignia|quan[_\s-]?ham|huy[_\s-]?hieu|btr|bmp|tank|aircraft|rifle|"
    r"gun|statue|citadel|hoang[_\s-]?thanh|pagoda|chua|halong|geologic|supreme[_\s-]?court|museum|\.svg$",
    re.IGNORECASE,
)

SSL_CONTEXT_UNVERIFIED = ssl._create_unverified_context()
IMAGE_HASH_LOCK = threading.Lock()
SEEN_IMAGE_HASHES: set[str] = set()
SEEN_AHASHES: set[str] = set()


def normalize_vn(text: str) -> str:
    s = unicodedata.normalize("NFD", text or "")
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    s = s.replace("đ", "d").replace("Đ", "D").lower()
    s = re.sub(r"[^a-z0-9]+", " ", s).strip()
    return s


def compute_dhash64(img: Image.Image) -> str:
    gray = img.convert("L").resize((9, 8), Image.Resampling.BILINEAR)
    px = list(gray.getdata())
    bits = []
    for row in range(8):
        base = row * 9
        for col in range(8):
            bits.append("1" if px[base + col] > px[base + col + 1] else "0")
    return hex(int("".join(bits), 2))[2:].zfill(16)


def preload_existing_hashes() -> None:
    if not CAMPUSES_DIR.exists():
        return
    for p in CAMPUSES_DIR.glob("*.jpg"):
        try:
            with Image.open(p) as im:
                rgb = ImageOps.exif_transpose(im).convert("RGB")
                thumb = rgb.resize((64, 64), Image.Resampling.BILINEAR)
                h = hashlib.sha256(thumb.tobytes()).hexdigest()
                ah = compute_dhash64(rgb)
                SEEN_IMAGE_HASHES.add(h)
                SEEN_AHASHES.add(ah)
        except Exception:
            pass


def fetch_bytes(
    url: str,
    timeout: int = 12,
    referer: str | None = None,
    max_bytes: int = 6_000_000,
) -> tuple[int, dict[str, str], bytes, str]:
    is_wiki = "wikipedia.org" in url or "wikimedia.org" in url
    headers = {
        "User-Agent": WIKI_USER_AGENT if is_wiki else USER_AGENT,
        "Accept": "application/json" if "api.php" in url else "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/*,*/*;q=0.8",
        "Accept-Language": "vi-VN,vi;q=0.9,en-US;q=0.7,en;q=0.5",
    }
    if referer:
        headers["Referer"] = referer
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=timeout, context=SSL_CONTEXT_UNVERIFIED) as resp:
        status = getattr(resp, "status", 200) or 200
        resp_headers = {k.lower(): v for k, v in resp.headers.items()}
        final_url = resp.geturl() or url
        data = resp.read(max_bytes + 1)
        if len(data) > max_bytes:
            raise ValueError("response too large")
        return status, resp_headers, data, final_url


def fetch_html_candidates(url: str, timeout: int = 10) -> tuple[str | None, str, str | None]:
    """Returns (html_text, final_url, skip_reason)."""
    try:
        status, headers, raw, final_url = fetch_bytes(url, timeout=timeout)
    except urllib.error.HTTPError as e:
        if e.code in (401, 403, 429, 503):
            return None, url, f"http_{e.code}"
        return None, url, f"http_{e.code}"
    except Exception as e:
        return None, url, f"net_err:{type(e).__name__}"

    ct = headers.get("content-type", "").lower()
    if headers.get("content-encoding", "").lower() == "gzip" or raw[:2] == b"\x1f\x8b":
        try:
            import gzip
            raw = gzip.decompress(raw)
        except Exception:
            pass
    text = raw.decode("utf-8", errors="ignore")
    looks_html = "<html" in text[:4000].lower() or "<!doctype" in text[:4000].lower() or "<img" in text[:15000].lower()
    if "html" not in ct and "xhtml" not in ct and not ct.startswith("text/") and not looks_html:
        return None, final_url, f"non_html:{ct[:40]}"

    if CAPTCHA_RE.search(text[:50_000]):
        return None, final_url, "captcha_or_bot_gate"
    return text, final_url, None


class CandidateExtractor(HTMLParser):
    def __init__(self, base_url: str):
        super().__init__()
        self.base_url = base_url
        self.items: list[tuple[int, str, str]] = []
        self._in_style = False
        self._style_buf: list[str] = []

    def _add(self, raw_url: str, score: int, alt: str = "") -> None:
        raw_url = (raw_url or "").strip().strip("'\"")
        if not raw_url or raw_url.startswith("data:"):
            return
        full = urllib.parse.urljoin(self.base_url, raw_url)
        if not full.startswith(("http://", "https://")):
            return
        if BAD_URL_RE.search(full) or (alt and BAD_URL_RE.search(alt)):
            return
        bonus = score
        if GOOD_HINT_RE.search(full) or GOOD_HINT_RE.search(alt):
            bonus += 35
        if full.lower().endswith((".jpg", ".jpeg", ".webp")):
            bonus += 10
        self.items.append((bonus, full, alt))

    def handle_starttag(self, tag: str, attrs_list: list[tuple[str, str | None]]) -> None:
        attrs = {k.lower(): (v or "") for k, v in attrs_list}
        t = tag.lower()
        if t == "meta":
            prop = (attrs.get("property") or attrs.get("name") or "").lower()
            if prop in ("og:image", "og:image:secure_url", "twitter:image", "twitter:image:src"):
                self._add(attrs.get("content", ""), 70, prop)
        elif t == "img":
            alt = attrs.get("alt", "") + " " + attrs.get("title", "") + " " + attrs.get("class", "")
            width_attr = re.sub(r"\D", "", attrs.get("width", ""))
            height_attr = re.sub(r"\D", "", attrs.get("height", ""))
            if width_attr and int(width_attr) < 160:
                return
            if height_attr and int(height_attr) < 100:
                return
            base_score = 40
            if width_attr and int(width_attr) >= 600:
                base_score += 20
            for attr_key in ("data-lazy-src", "data-original", "data-src", "src"):
                val = attrs.get(attr_key, "")
                if val:
                    self._add(val, base_score, alt)
            srcset = attrs.get("srcset", "") or attrs.get("data-srcset", "")
            if srcset:
                parts = [p.strip() for p in srcset.split(",") if p.strip()]
                if parts:
                    last_url = parts[-1].split()[0]
                    self._add(last_url, base_score + 10, alt)
        elif t == "style":
            self._in_style = True
            self._style_buf = []

        style_attr = attrs.get("style", "")
        if "background" in style_attr.lower() and "url(" in style_attr.lower():
            for m in re.finditer(r"url\(([^)]+)\)", style_attr, re.IGNORECASE):
                self._add(m.group(1), 50, attrs.get("class", ""))

    def handle_endtag(self, tag: str) -> None:
        if tag.lower() == "style" and self._in_style:
            self._in_style = False
            css_text = "".join(self._style_buf)
            for m in re.finditer(r"url\(([^)]+)\)", css_text, re.IGNORECASE):
                self._add(m.group(1), 30, "css")

    def handle_data(self, data: str) -> None:
        if self._in_style:
            self._style_buf.append(data)


def validate_and_encode_jpeg(raw: bytes, allow_dedup: bool = True, wide_hero: bool = False) -> tuple[bytes, int, int] | None:
    try:
        with Image.open(io.BytesIO(raw)) as im:
            fmt = (im.format or "").upper()
            if fmt not in ("JPEG", "PNG", "WEBP", "MPO"):
                return None
            w, h = im.size
            min_w = 400 if wide_hero else 450
            min_h = 190 if wide_hero else 220
            max_ratio = 4.2 if wide_hero else 3.3
            if w < min_w or h < min_h:
                return None
            ratio = w / max(h, 1)
            if ratio < 1.10 or ratio > max_ratio:
                return None

            im_t = ImageOps.exif_transpose(im)
            if im_t.mode in ("RGBA", "LA") or (im_t.mode == "P" and "transparency" in im_t.info):
                bg = Image.new("RGB", im_t.size, (255, 255, 255))
                alpha = im_t.convert("RGBA")
                bg.paste(alpha, mask=alpha.split()[3])
                rgb = bg
            else:
                rgb = im_t.convert("RGB")

            # Reject white-background logos/crests or near-solid banners
            small = rgb.resize((96, 64), Image.Resampling.BILINEAR)
            pixels = list(small.getdata())
            white_count = sum(1 for (r, g, b) in pixels if r >= 242 and g >= 242 and b >= 242)
            if white_count / len(pixels) >= 0.72:
                return None
            border_pixels = (
                pixels[:96]
                + pixels[-96:]
                + [pixels[row * 96] for row in range(64)]
                + [pixels[row * 96 + 95] for row in range(64)]
            )
            border_white = sum(1 for (r, g, b) in border_pixels if r >= 244 and g >= 244 and b >= 244)
            if border_white / len(border_pixels) >= 0.85:
                return None

            gray_stat = ImageStat.Stat(small.convert("L"))
            if gray_stat.stddev[0] < 22.0:
                return None

            if rgb.width > 960:
                new_h = max(1, round(rgb.height * (960 / rgb.width)))
                rgb = rgb.resize((960, new_h), Image.Resampling.LANCZOS)

            thumb = rgb.resize((64, 64), Image.Resampling.BILINEAR)
            img_hash = hashlib.sha256(thumb.tobytes()).hexdigest()
            ah = compute_dhash64(rgb)

            out = io.BytesIO()
            rgb.save(out, format="JPEG", quality=80, optimize=True, progressive=True)
            encoded = out.getvalue()

            if allow_dedup:
                with IMAGE_HASH_LOCK:
                    if img_hash in SEEN_IMAGE_HASHES or ah in SEEN_AHASHES:
                        return None
                    SEEN_IMAGE_HASHES.add(img_hash)
                    SEEN_AHASHES.add(ah)

            return encoded, rgb.width, rgb.height
    except Exception:
        return None


def try_official_site(
    school: dict, pass2: bool = False
) -> tuple[bytes | None, str | None, str | None]:
    raw_url = str(school.get("official_scheme_or_cutoff_url") or "").strip()
    if not raw_url.startswith(("http://", "https://")):
        return None, None, "no_url"

    parsed = urllib.parse.urlparse(raw_url)
    host = parsed.netloc
    base = f"{parsed.scheme}://{host}"
    alt_scheme = "http" if parsed.scheme == "https" else "https"
    root_host = re.sub(
        r"^(?:tuyensinh|ts202\d|ts2\d|ts|xettuyen|daotao|admission|admissions|portal)\.",
        "",
        host,
        flags=re.IGNORECASE,
    )
    bare_host = root_host[4:] if root_host.startswith("www.") else root_host

    pages_to_try = [raw_url]
    if parsed.path not in ("", "/"):
        pages_to_try.append(base + "/")
    if root_host != host:
        pages_to_try.extend(
            [
                f"https://{root_host}/",
                f"https://www.{bare_host}/",
                f"https://{root_host}/gioi-thieu",
                f"https://{root_host}/tuyen-sinh",
            ]
        )
    pages_to_try.extend([f"{base}/gioi-thieu", f"{base}/tuyen-sinh"])
    if not host.startswith("tuyensinh.") and not host.startswith("ts"):
        pages_to_try.append(f"https://tuyensinh.{bare_host}/")
    if pass2:
        pages_to_try.extend(
            [
                f"{alt_scheme}://{host}/",
                f"{alt_scheme}://{bare_host}/",
                f"http://www.{bare_host}/",
                f"https://www.{bare_host}/",
                f"https://{bare_host}/tin-tuc",
                f"https://{bare_host}/dao-tao",
                f"https://{bare_host}/vi",
                f"https://{bare_host}/en",
            ]
        )

    seen_pages: set[str] = set()
    tried_img_urls: set[str] = set()
    last_reason = "no_candidates"

    limit_pages = 8 if pass2 else 3
    checked_pages = 0
    for page_url in pages_to_try:
        if page_url in seen_pages or checked_pages >= limit_pages:
            continue
        seen_pages.add(page_url)
        checked_pages += 1

        html, final_url, err_reason = fetch_html_candidates(page_url, timeout=10 if pass2 else 7)
        if err_reason:
            last_reason = err_reason
            continue

        ext = CandidateExtractor(final_url)
        try:
            ext.feed(html or "")
        except Exception:
            pass
        if not ext.items:
            continue

        school_norm = normalize_vn(str(school.get("official_name") or ""))
        host_parts = bare_host.lower().split(".")
        base_domain = (
            ".".join(host_parts[-3:])
            if len(host_parts) >= 3 and bare_host.lower().endswith((".edu.vn", ".gov.vn", ".org.vn", ".ac.vn", ".com.vn"))
            else ".".join(host_parts[-2:])
        )
        other_uni_markers = ("fulbright", "harvard", "stanford", "oxford", "cambridge", "mit", "yale", "princeton")

        used_domain = urllib.parse.urlparse(final_url).netloc or host
        best_by_url: dict[str, tuple[int, str, str]] = {}
        for score, img_url, alt in ext.items:
            if img_url in tried_img_urls:
                continue
            img_host = urllib.parse.urlparse(img_url).netloc.lower()
            if img_host.endswith((".edu.vn", ".ac.vn")) and base_domain and base_domain not in img_host:
                continue
            combined_meta = normalize_vn(f"{img_url} {alt}")
            if any(m in combined_meta and m not in school_norm for m in other_uni_markers):
                continue
            prev = best_by_url.get(img_url)
            if not prev or score > prev[0]:
                best_by_url[img_url] = (score, img_url, alt)

        sorted_cands = sorted(best_by_url.values(), key=lambda x: x[0], reverse=True)[:8]
        for _, img_url, _ in sorted_cands:
            tried_img_urls.add(img_url)
            try:
                _, headers, raw_img, _ = fetch_bytes(img_url, timeout=9, referer=final_url, max_bytes=5_000_000)
                ct = headers.get("content-type", "").lower()
                if ct and "image/" not in ct and "octet-stream" not in ct:
                    continue
                res = validate_and_encode_jpeg(raw_img, allow_dedup=True, wide_hero=pass2)
                if res:
                    jpeg_bytes, _, _ = res
                    return jpeg_bytes, f"Website chính thức ({used_domain})", None
            except Exception:
                continue
        last_reason = "candidates_failed_validation"

    return None, None, last_reason


INSTITUTION_TITLE_RE = re.compile(
    r"(dai\s*hoc|hoc\s*vien|truong|phan\s*hieu|university|institute|academy|college|polytechnic)",
    re.IGNORECASE,
)


def name_matches_title(school_name: str, candidate_title: str) -> bool:
    s_norm = normalize_vn(school_name)
    t_norm = normalize_vn(candidate_title)
    if not t_norm or not INSTITUTION_TITLE_RE.search(t_norm):
        return False
    stop = {
        "truong",
        "dai",
        "hoc",
        "hoc",
        "vien",
        "phan",
        "hieu",
        "co",
        "so",
        "khu",
        "vuc",
        "tai",
        "tinh",
        "thanh",
        "pho",
        "tp",
        "viet",
        "nam",
        "quoc",
        "gia",
        "bo",
    }
    tokens = [w for w in s_norm.split() if len(w) >= 2 and w not in stop]
    if not tokens:
        return False
    hits = sum(1 for w in tokens if w in t_norm)
    needed = max(2, (len(tokens) + 1) // 2) if len(tokens) >= 2 else 1
    return hits >= needed


def try_wikimedia_api(school: dict, pass2: bool = False) -> tuple[bytes | None, str | None, str | None]:
    raw_name = str(school.get("official_name") or "").strip()
    paren_match = re.search(r"\(([^)]+)\)", raw_name)
    paren_alt = paren_match.group(1).strip() if paren_match else ""
    clean_name = re.sub(r"\(.*?\)|—.*$|–.*$", " ", raw_name).strip()
    clean_name = re.sub(r"^Trường\s+", "", clean_name, flags=re.IGNORECASE).strip()
    clean_name = re.sub(r"\s*[-–]\s*ĐHQG.*$", "", clean_name, flags=re.IGNORECASE).strip()
    if not clean_name:
        return None, None, "no_name"

    wiki_endpoints: list[tuple[str, str]] = [
        ("https://vi.wikipedia.org/w/api.php", clean_name),
        ("https://vi.wikipedia.org/w/api.php", re.sub(r"\(.*?\)", "", raw_name).strip()),
    ]
    if pass2 and paren_alt and len(paren_alt) >= 4:
        wiki_endpoints.append(("https://en.wikipedia.org/w/api.php", paren_alt))
    if pass2:
        wiki_endpoints.append(("https://en.wikipedia.org/w/api.php", clean_name))

    # 1. Wikipedia (vi + en) pageimages & page images search
    for endpoint, q in wiki_endpoints[: (4 if pass2 else 1)]:
        if not q:
            continue
        try:
            api = (
                endpoint
                + "?"
                + urllib.parse.urlencode(
                    {
                        "action": "query",
                        "generator": "search",
                        "gsrsearch": q,
                        "gsrlimit": "4",
                        "prop": "pageimages|images",
                        "pithumbsize": "1000",
                        "imlimit": "15",
                        "format": "json",
                    }
                )
            )
            _, _, raw, _ = fetch_bytes(api, timeout=9)
            data = json.loads(raw.decode("utf-8", errors="ignore"))
            pages = list((data.get("query") or {}).get("pages", {}).values())
            pages.sort(key=lambda p: p.get("index", 999))
            for page in pages:
                title = page.get("title", "")
                if not (name_matches_title(clean_name, title) or (paren_alt and name_matches_title(paren_alt, title))):
                    continue
                thumb_url = (page.get("thumbnail") or {}).get("source", "")
                if thumb_url and not WIKI_BAD_FILE_RE.search(thumb_url):
                    try:
                        _, _, raw_img, _ = fetch_bytes(thumb_url, timeout=10)
                        res = validate_and_encode_jpeg(raw_img, allow_dedup=True, wide_hero=pass2)
                        if res:
                            return res[0], "Wikimedia Commons / Wikipedia", None
                    except Exception:
                        pass
                # Check embedded campus photos on that Wikipedia page
                for im_obj in (page.get("images") or [])[:12]:
                    file_title = im_obj.get("title", "")
                    if not file_title or WIKI_BAD_FILE_RE.search(file_title):
                        continue
                    try:
                        info_api = (
                            endpoint
                            + "?"
                            + urllib.parse.urlencode(
                                {
                                    "action": "query",
                                    "titles": file_title,
                                    "prop": "imageinfo",
                                    "iiprop": "url",
                                    "iiurlwidth": "960",
                                    "format": "json",
                                }
                            )
                        )
                        _, _, info_raw, _ = fetch_bytes(info_api, timeout=8)
                        info_data = json.loads(info_raw.decode("utf-8", errors="ignore"))
                        for ip in (info_data.get("query") or {}).get("pages", {}).values():
                            ii = (ip.get("imageinfo") or [{}])[0]
                            cand_url = ii.get("thumburl") or ii.get("url") or ""
                            if cand_url and not WIKI_BAD_FILE_RE.search(cand_url):
                                _, _, raw_img, _ = fetch_bytes(cand_url, timeout=10)
                                res = validate_and_encode_jpeg(raw_img, allow_dedup=True, wide_hero=pass2)
                                if res:
                                    return res[0], "Wikimedia Commons / Wikipedia", None
                    except Exception:
                        continue
        except Exception:
            continue

    # 2. Direct Wikimedia Commons file search
    try:
        commons_api = (
            "https://commons.wikimedia.org/w/api.php?"
            + urllib.parse.urlencode(
                {
                    "action": "query",
                    "generator": "search",
                    "gsrnamespace": "6",
                    "gsrsearch": clean_name,
                    "gsrlimit": "6",
                    "prop": "imageinfo",
                    "iiprop": "url|mime|size",
                    "iiurlwidth": "960",
                    "format": "json",
                }
            )
        )
        _, _, raw, _ = fetch_bytes(commons_api, timeout=9)
        data = json.loads(raw.decode("utf-8", errors="ignore"))
        pages = list((data.get("query") or {}).get("pages", {}).values())
        pages.sort(key=lambda p: p.get("index", 999))
        for page in pages:
            title = page.get("title", "")
            if WIKI_BAD_FILE_RE.search(title) or not name_matches_title(clean_name, title):
                continue
            ii = (page.get("imageinfo") or [{}])[0]
            if ii.get("width", 0) < 450 or ii.get("height", 0) < 220:
                continue
            cand_url = ii.get("thumburl") or ii.get("url") or ""
            if cand_url and not WIKI_BAD_FILE_RE.search(cand_url):
                _, _, raw_img, _ = fetch_bytes(cand_url, timeout=10)
                res = validate_and_encode_jpeg(raw_img, allow_dedup=True)
                if res:
                    return res[0], "Wikimedia Commons", None
    except Exception:
        pass

    return None, None, "no_wikimedia_match"


def process_school(school: dict, pass2: bool = False, wiki_only: bool = False) -> dict:
    code = str(school.get("code") or school.get("institution_code") or "").strip().upper()
    name = str(school.get("official_name") or code).strip()

    jpeg_bytes, attribution, reason1 = (None, None, "skipped_wiki_only") if wiki_only else try_official_site(school, pass2=pass2)
    stage = "official_website"
    reason2 = None

    if not jpeg_bytes:
        jpeg_bytes, attribution, reason2 = try_wikimedia_api(school, pass2=pass2)
        stage = "wikimedia_api" if jpeg_bytes else "failed"

    if jpeg_bytes:
        filename = f"{code.lower()}.jpg"
        out_path = CAMPUSES_DIR / filename
        out_path.write_bytes(jpeg_bytes)
        slide = {
            "url": f"/images/campuses/{filename}",
            "sourceType": "curated_campus",
            "caption": f"Khuôn viên & hoạt động đào tạo — {name}",
            "attribution": attribution or "Tư liệu ĐH Việt Nam",
            "aspect": "slot_0",
        }
        return {
            "code": code,
            "name": name,
            "ok": True,
            "stage": stage,
            "bytes": len(jpeg_bytes),
            "slide": slide,
        }

    return {
        "code": code,
        "name": name,
        "ok": False,
        "stage": "failed",
        "reasonOfficial": reason1,
        "reasonWiki": reason2,
        "url": school.get("official_scheme_or_cutoff_url", ""),
    }


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--pass2", action="store_true", help="Broader subpage & http/www scan for still-empty schools")
    parser.add_argument("--wiki-only", action="store_true", help="Only run hardened Wikipedia/Wikimedia pass for empty schools")
    parser.add_argument("--workers", type=int, default=12)
    parser.add_argument("--report", default=str(DEFAULT_REPORT_PATH))
    args = parser.parse_args()

    CAMPUSES_DIR.mkdir(parents=True, exist_ok=True)
    preload_existing_hashes()

    institutions = json.loads(INSTITUTIONS_PATH.read_text(encoding="utf-8"))
    galleries = json.loads(GALLERIES_PATH.read_text(encoding="utf-8"))
    schools_map = galleries.setdefault("schools", {})

    targets = []
    for inst in institutions:
        code = str(inst.get("code") or inst.get("institution_code") or "").strip().upper()
        if not schools_map.get(code):
            targets.append(inst)

    print(
        f"Starting photo collection ({'PASS2' if args.pass2 else 'PASS1'}) for {len(targets)} empty schools (workers={args.workers})...",
        flush=True,
    )

    results = []
    ok_official = 0
    ok_wiki = 0
    failed = 0

    with ThreadPoolExecutor(max_workers=args.workers) as pool:
        futures = {pool.submit(process_school, inst, args.pass2 or args.wiki_only, args.wiki_only): inst for inst in targets}
        for idx, fut in enumerate(as_completed(futures), 1):
            res = fut.result()
            results.append(res)
            if res["ok"]:
                schools_map[res["code"]] = [res["slide"]]
                if res["stage"] == "official_website":
                    ok_official += 1
                else:
                    ok_wiki += 1
            else:
                failed += 1
            if idx % 25 == 0 or idx == len(targets):
                print(
                    f"  Progress: {idx}/{len(targets)} | ok_official={ok_official} | ok_wiki={ok_wiki} | remaining_empty={failed}",
                    flush=True,
                )

    GALLERIES_PATH.write_text(json.dumps(galleries, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    report_path = Path(args.report)
    report_path.parent.mkdir(parents=True, exist_ok=True)
    total_with_photos = sum(1 for v in schools_map.values() if isinstance(v, list) and len(v) > 0)
    total_bytes = sum(p.stat().st_size for p in CAMPUSES_DIR.glob("*.jpg"))
    report_payload = {
        "pass": "pass2" if args.pass2 else "pass1",
        "processedEmptyCount": len(targets),
        "addedOfficialWebsite": ok_official,
        "addedWikimedia": ok_wiki,
        "remainingEmpty": failed,
        "totalSchoolsWithPhotos": total_with_photos,
        "totalInstitutions": len(institutions),
        "campusesDirTotalMB": round(total_bytes / (1024 * 1024), 2),
        "failures": [r for r in results if not r["ok"]],
    }
    report_path.write_text(json.dumps(report_payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(
        f"DONE: {total_with_photos}/{len(institutions)} schools now have photos | "
        f"added_official={ok_official}, added_wiki={ok_wiki}, remaining_empty={failed} | "
        f"campuses_dir={report_payload['campusesDirTotalMB']} MB",
        flush=True,
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
