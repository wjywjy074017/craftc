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

  // 同一 GitHub Pages 源下自动读取六个版本（原版、手绘版、四款专属版）的最新更新清单，
  // 保持版本号、校验值与下载链接同步。离线或直接打开本地文件时保留页面内置的静态内容。
  const EDITION_ENDPOINTS = {
    main: 'https://wjywjy074017.github.io/craftc-pro',
    rose: 'https://wjywjy074017.github.io/craftc-pro-handdrawn',
    c: 'https://wjywjy074017.github.io/craftc-c',
    cpp: 'https://wjywjy074017.github.io/craftc-cpp',
    java: 'https://wjywjy074017.github.io/craftc-java',
    python: 'https://wjywjy074017.github.io/craftc-python',
  }

  const formatSize = (bytes) => `${(bytes / 1048576).toFixed(1)} MB`
  const isGitHub = (url) => /^https:\/\/github\.com\//i.test(url)

  async function hydrateEdition(edition) {
    try {
      const endpoint = EDITION_ENDPOINTS[edition]
      const response = await fetch(`${endpoint}/updates/latest.json?t=${Date.now()}`, {
        cache: 'no-store',
      })
      if (!response.ok) return
      const manifest = await response.json()
      const installer = manifest && manifest.installer
      if (!installer) return
      const version = String(manifest.version || '').replace(/^v/iu, '')
      if (!version) return

      const setAll = (field, value) => {
        for (const el of document.querySelectorAll(`[data-live="${edition}.${field}"]`)) {
          el.textContent = value
        }
      }
      setAll('version', version)
      if (installer.name) setAll('file', installer.name)
      const sha = String(installer.sha256 || '').toLowerCase()
      if (/^[a-f0-9]{64}$/u.test(sha)) setAll('sha', sha)
      if (Number(installer.size) > 0) setAll('size', formatSize(Number(installer.size)))

      const link = (name) =>
        document.querySelector(`[data-edition="${edition}"][data-dl="${name}"]`)
      const urls = Array.isArray(installer.urls) ? installer.urls.filter((u) => typeof u === 'string') : []
      const mirrors = urls.filter((u) => !isGitHub(u))
      const direct = urls.find(isGitHub)
      if (direct) link('direct')?.setAttribute('href', direct)
      const releaseBase = direct ? direct.slice(0, direct.lastIndexOf('/')) : ''
      if (releaseBase) {
        link('install')?.setAttribute('href', `${releaseBase}/INSTALL-zh-CN.txt`)
      }
      if (typeof manifest.githubUrl === 'string' && isGitHub(manifest.githubUrl)) {
        link('release')?.setAttribute('href', manifest.githubUrl)
      }
      for (let index = 0; index < 3; index += 1) {
        const el = link(`mirror-${index}`)
        if (!el) continue
        if (mirrors[index]) {
          el.setAttribute('href', mirrors[index])
        } else if (index === 0 && direct) {
          el.setAttribute('href', direct)
        } else if (index > 0) {
          // 清单里的镜像少于静态页面内置的数量时，隐藏多余线路，避免指向旧版本。
          el.hidden = true
        }
      }

      const sums = Array.isArray(manifest.checksums?.urls)
        ? manifest.checksums.urls.filter((u) => typeof u === 'string')
        : []
      const sumsUrl = sums.find(isGitHub) || sums[0]
      if (sumsUrl) link('sums')?.setAttribute('href', sumsUrl)
    } catch {
      // 保留页面内置的版本信息。
    }
  }

  for (const edition of Object.keys(EDITION_ENDPOINTS)) {
    hydrateEdition(edition)
  }
})()
