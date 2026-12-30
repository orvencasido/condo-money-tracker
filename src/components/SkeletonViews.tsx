'use client';

export function AppBootSkeleton() {
  return (
    <div className="pin-screen" aria-busy="true" aria-label="Loading">
      <div className="pin-card">
        <div className="skel skel-logo" />
        <div className="skel skel-title-center" />
        <div className="skel skel-sub-center" />
        <div className="skel-dots-row">
          <span className="skel skel-dot" />
          <span className="skel skel-dot" />
          <span className="skel skel-dot" />
          <span className="skel skel-dot" />
        </div>
      </div>
    </div>
  );
}

export function ToPaySkeleton() {
  return (
    <section className="view-layout" aria-busy="true" aria-label="Loading bills">
      <div className="section-header">
        <div>
          <div className="skel skel-h1" />
          <div className="skel skel-subtitle" />
        </div>
        <div className="skel skel-btn" />
      </div>

      <div className="ios-list scroll-box">
        <div className="list-sticky-header">
          <div className="skel skel-chip-sm" />
        </div>
        {[0, 1, 2, 3].map((idx) => (
          <div key={idx} className="ios-row">
            <div className="skel skel-circle" />
            <div className="row-main">
              <div
                className="skel skel-line-md"
                style={{ width: `${56 - idx * 7}%` }}
              />
              <div className="skel skel-line-sm" style={{ width: '34%' }} />
            </div>
            <div className="skel skel-amount" />
          </div>
        ))}
      </div>
    </section>
  );
}

export function WeeklySkeleton() {
  return (
    <section
      className="view-layout"
      aria-busy="true"
      aria-label="Loading weekly expenses"
    >
      <div className="section-header">
        <div>
          <div className="skel skel-h1" />
          <div className="skel skel-subtitle" />
        </div>
        <div className="skel skel-btn" />
      </div>

      <div className="week-bar">
        <div className="pill-strip">
          {[0, 1, 2, 3].map((idx) => (
            <div key={idx} className="skel skel-pill" />
          ))}
        </div>
        <div className="skel skel-pill-add" />
      </div>

      <div className="summary-card">
        <div className="summary-top">
          <div style={{ flex: 1 }}>
            <div className="skel skel-chip-sm" />
            <div className="skel skel-total" />
          </div>
          <div className="skel skel-btn-sm" />
        </div>
        <div className="split-row">
          <div className="skel skel-split-chip" />
          <div className="skel skel-split-chip" />
        </div>
      </div>

      <div className="week-toolbar">
        <div className="filter-pills">
          <div className="skel skel-filter" />
          <div className="skel skel-filter" />
          <div className="skel skel-filter" />
        </div>
        <div className="skel skel-search" />
      </div>

      <div className="ios-list scroll-box">
        {[0, 1, 2, 3, 4].map((idx) => (
          <div key={idx} className="ios-row">
            <div className="row-main">
              <div
                className="skel skel-line-md"
                style={{ width: `${52 - idx * 4}%` }}
              />
              <div className="skel skel-line-sm" style={{ width: '44%' }} />
            </div>
            <div className="skel skel-amount" />
          </div>
        ))}
      </div>
    </section>
  );
}
