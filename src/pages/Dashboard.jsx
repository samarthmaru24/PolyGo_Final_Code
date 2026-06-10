import React, { useEffect, useState } from 'react';
import { 
  Clock, MapPin, Navigation, CheckCircle2, FileText, Activity, 
  Car, UserPlus, RefreshCw, Radio, Users, Plus, Search, Calendar
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Dashboard({ trips, setTrips, user }) {
  const [mounted, setMounted] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredTrips = trips.filter(trip => {
    const q = searchQuery.toLowerCase();
    if (!q) return true;
    return (
      (trip.id || '').toLowerCase().includes(q) ||
      (trip.pickup || '').toLowerCase().includes(q) ||
      (trip.drop || '').toLowerCase().includes(q) ||
      (trip.driver || '').toLowerCase().includes(q) ||
      (trip.vehicle || '').toLowerCase().includes(q) ||
      (trip.status || '').toLowerCase().includes(q) ||
      (trip.purpose || '').toLowerCase().includes(q)
    );
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  const getStatusColor = (status) => {
    switch(status) {
      case 'Completed': return 'status-completed';
      case 'Cancelled': return 'status-cancelled';
      case 'Assigned': return 'status-assigned';
      default: return 'status-pending';
    }
  };

  const dashboardStyles = `
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

    .enterprise-dashboard {
      padding: 2.5rem 3rem;
      max-width: 1600px;
      margin: 0 auto;
      font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
      color: var(--text-main);
    }

    /* Subdued Background Grid */
    .bg-grid {
      position: fixed;
      top: 0; left: 0; right: 0; bottom: 0;
      background-image: linear-gradient(rgba(16, 185, 129, 0.04) 1px, transparent 1px),
                        linear-gradient(90deg, rgba(16, 185, 129, 0.04) 1px, transparent 1px);
      background-size: 40px 40px;
      z-index: -1;
      pointer-events: none;
    }

    /* Operational Summary */
    .summary-panel {
      background: linear-gradient(145deg, var(--card-bg) 0%, var(--card-bg-alt) 100%);
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 2rem 2.5rem;
      margin-bottom: 2.5rem;
      border-radius: 24px;
      border: none;
      box-shadow: 0 8px 32px var(--shadow-color);
    }

    .summary-title {
      font-size: 1.8rem;
      font-weight: 800;
      color: var(--text-strong);
      margin-bottom: 0.5rem;
      display: flex;
      align-items: center;
      gap: 1rem;
      letter-spacing: -0.02em;
    }

    .summary-subtitle {
      color: var(--text-muted);
      font-size: 1.05rem;
      font-weight: 500;
    }

    .action-group {
      display: flex;
      gap: 1.25rem;
      align-items: center;
    }

    .action-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.6rem;
      padding: 0.8rem 1.8rem;
      border-radius: 999px; /* Pill shape */
      font-weight: 600;
      font-size: 0.95rem;
      transition: all 0.2s;
      cursor: pointer;
      text-decoration: none;
      white-space: nowrap; /* Prevent wrapping */
    }

    .action-primary {
      background: #10b981;
      color: white;
      border: 1px solid #059669;
      box-shadow: 0 4px 12px rgba(16, 185, 129, 0.2);
    }

    .action-primary:hover {
      background: #059669;
      transform: translateY(-2px);
    }

    .action-secondary {
      background: var(--card-bg);
      color: var(--text-sec);
      border: 1px solid #cbd5e1;
      box-shadow: 0 2px 6px rgba(0,0,0,0.02);
    }

    .action-secondary:hover {
      background: var(--bg-muted-alt);
      border-color: #94a3b8;
      transform: translateY(-2px);
    }

    /* Metric Grid */
    .metric-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 1.8rem;
      margin-bottom: 2.5rem;
    }

    .metric-card {
      padding: 1.8rem;
      display: flex;
      flex-direction: column;
      position: relative;
      transition: transform 0.3s ease, box-shadow 0.3s ease;
      background: var(--card-bg);
      border: none;
      border-radius: 24px;
      box-shadow: 0 8px 32px var(--shadow-color-sm);
    }

    .metric-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 12px 40px var(--shadow-color);
    }

    .metric-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 1.25rem;
    }

    .metric-icon {
      width: 48px; height: 48px;
      border-radius: 999px; /* Pill shape */
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .metric-trend {
      font-size: 0.85rem;
      font-weight: 700;
      padding: 0.3rem 0.8rem;
      border-radius: 999px; /* Pill shape */
    }

    .trend-up { background: #ecfdf5; color: #059669; }
    .trend-neutral { background: var(--bg-muted); color: var(--text-muted); }

    .metric-value {
      font-size: 2.5rem;
      font-weight: 800;
      color: var(--text-strong);
      line-height: 1;
      margin-bottom: 0.5rem;
    }

    .metric-label {
      font-size: 1rem;
      font-weight: 600;
      color: var(--text-muted);
    }

    /* Layout Split */
    .dashboard-split {
      display: grid;
      grid-template-columns: 1fr 400px;
      gap: 2.5rem;
    }

    /* Operations List */
    .op-container {
      background: var(--card-bg);
      border: none;
      border-radius: 24px;
      box-shadow: 0 8px 32px var(--shadow-color-sm);
      overflow: hidden;
    }

    .op-header {
      padding: 1.5rem 2rem;
      border-bottom: 1px solid rgba(226, 232, 240, 0.4);
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: var(--card-bg);
    }

    .op-title {
      font-weight: 800;
      color: var(--text-strong);
      font-size: 1.25rem;
    }

    /* Search and View All pill styles */
    .op-search {
      border-radius: 999px;
      padding: 0.5rem 1.2rem 0.5rem 2.5rem;
      border: none;
      background: var(--bg-muted);
      width: 250px;
      font-size: 0.9rem;
      outline: none;
      transition: all 0.2s;
    }
    .op-search:focus {
      background: var(--card-bg);
      box-shadow: 0 0 0 2px #10b981;
    }

    .op-view-all {
      border-radius: 999px;
      padding: 0.5rem 1.5rem;
      font-size: 0.9rem;
      font-weight: 600;
      white-space: nowrap;
    }

    .op-list {
      padding: 1.5rem 2rem;
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
      background: var(--bg-muted-alt);
    }

    .op-row {
      display: grid;
      grid-template-columns: 140px 1fr 180px;
      gap: 1.5rem;
      padding: 1.5rem;
      border: none;
      border-radius: 20px;
      background: var(--card-bg);
      align-items: center;
      box-shadow: 0 2px 10px rgba(148, 163, 184, 0.05);
      transition: all 0.3s ease;
    }

    .op-row:hover {
      box-shadow: 0 8px 25px var(--card-hover);
      transform: translateY(-2px);
    }

    .trip-id {
      font-family: ui-monospace, monospace;
      font-size: 0.95rem;
      font-weight: 700;
      color: var(--text-sec);
      margin-bottom: 0.5rem;
      background: var(--bg-muted);
      display: inline-block;
      padding: 0.3rem 0.8rem;
      border-radius: 999px;
    }

    .trip-date {
      font-size: 0.95rem;
      color: var(--text-strong);
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 0.4rem;
      margin-bottom: 0.2rem;
    }

    .trip-time {
      font-size: 0.85rem;
      color: var(--text-muted);
      margin-left: 1.6rem;
    }

    /* Route animation */
    .route-display {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .location-text {
      font-size: 0.95rem;
      font-weight: 700;
      color: var(--text-main);
      flex: 1;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .route-line-container {
      flex: 1;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .route-dot {
      width: 8px; height: 8px;
      border-radius: 50%;
      background: #10b981;
    }

    .route-dot.end { background: #3b82f6; }

    .route-track {
      flex: 1;
      height: 3px;
      background: var(--border-light);
      position: relative;
      overflow: hidden;
      border-radius: 99px;
    }

    .route-progress {
      position: absolute;
      top: 0; left: 0; bottom: 0;
      width: 40%;
      background: #10b981;
      animation: move-line 2s linear infinite;
      border-radius: 99px;
    }

    @keyframes move-line {
      0% { transform: translateX(-100%); }
      100% { transform: translateX(300%); }
    }

    /* Meta Inner Box */
    .meta-container {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
      margin-top: 1rem;
      background: var(--bg-muted-alt);
      padding: 0.75rem 1rem;
      border-radius: 16px;
      border: none;
      align-items: center;
    }

    .meta-badge {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      padding: 0.4rem 0.8rem;
      border-radius: 999px; /* Pill shape */
      font-size: 0.85rem;
      font-weight: 700;
      white-space: nowrap;
    }

    .meta-badge.eta { 
      background: #ecfdf5; 
      color: #059669; 
      border: none;
    }
    
    .meta-badge.info { 
      background: var(--card-bg); 
      color: #475569; 
      border: none;
      box-shadow: 0 1px 4px rgba(0,0,0,0.05);
    }

    /* Status & Actions */
    .op-actions {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 1rem;
    }

    .status-chip {
      padding: 0.4rem 1rem;
      border-radius: 999px; /* Pill shape */
      font-size: 0.85rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .status-completed { background: #ecfdf5; color: #059669; border: 1px solid #a7f3d0; }
    .status-pending { background: #fffbeb; color: #d97706; border: 1px solid #fde68a; }
    .status-assigned { background: #eff6ff; color: #2563eb; border: 1px solid #bfdbfe; }
    .status-cancelled { background: #fef2f2; color: #dc2626; border: 1px solid #fecaca; }

    .btn-group {
      display: flex;
      gap: 0.75rem;
    }

    .btn-sm {
      padding: 0.5rem 1.4rem;
      font-size: 0.9rem;
      font-weight: 700;
      border-radius: 999px; /* Pill shape */
      cursor: pointer;
      transition: all 0.2s;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      white-space: nowrap;
    }

    .btn-outline-sm {
      background: white;
      border: 1px solid #cbd5e1;
      color: #475569;
    }

    .btn-outline-sm:hover {
      background: var(--bg-muted-alt);
      color: var(--text-strong);
      border-color: #94a3b8;
    }

    .btn-primary-sm {
      background: #10b981;
      border: 1px solid #059669;
      color: white;
      box-shadow: 0 2px 6px rgba(16, 185, 129, 0.2);
    }

    .btn-primary-sm:hover {
      background: #059669;
      transform: translateY(-1px);
    }

    /* Enterprise Details Sidebar */
    .sidebar-wrapper {
      display: flex;
      flex-direction: column;
      gap: 2rem;
    }

    .sidebar-panel {
      padding: 2rem;
      background: var(--card-bg);
      border: none;
      border-radius: 24px;
      box-shadow: 0 8px 32px var(--shadow-color-sm);
    }

    .sidebar-title {
      font-size: 1.15rem;
      font-weight: 800;
      color: var(--text-strong);
      margin-bottom: 1.8rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .status-indicator {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      font-size: 0.85rem;
      color: #059669;
      background: #ecfdf5;
      padding: 0.4rem 0.8rem;
      border-radius: 999px; /* Pill shape */
      font-weight: 800;
      border: 1px solid #a7f3d0;
    }

    .fleet-stat-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.75rem;
    }

    .fleet-stat-label {
      display: flex;
      align-items: center;
      gap: 0.6rem;
      font-size: 1rem;
      color: #475569;
      font-weight: 600;
    }

    .fleet-stat-value {
      font-weight: 800;
      color: var(--text-strong);
      font-size: 1.15rem;
    }

    .progress-bar-container {
      width: 100%;
      background: var(--bg-muted);
      height: 8px;
      border-radius: 99px;
      overflow: hidden;
      margin-bottom: 2rem;
    }

    .progress-bar-fill {
      background: #10b981;
      height: 100%;
      border-radius: 99px;
    }

    .badge-group {
      display: flex;
      gap: 0.75rem;
      margin-top: 0.5rem;
      flex-wrap: wrap;
    }

    .info-badge {
      font-size: 0.85rem;
      padding: 0.4rem 0.8rem;
      border-radius: 999px; /* Pill shape */
      font-weight: 800;
      white-space: nowrap;
    }

    .bg-green-soft { background: #ecfdf5; color: #059669; border: 1px solid #a7f3d0; }
    .bg-amber-soft { background: #fffbeb; color: #d97706; border: 1px solid #fde68a; }

    .feed-item {
      display: flex;
      gap: 1.25rem;
      position: relative;
      padding-bottom: 2rem;
    }

    .feed-item:last-child {
      padding-bottom: 0;
    }

    .feed-item::before {
      content: '';
      position: absolute;
      left: 17px; top: 38px; bottom: 0;
      width: 2px;
      background: var(--border-light);
    }

    .feed-item:last-child::before {
      display: none;
    }

    .feed-icon {
      width: 36px; height: 36px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      background: white;
      border: 2px solid var(--border-light);
      z-index: 1;
      flex-shrink: 0;
    }

    .feed-content {
      flex: 1;
      padding-top: 6px;
    }

    .feed-title {
      font-size: 1rem;
      font-weight: 700;
      color: var(--text-main);
      margin-bottom: 0.3rem;
    }

    .feed-time {
      font-size: 0.9rem;
      color: var(--text-muted);
      font-weight: 500;
    }

    .animate-fade-in {
      animation: fadeIn 0.4s ease-out forwards;
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
  `;

  return (
    <div className="enterprise-dashboard animate-fade-in">
      <style>{dashboardStyles}</style>
      <div className="bg-grid"></div>

      {/* Operational Summary Panel */}
      <div className="summary-panel">
        <div>
          <h1 className="summary-title">
            Welcome Back, {user?.name || 'User'}
            <span className="status-indicator">
              <Radio size={14} className="animate-pulse" /> Live
            </span>
          </h1>
          <p className="summary-subtitle">Super Admin Dashboard - Monitor employee transport, fleet activity and assignments.</p>
        </div>
        <div className="action-group">
          <button className="action-btn action-secondary">
            <FileText size={18} /> Generate Report
          </button>
          <button className="action-btn action-secondary">
            <Car size={18} /> Assign Vehicle
          </button>
          <Link to="/new" className="action-btn action-primary">
            <Plus size={18} /> Book Trip
          </Link>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="metric-grid">
        <div className="metric-card">
          <div className="metric-header">
            <div className="metric-icon" style={{ background: '#e0f2fe', color: '#0284c7' }}>
              <Activity size={24} />
            </div>
            <span className="metric-trend trend-up">+12%</span>
          </div>
          <div className="metric-value">{trips.length}</div>
          <div className="metric-label">Total Trips</div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <div className="metric-icon" style={{ background: '#ecfdf5', color: '#059669' }}>
              <CheckCircle2 size={24} />
            </div>
            <span className="metric-trend trend-up">+5%</span>
          </div>
          <div className="metric-value">{trips.filter(t => t.status === 'Completed').length}</div>
          <div className="metric-label">Completed</div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <div className="metric-icon" style={{ background: '#fffbeb', color: '#d97706' }}>
              <Clock size={24} />
            </div>
            <span className="metric-trend trend-neutral">0%</span>
          </div>
          <div className="metric-value">{trips.filter(t => t.status !== 'Completed').length}</div>
          <div className="metric-label">Pending / Active</div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <div className="metric-icon" style={{ background: '#f3e8ff', color: '#7e22ce' }}>
              <Car size={24} />
            </div>
            <span className="metric-trend trend-up">+2</span>
          </div>
          <div className="metric-value">42</div>
          <div className="metric-label">Active Vehicles</div>
        </div>
      </div>

      {/* Split Layout: Operations List & Details Sidebar */}
      <div className="dashboard-split">
        
        {/* Recent Operations */}
        <div className="op-container flex flex-col">
          <div className="op-header">
            <h2 className="op-title">Recent Operations</h2>
            <div className="flex gap-3">
              <div className="relative">
                <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search by ID, route, driver..."
                  className="op-search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <button className="action-secondary op-view-all" onClick={() => setSearchQuery('')}>Clear</button>
            </div>
          </div>
          
          <div className="op-list">
            {trips.length === 0 ? (
              <div className="p-8 text-center text-slate-500">No recent operations.</div>
            ) : filteredTrips.length === 0 ? (
              <div className="p-8 text-center text-slate-500">No trips match your search.</div>
            ) : (
              filteredTrips.map(trip => {
                const isActive = trip.status !== 'Completed' && trip.status !== 'Cancelled';
                return (
                  <div key={trip.id} className="op-row">
                    {/* Left Block */}
                    <div>
                      <div className="trip-id">{trip.id}</div>
                      <div className="trip-date"><Calendar size={16} className="text-slate-400" /> {trip.date}</div>
                      <div className="trip-time">{trip.time}</div>
                    </div>

                    {/* Center Block */}
                    <div className="flex flex-col justify-center">
                      <div className="route-display">
                        <div className="location-text">{trip.pickup}</div>
                        <div className="route-line-container">
                          <div className="route-dot"></div>
                          <div className="route-track">
                            {isActive && <div className="route-progress"></div>}
                          </div>
                          <div className="route-dot end"></div>
                        </div>
                        <div className="location-text text-right">{trip.drop}</div>
                      </div>
                      
                      {/* Structured Meta Box */}
                      <div className="meta-container">
                        <div className="meta-badge eta">
                          <Clock size={14} /> ETA: {trip.eta || '--'}
                        </div>
                        <div className="meta-badge info">
                          <Car size={14} /> {trip.vehicle || 'Unassigned'}
                        </div>
                        <div className="meta-badge info">
                          <UserPlus size={14} /> {trip.driver || 'Unassigned'}
                        </div>
                      </div>
                    </div>

                    {/* Right Block */}
                    <div className="op-actions">
                      <span className={`status-chip ${getStatusColor(trip.status)}`}>
                        {trip.status}
                      </span>
                      <div className="btn-group">
                        <Link to="/tracking" className="btn-sm btn-primary-sm">
                          <Navigation size={14} /> Track
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Enterprise Details Sidebar */}
        <div className="sidebar-wrapper">
          <div className="sidebar-panel">
            <h3 className="sidebar-title">
              Fleet Status
              <span className="text-sm text-slate-500 font-medium flex items-center gap-1.5">
                <RefreshCw size={14} /> Sync: Just now
              </span>
            </h3>
            
            <div>
              <div className="fleet-stat-row">
                <div className="fleet-stat-label">
                  <Users size={18} /> Online Drivers
                </div>
                <div className="fleet-stat-value">124 / 150</div>
              </div>
              <div className="progress-bar-container">
                <div className="progress-bar-fill" style={{ width: '82%' }}></div>
              </div>

              <div className="fleet-stat-row">
                <div className="fleet-stat-label">
                  <Car size={18} /> Vehicle Availability
                </div>
                <div className="fleet-stat-value">32 Idle</div>
              </div>
              <div className="badge-group">
                <span className="info-badge bg-green-soft">85 Active</span>
                <span className="info-badge bg-amber-soft">8 Maintenance</span>
              </div>
            </div>
          </div>

          <div className="sidebar-panel" style={{ flex: 1 }}>
            <h3 className="sidebar-title" style={{ marginBottom: '2rem' }}>Activity Feed</h3>
            
            <div>
              <div className="feed-item">
                <div className="feed-icon border-emerald-200 text-emerald-600"><CheckCircle2 size={16} /></div>
                <div className="feed-content">
                  <div className="feed-title">Trip TRP-1042 Completed</div>
                  <div className="feed-time">2 mins ago by Driver Suresh</div>
                </div>
              </div>
              <div className="feed-item">
                <div className="feed-icon border-blue-200 text-blue-600"><Navigation size={16} /></div>
                <div className="feed-content">
                  <div className="feed-title">Vehicle MH12AB1234 Assigned</div>
                  <div className="feed-time">15 mins ago to TRP-1045</div>
                </div>
              </div>
              <div className="feed-item">
                <div className="feed-icon border-amber-200 text-amber-600"><Clock size={16} /></div>
                <div className="feed-content">
                  <div className="feed-title">New Request Pending</div>
                  <div className="feed-time">28 mins ago from HR Dept</div>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
