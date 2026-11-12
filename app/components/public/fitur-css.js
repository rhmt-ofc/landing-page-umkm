export const FITUR_CSS = `
    .page-hero {
      padding: 130px 0 50px;
      text-align: center;
      background: radial-gradient(circle at 50% 20%, rgba(37, 99, 235, 0.08), transparent 70%);
      border-bottom: 1px solid var(--border-color);
    }

    .page-hero-tag {
      display: inline-block;
      font-size: 0.8rem;
      font-weight: 700;
      letter-spacing: 1.5px;
      text-transform: uppercase;
      color: var(--primary-color);
      margin-bottom: 12px;
    }

    .page-hero-title {
      font-size: 2.5rem;
      font-weight: 900;
      color: #FFFFFF;
      max-width: 820px;
      margin: 0 auto 16px;
      line-height: 1.25;
    }

    .page-hero-subtitle {
      font-size: 1.05rem;
      color: var(--text-secondary);
      max-width: 680px;
      margin: 0 auto 30px;
      line-height: 1.6;
    }

    .category-nav-bar {
      position: sticky;
      top: 72px;
      z-index: 90;
      background: rgba(9, 13, 22, 0.95);
      backdrop-filter: blur(10px);
      border-bottom: 1px solid var(--border-color);
      padding: 14px 0;
    }

    .category-pills-row {
      display: flex;
      gap: 10px;
      overflow-x: auto;
      padding-bottom: 4px;
      scrollbar-width: none;
    }
    .category-pills-row::-webkit-scrollbar {
      display: none;
    }

    .cat-pill-link {
      white-space: nowrap;
      padding: 8px 18px;
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-sm);
      color: var(--text-secondary);
      font-size: 0.85rem;
      font-weight: 600;
      text-decoration: none;
      transition: var(--transition);
    }

    .cat-pill-link:hover,
    .cat-pill-link.active {
      color: #FFFFFF;
      background: var(--primary-color);
      border-color: var(--primary-color);
    }

    .feature-group-section {
      padding: 60px 0;
      border-bottom: 1px solid var(--border-color);
    }

    .feature-group-header {
      margin-bottom: 32px;
    }

    .feature-group-code {
      font-size: 0.78rem;
      font-weight: 700;
      letter-spacing: 1.5px;
      text-transform: uppercase;
      color: var(--accent-color);
      margin-bottom: 6px;
    }

    .feature-group-title {
      font-size: 1.8rem;
      font-weight: 800;
      color: #FFFFFF;
      margin-bottom: 8px;
    }

    .feature-group-desc {
      font-size: 0.95rem;
      color: var(--text-secondary);
      max-width: 640px;
    }

    .features-card-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 22px;
    }

    @media (max-width: 992px) {
      .features-card-grid {
        grid-template-columns: repeat(2, 1fr);
      }
    }

    @media (max-width: 640px) {
      .features-card-grid {
        grid-template-columns: 1fr;
      }
      .page-hero-title {
        font-size: 1.85rem;
      }
    }

    .spec-card {
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      padding: 26px 22px;
      transition: var(--transition);
      display: flex;
      flex-direction: column;
    }

    .spec-card:hover {
      border-color: var(--border-color-focus);
      background: var(--bg-card-hover);
      transform: translateY(-2px);
    }

    .spec-card-icon {
      width: 44px;
      height: 44px;
      border-radius: var(--radius-sm);
      background: rgba(37, 99, 235, 0.12);
      border: 1px solid rgba(37, 99, 235, 0.3);
      color: #60A5FA;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.15rem;
      margin-bottom: 18px;
    }

    .spec-card-title {
      font-size: 1.12rem;
      font-weight: 700;
      color: #FFFFFF;
      margin-bottom: 10px;
    }

    .spec-card-text {
      font-size: 0.88rem;
      color: var(--text-secondary);
      line-height: 1.6;
      margin-bottom: 0;
    }

    .fitur-cta-section {
      padding: 80px 0;
      text-align: center;
      background: var(--bg-dark);
    }

    .fitur-cta-card {
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-lg);
      padding: 56px 32px;
      max-width: 840px;
      margin: 0 auto;
    }
`;
