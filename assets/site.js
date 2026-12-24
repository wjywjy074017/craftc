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

  // 同一 GitHub Pages 源下自动读取两版的最新更新清单，保持版本号、校验值与下载链接同步。
  // 离线或直接打开本地文件时请求失败，页面保留内置的静态内容。
  const EDITION_ENDPOINTS = {
    main: 'https://wjywjy074017.github.io/craftc-pro',
    rose: 'https://wjywjy074017.github.io/craftc-pro-handdrawn',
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

  hydrateEdition('main')
  hydrateEdition('rose')
})()
