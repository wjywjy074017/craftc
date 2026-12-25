(() => {
  document.documentElement.classList.add('js')

  const header = document.querySelector('.site-header')
  const onScroll = () => {
    if (header) header.classList.toggle('scrolled', window.scrollY > 8)
  }
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })

  const year = document.getElementById('year')
  if (year) year.textContent = String(new Date().getFullYear())

  const revealItems = Array.from(document.querySelectorAll('[data-reveal]'))
  if ('IntersectionObserver' in window && revealItems.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        }
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.06 },
    )
    for (const item of revealItems) observer.observe(item)
  } else {
    for (const item of revealItems) item.classList.add('is-visible')
  }

  // 标题逐字入场、印章落定与暖光呼吸由 anime.js 驱动（本地分发，无外部请求）。
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const hasAnime = typeof window.anime === 'function'

  const splitTitleChars = (root) => {
    const walk = (node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const fragment = document.createDocumentFragment()
        for (const ch of Array.from(node.textContent)) {
          if (ch.trim() === '') {
            fragment.appendChild(document.createTextNode(ch))
            continue
          }
          const span = document.createElement('span')
          span.className = 'char'
          span.textContent = ch
          fragment.appendChild(span)
        }
        node.parentNode.replaceChild(fragment, node)
      } else if (node.nodeType === Node.ELEMENT_NODE && node.tagName !== 'BR') {
        Array.from(node.childNodes).forEach(walk)
      }
    }
    Array.from(root.childNodes).forEach(walk)
    return Array.from(root.querySelectorAll('.char'))
  }

  if (hasAnime && !reduceMotion) {
    const title = document.querySelector('.hero-copy h1')
    if (title) {
      const chars = splitTitleChars(title)
      window.anime.set(chars, { opacity: 0, translateY: 26 })
      window.anime
        .timeline({ easing: 'easeOutExpo' })
        .add({
          targets: chars,
          opacity: [0, 1],
          translateY: [26, 0],
          duration: 900,
          delay: window.anime.stagger(34, { start: 140 }),
        })
        .add(
          {
            targets: '.hero-stamp',
            opacity: [0, 1],
            translateY: [12, 0],
            rotate: [-4.5, -1.6],
            duration: 800,
          },
          '-=640',
        )
        .add(
          {
            targets: '.hero-rule',
            scaleX: [0, 1],
            transformOrigin: ['left center', 'left center'],
            duration: 900,
            easing: 'easeOutQuart',
          },
          '-=720',
        )
    }
    window.anime({
      targets: '.hero-glow',
      translateX: [0, 20],
      translateY: [0, 10],
      scale: [1, 1.04],
      direction: 'alternate',
      loop: true,
      duration: 13000,
      easing: 'easeInOutSine',
    })
  }

  const hashOf = (edition) => {
    const el = document.querySelector(`[data-live="${edition}.sha"]`)
    return el ? el.textContent.trim() : ''
  }

  document.addEventListener('click', async (event) => {
    const button = event.target.closest('button[data-copy]')
    if (!button) return
    const text = hashOf(button.dataset.copy)
    if (!text) return
    const label = button.textContent
    try {
      await navigator.clipboard.writeText(text)
      button.textContent = '已复制'
      button.classList.add('copied')
      window.setTimeout(() => {
        button.textContent = label
        button.classList.remove('copied')
      }, 1600)
    } catch {
      button.textContent = '请手动复制'
      window.setTimeout(() => {
        button.textContent = label
      }, 1600)
    }
  })

  // ---------- 页内导航：缓动滚动、顶部进度线、导航高亮 ----------
  const siteHeader = document.querySelector('.site-header')
  const progressEl = document.querySelector('.scroll-progress')
  const navLinks = Array.from(document.querySelectorAll('.nav a[href^="#"]'))
  const navTargets = new Map(
    navLinks.map((link) => [link.getAttribute('href').slice(1), link]),
  )
  const pageSections = Array.from(document.querySelectorAll('main section[id]'))
  const NAV_SECTION_MAP = {
    editions: 'editions-dedicated',
    features: 'features',
    gallery: 'gallery',
    compare: '',
    download: 'download',
    changelog: 'changelog',
  }
  let scrollAnim = null
  let activeNavId = null

  const setActiveNav = (id) => {
    if (id === activeNavId) return
    activeNavId = id
    for (const [targetId, link] of navTargets) {
      link.classList.toggle('is-active', targetId === id)
    }
    const active = id ? navTargets.get(id) : null
    const nav = active && active.parentElement
    if (active && nav && nav.scrollWidth > nav.clientWidth + 4) {
      const left = active.offsetLeft - (nav.clientWidth - active.offsetWidth) / 2
      if (typeof nav.scrollTo === 'function') {
        nav.scrollTo({ left: Math.max(0, left), behavior: prefersReduced ? 'auto' : 'smooth' })
      }
    }
  }

  const targetTopFor = (hash) => {
    if (hash === 'top') return 0
    const target = document.getElementById(hash)
    if (!target) return null
    const headerHeight = siteHeader ? siteHeader.getBoundingClientRect().height : 0
    return Math.max(
      0,
      Math.round(target.getBoundingClientRect().top + window.scrollY - headerHeight - 14),
    )
  }

  const endNavigation = () => {
    scrollAnim = null
    if (siteHeader) siteHeader.classList.remove('is-navigating')
    if (progressEl) progressEl.style.transform = 'scaleX(0)'
  }

  const stopNavigation = () => {
    if (scrollAnim) {
      try {
        scrollAnim.pause()
      } catch {
        // 忽略：动画已结束。
      }
    }
    endNavigation()
  }

  const scrollToHash = (hash, options = {}) => {
    const top = targetTopFor(hash)
    if (top === null) return false
    const { updateHash = true } = options
    const start = window.scrollY
    const distance = top - start
    setActiveNav(navTargets.has(hash) ? hash : '')
    if (Math.abs(distance) < 2) {
      window.scrollTo(0, top)
      if (updateHash) window.history.pushState(null, '', `#${hash}`)
      return true
    }
    stopNavigation()
    if (siteHeader) siteHeader.classList.add('is-navigating')
    const duration = Math.min(1150, Math.max(520, Math.abs(distance) * 0.52))
    if (hasAnime) {
      const state = { y: start }
      scrollAnim = window.anime({
        targets: state,
        y: { value: top, duration, easing: 'easeInOutQuart' },
        update: () => {
          window.scrollTo(0, state.y)
          if (progressEl) {
            progressEl.style.transform = `scaleX(${Math.min(1, Math.abs(state.y - start) / Math.abs(distance))})`
          }
        },
        complete: () => {
          window.scrollTo(0, top)
          endNavigation()
          if (updateHash) window.history.pushState(null, '', `#${hash}`)
          const finalId = navTargets.has(hash) ? hash : ''
          activeNavId = null
          setActiveNav(finalId)
        },
      })
    } else {
      window.scrollTo({ top, behavior: prefersReduced ? 'auto' : 'smooth' })
      endNavigation()
      if (updateHash) window.history.pushState(null, '', `#${hash}`)
    }
    return true
  }

  document.addEventListener('click', (event) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return
    }
    const link = event.target.closest('a[href^="#"]')
    if (!link || link.classList.contains('skip-link')) return
    const hash = link.getAttribute('href').slice(1)
    if (!hash) return
    if (scrollToHash(hash)) event.preventDefault()
  })

  const cancelKeys = ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ']
  const interruptNavigation = (event) => {
    if (event && event.type === 'keydown' && !cancelKeys.includes(event.key)) return
    if (!scrollAnim) return
    stopNavigation()
    activeNavId = null
    updateScrollSpy()
  }
  window.addEventListener('wheel', interruptNavigation, { passive: true })
  window.addEventListener('touchstart', interruptNavigation, { passive: true })
  window.addEventListener('keydown', interruptNavigation)

  let spyTicking = false
  const updateScrollSpy = () => {
    if (spyTicking) return
    spyTicking = true
    window.requestAnimationFrame(() => {
      spyTicking = false
      if (scrollAnim) return
      const headerHeight = siteHeader ? siteHeader.getBoundingClientRect().height : 0
      const line = window.scrollY + headerHeight + 150
      let current = ''
      for (const section of pageSections) {
        if (section.getBoundingClientRect().top + window.scrollY <= line) current = section.id
      }
      if (window.scrollY < 240) current = ''
      const mapped = Object.prototype.hasOwnProperty.call(NAV_SECTION_MAP, current)
        ? NAV_SECTION_MAP[current]
        : current
      setActiveNav(navTargets.has(mapped) ? mapped : '')
    })
  }
  window.addEventListener('scroll', updateScrollSpy, { passive: true })
  window.addEventListener('hashchange', () => updateScrollSpy())
  updateScrollSpy()

  // 自动同步：同时读取各仓库 GitHub Pages 更新清单与 GitHub Releases API（/releases/latest），
  // 取两者中较新的版本。即使只发布了新的 GitHub Release 而没重新生成清单，页面也会自动更新
  // 版本号、文件名、大小、SHA-256、镜像与下载链接、更新日志正文与日期、JSON-LD。
  // 离线或本地 file:// 打开时请求失败，页面保留内置的静态内容。
  const EDITION_ENDPOINTS = {
    main: { pages: 'https://wjywjy074017.github.io/craftc-pro', owner: 'wjywjy074017', repo: 'craftc-pro', name: 'CraftC Pro' },
    rose: { pages: 'https://wjywjy074017.github.io/craftc-pro-handdrawn', owner: 'wjywjy074017', repo: 'craftc-pro-handdrawn', name: 'CraftC Pro 手绘版' },
    c: { pages: 'https://wjywjy074017.github.io/craftc-c', owner: 'wjywjy074017', repo: 'craftc-c', name: 'CraftC C' },
    cpp: { pages: 'https://wjywjy074017.github.io/craftc-cpp', owner: 'wjywjy074017', repo: 'craftc-cpp', name: 'CraftC C++' },
    java: { pages: 'https://wjywjy074017.github.io/craftc-java', owner: 'wjywjy074017', repo: 'craftc-java', name: 'CraftC Java' },
    python: { pages: 'https://wjywjy074017.github.io/craftc-python', owner: 'wjywjy074017', repo: 'craftc-python', name: 'CraftC Python' },
  }
  const MIRROR_PREFIXES = ['https://gh-proxy.org/', 'https://ghfile.geekertao.top/', 'https://gh-proxy.com/']
  const DEDICATED_IDS = ['c', 'cpp', 'java', 'python']

  const formatSize = (bytes) => `${(bytes / 1048576).toFixed(1)} MB`
  const isGitHub = (url) => /^https:\/\/github\.com\//i.test(url)
  const escapeHtml = (value) =>
    String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
  const formatDate = (value) => {
    if (!value) return ''
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return ''
    return date.toLocaleDateString('zh-CN', { timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit' })
  }
  const compareVersions = (left, right) => {
    const parse = (value) => String(value).replace(/^v/iu, '').split('-')[0].split('.').map((part) => parseInt(part, 10) || 0)
    const a = parse(left)
    const b = parse(right)
    for (let index = 0; index < Math.max(a.length, b.length); index += 1) {
      const diff = (a[index] || 0) - (b[index] || 0)
      if (diff !== 0) return diff > 0 ? 1 : -1
    }
    return 0
  }
  const buildMirrors = (direct) => (direct ? MIRROR_PREFIXES.map((prefix) => `${prefix}${direct}`) : [])

  function renderReleaseNotes(markdown) {
    const lines = String(markdown || '').replace(/\r\n/g, '\n').split('\n')
    const inline = (text) =>
      escapeHtml(text)
        .replace(/`([^`]+)`/gu, '<code>$1</code>')
        .replace(/\*\*([^*]+)\*\*/gu, '<strong>$1</strong>')
    let html = ''
    let paragraph = []
    const flush = () => {
      if (paragraph.length === 0) return
      html += `<li class="log-para">${paragraph.map(inline).join('<br>')}</li>`
      paragraph = []
    }
    for (const raw of lines) {
      const line = raw.trim()
      if (!line) {
        flush()
        continue
      }
      const heading = line.match(/^(#{1,4})\s+(.+)$/u)
      if (heading) {
        flush()
        html += `<li class="log-heading"><strong>${inline(heading[2])}</strong></li>`
        continue
      }
      const bullet = line.match(/^[-*]\s+(.+)$/u)
      if (bullet) {
        flush()
        html += `<li>${inline(bullet[1])}</li>`
        continue
      }
      paragraph.push(line)
    }
    flush()
    return html
  }

  async function fetchManifest(edition) {
    try {
      const response = await fetch(`${EDITION_ENDPOINTS[edition].pages}/updates/latest.json?t=${Date.now()}`, { cache: 'no-store' })
      if (!response.ok) return null
      const manifest = await response.json()
      const installer = manifest && manifest.installer
      if (!installer) return null
      const version = String(manifest.version || '').replace(/^v/iu, '')
      if (!version) return null
      const urls = Array.isArray(installer.urls) ? installer.urls.filter((u) => typeof u === 'string') : []
      const mirrors = urls.filter((u) => !isGitHub(u))
      const direct = urls.find(isGitHub) || urls.find((u) => /^https:\/\//u.test(u)) || ''
      const sums = Array.isArray(manifest.checksums?.urls)
        ? manifest.checksums.urls.filter((u) => typeof u === 'string')
        : []
      return {
        version,
        tagName: manifest.tagName || `v${version}`,
        file: String(installer.name || ''),
        size: Number(installer.size) || 0,
        sha: String(installer.sha256 || '').toLowerCase(),
        urls,
        mirrors,
        direct,
        sumsUrl: sums.find(isGitHub) || sums[0] || '',
        releaseUrl: typeof manifest.githubUrl === 'string' && isGitHub(manifest.githubUrl) ? manifest.githubUrl : '',
        notes: typeof manifest.notes === 'string' ? manifest.notes : '',
        publishedAt: typeof manifest.publishedAt === 'string' ? manifest.publishedAt : '',
      }
    } catch {
      return null
    }
  }

  async function fetchGitHubRelease(edition) {
    try {
      const { owner, repo } = EDITION_ENDPOINTS[edition]
      const response = await fetch(`https://api.github.com/repos/${owner}/${repo}/releases/latest`, {
        headers: { Accept: 'application/vnd.github+json' },
        cache: 'no-store',
      })
      if (!response.ok) return null
      const release = await response.json()
      if (!release || release.draft || release.prerelease) return null
      const version = String(release.tag_name || '').replace(/^v/iu, '')
      if (!version) return null
      const assets = Array.isArray(release.assets) ? release.assets : []
      const asset =
        assets.find((item) => /setup-x64\.exe$/iu.test(item.name || '')) ||
        assets.find((item) => /setup-.*\.exe$/iu.test(item.name || ''))
      if (!asset || !asset.browser_download_url) return null
      const direct = asset.browser_download_url
      const releaseBase = direct.slice(0, direct.lastIndexOf('/'))
      const sha = String(asset.digest || '').replace(/^sha256:/iu, '').toLowerCase()
      const mirrors = buildMirrors(direct)
      return {
        version,
        tagName: release.tag_name || `v${version}`,
        file: String(asset.name || ''),
        size: Number(asset.size) || 0,
        sha,
        urls: [...mirrors, direct],
        mirrors,
        direct,
        sumsUrl: `${releaseBase}/SHA256SUMS.txt`,
        releaseUrl: isGitHub(release.html_url || '') ? release.html_url : `https://github.com/${owner}/${repo}/releases/tag/${release.tag_name}`,
        notes: typeof release.body === 'string' ? release.body : '',
        publishedAt: typeof release.published_at === 'string' ? release.published_at : '',
      }
    } catch {
      return null
    }
  }

  function pickNewer(manifest, release) {
    if (!manifest) return release
    if (!release) return manifest
    const cmp = compareVersions(release.version, manifest.version)
    if (cmp > 0) return { ...release, sha: release.sha || manifest.sha, notes: release.notes || manifest.notes }
    if (cmp < 0) return manifest
    return {
      ...release,
      ...manifest,
      file: manifest.file || release.file,
      size: manifest.size || release.size,
      sha: manifest.sha || release.sha,
      urls: manifest.urls.length > 0 ? manifest.urls : release.urls,
      mirrors: manifest.mirrors.length > 0 ? manifest.mirrors : release.mirrors,
      direct: manifest.direct || release.direct,
      sumsUrl: manifest.sumsUrl || release.sumsUrl,
      releaseUrl: manifest.releaseUrl || release.releaseUrl,
      notes: manifest.notes || release.notes,
      publishedAt: manifest.publishedAt || release.publishedAt,
    }
  }

  function applyEdition(edition, info) {
    const setAll = (field, value) => {
      for (const el of document.querySelectorAll(`[data-live="${edition}.${field}"]`)) {
        el.textContent = value
      }
    }
    setAll('version', info.version)
    if (info.file) setAll('file', info.file)
    if (/^[a-f0-9]{64}$/u.test(info.sha)) setAll('sha', info.sha)
    if (info.size > 0) setAll('size', formatSize(info.size))

    for (const el of document.querySelectorAll(`[data-release-date="${edition}"]`)) {
      const text = formatDate(info.publishedAt)
      if (!text) continue
      el.textContent = text
      el.setAttribute('datetime', String(info.publishedAt).slice(0, 10))
    }
    const notesTarget = document.querySelector(`[data-release-notes="${edition}"]`)
    if (notesTarget && info.notes) {
      const rendered = renderReleaseNotes(info.notes)
      if (rendered) notesTarget.innerHTML = rendered
    }

    const link = (name) =>
      document.querySelector(`[data-edition="${edition}"][data-dl="${name}"]`)
    const direct = info.direct
    if (direct) link('direct')?.setAttribute('href', direct)
    const releaseBase = direct ? direct.slice(0, direct.lastIndexOf('/')) : ''
    if (releaseBase) {
      link('install')?.setAttribute('href', `${releaseBase}/INSTALL-zh-CN.txt`)
    }
    if (info.releaseUrl && isGitHub(info.releaseUrl)) {
      link('release')?.setAttribute('href', info.releaseUrl)
    }
    for (let index = 0; index < 3; index += 1) {
      const el = link(`mirror-${index}`)
      if (!el) continue
      el.hidden = false
      if (info.mirrors[index]) {
        el.setAttribute('href', info.mirrors[index])
      } else if (index === 0 && direct) {
        el.setAttribute('href', direct)
      } else if (index > 0) {
        // 清单里的镜像少于静态页面内置的数量时，隐藏多余线路，避免指向旧版本。
        el.hidden = true
      }
    }
    if (info.sumsUrl) link('sums')?.setAttribute('href', info.sumsUrl)
  }

  function updateAggregate(infos) {
    const versions = DEDICATED_IDS.map((id) => infos[id]?.version).filter(Boolean)
    for (const el of document.querySelectorAll('[data-live="dedicated.versions"]')) {
      if (versions.length > 0) el.textContent = versions.join(' / ')
    }
    const dates = DEDICATED_IDS.map((id) => infos[id]?.publishedAt).filter(Boolean).sort()
    const latest = dates[dates.length - 1]
    for (const el of document.querySelectorAll('[data-release-date="dedicated"]')) {
      const text = formatDate(latest)
      if (!text) continue
      el.textContent = text
      el.setAttribute('datetime', String(latest).slice(0, 10))
    }
    const notesTarget = document.querySelector('[data-release-notes="dedicated"]')
    if (notesTarget) {
      const parts = []
      for (const id of DEDICATED_IDS) {
        const info = infos[id]
        if (!info) continue
        parts.push(
          `<li class="log-heading"><strong>${escapeHtml(EDITION_ENDPOINTS[id].name)} ${escapeHtml(info.version)}</strong></li>`,
        )
        const rendered = renderReleaseNotes(info.notes)
        if (rendered) parts.push(rendered)
      }
      if (parts.length > 0) notesTarget.innerHTML = parts.join('')
    }
  }

  function updateJsonLd(infos) {
    try {
      const script = document.querySelector('script[type="application/ld+json"]')
      if (!script) return
      const data = JSON.parse(script.textContent)
      const graph = Array.isArray(data['@graph']) ? data['@graph'] : [data]
      let changed = false
      for (const node of graph) {
        if (!node || node['@type'] !== 'SoftwareApplication') continue
        for (const edition of Object.keys(EDITION_ENDPOINTS)) {
          const info = infos[edition]
          if (!info || node.name !== EDITION_ENDPOINTS[edition].name) continue
          if (node.softwareVersion !== info.version) changed = true
          node.softwareVersion = info.version
          if (info.direct) node.downloadUrl = info.direct
          node.url = `${EDITION_ENDPOINTS[edition].pages}/`
          changed = true
        }
      }
      if (changed) script.textContent = JSON.stringify(data)
    } catch {
      // 结构化数据更新失败不影响页面展示。
    }
  }

  async function hydrateAll() {
    const infos = {}
    await Promise.all(
      Object.keys(EDITION_ENDPOINTS).map(async (edition) => {
        const [manifest, release] = await Promise.all([
          fetchManifest(edition),
          fetchGitHubRelease(edition),
        ])
        const info = pickNewer(manifest, release)
        if (!info) return
        infos[edition] = info
        try {
          applyEdition(edition, info)
        } catch {
          // 单个版本同步失败不影响其余版本。
        }
      }),
    )
    updateAggregate(infos)
    updateJsonLd(infos)
  }

  hydrateAll()
})()
