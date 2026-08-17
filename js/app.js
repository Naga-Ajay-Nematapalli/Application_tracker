// Placement Companion - React Application Main Module
const { useState, useEffect, useMemo } = React;

// Default API Base URL for Spring Boot backend
const API_BASE_URL = 'http://localhost:8080/api/applications';

// Axios Instance Configuration
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 5000,
  headers: {
    'Content-Type': 'application/json'
  }
});

function App() {
  // Application State
  const [applications, setApplications] = useState([]);
  const [activeTab, setActiveTab] = useState('kanban'); // 'dashboard', 'kanban', 'table', 'analytics'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [selectedJobType, setSelectedJobType] = useState('ALL');
  const [sortBy, setSortBy] = useState('newest');
  
  // Modals & UI States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingApp, setEditingApp] = useState(null);
  const [viewingApp, setViewingApp] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);
  
  // Backend Integration State
  const [isBackendConnected, setIsBackendConnected] = useState(false);
  const [useBackendAPI, setUseBackendAPI] = useState(false);
  const [loading, setLoading] = useState(true);

  // Initialize Applications from LocalStorage or Mock Data
  useEffect(() => {
    loadApplications();
  }, [useBackendAPI]);

  const showToast = (message, type = 'success') => {
    setToastMessage({ message, type });
    setTimeout(() => setToastMessage(null), 3500);
  };

  const loadApplications = async () => {
    setLoading(true);
    if (useBackendAPI) {
      try {
        const response = await api.get('');
        setApplications(response.data);
        setIsBackendConnected(true);
        showToast('Successfully synced with Spring Boot REST API');
      } catch (err) {
        console.warn('Backend REST API unavailable, falling back to LocalStorage demo mode:', err);
        setIsBackendConnected(false);
        loadLocalData();
        showToast('Spring Boot API unavailable at localhost:8080. Running in LocalStorage Demo Mode.', 'warning');
      }
    } else {
      loadLocalData();
    }
    setLoading(false);
  };

  const loadLocalData = () => {
    const saved = localStorage.getItem('placement_companion_apps');
    if (saved) {
      try {
        setApplications(JSON.parse(saved));
      } catch (e) {
        setApplications(window.INITIAL_APPLICATIONS || []);
      }
    } else {
      setApplications(window.INITIAL_APPLICATIONS || []);
      localStorage.setItem('placement_companion_apps', JSON.stringify(window.INITIAL_APPLICATIONS));
    }
  };

  const saveLocalData = (updatedList) => {
    setApplications(updatedList);
    localStorage.setItem('placement_companion_apps', JSON.stringify(updatedList));
  };

  // CRUD Operations
  const handleCreateApplication = async (formData) => {
    const newApp = {
      ...formData,
      id: Date.now().toString(),
      createdAt: new Date().toISOString()
    };

    if (useBackendAPI && isBackendConnected) {
      try {
        const res = await api.post('', newApp);
        setApplications([res.data, ...applications]);
        showToast(`Created application for ${formData.companyName} via REST API`);
      } catch (err) {
        showToast('Failed to save via API, saved locally', 'warning');
        saveLocalData([newApp, ...applications]);
      }
    } else {
      saveLocalData([newApp, ...applications]);
      showToast(`Added application for ${formData.companyName}`);
    }
    setIsAddModalOpen(false);
  };

  const handleUpdateApplication = async (updatedData) => {
    if (useBackendAPI && isBackendConnected) {
      try {
        const res = await api.put(`/${updatedData.id}`, updatedData);
        const newList = applications.map(app => app.id === updatedData.id ? res.data : app);
        setApplications(newList);
        showToast(`Updated ${updatedData.companyName} application`);
      } catch (err) {
        showToast('Failed to update via API', 'error');
      }
    } else {
      const newList = applications.map(app => app.id === updatedData.id ? updatedData : app);
      saveLocalData(newList);
      showToast(`Updated ${updatedData.companyName} application`);
    }
    setEditingApp(null);
  };

  const handleUpdateStatus = async (appId, newStatus) => {
    const targetApp = applications.find(a => a.id === appId);
    if (!targetApp) return;

    const updatedApp = { ...targetApp, status: newStatus };

    if (useBackendAPI && isBackendConnected) {
      try {
        await api.patch(`/${appId}/status`, { status: newStatus });
        const newList = applications.map(a => a.id === appId ? updatedApp : a);
        setApplications(newList);
        showToast(`Status updated to ${newStatus}`);
      } catch (err) {
        // Fallback local update
        const newList = applications.map(a => a.id === appId ? updatedApp : a);
        saveLocalData(newList);
        showToast(`Status updated to ${newStatus} (Local)`);
      }
    } else {
      const newList = applications.map(a => a.id === appId ? updatedApp : a);
      saveLocalData(newList);
      showToast(`Moved to ${newStatus}`);
    }
    if (viewingApp && viewingApp.id === appId) {
      setViewingApp(updatedApp);
    }
  };

  const handleDeleteApplication = async (appId) => {
    const target = applications.find(a => a.id === appId);
    if (!confirm(`Are you sure you want to delete application for ${target?.companyName || 'this company'}?`)) return;

    if (useBackendAPI && isBackendConnected) {
      try {
        await api.delete(`/${appId}`);
        const newList = applications.filter(a => a.id !== appId);
        setApplications(newList);
        showToast('Deleted application via REST API');
      } catch (err) {
        showToast('Failed to delete via API', 'error');
      }
    } else {
      const newList = applications.filter(a => a.id !== appId);
      saveLocalData(newList);
      showToast('Deleted application');
    }
    if (viewingApp && viewingApp.id === appId) setViewingApp(null);
  };

  // Export Data to CSV
  const handleExportCSV = () => {
    if (applications.length === 0) return;
    const headers = ['Company', 'Job Title', 'Job Type', 'Location', 'Package/Stipend', 'Application Date', 'Status', 'Interview Schedule', 'Notes'];
    const rows = applications.map(app => [
      `"${app.companyName}"`,
      `"${app.jobTitle}"`,
      `"${app.jobType}"`,
      `"${app.location}"`,
      `"${app.packageOffered}"`,
      `"${app.applicationDate}"`,
      `"${app.status}"`,
      `"${app.interviewDate || ''}"`,
      `"${(app.notes || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `placement_applications_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Exported applications to CSV');
  };

  // Filter & Sort Applications
  const filteredApplications = useMemo(() => {
    return applications
      .filter(app => {
        const matchesSearch = searchQuery === '' || 
          app.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          app.jobTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (app.location && app.location.toLowerCase().includes(searchQuery.toLowerCase()));
        
        const matchesStatus = selectedStatus === 'ALL' || app.status === selectedStatus;
        const matchesJobType = selectedJobType === 'ALL' || app.jobType === selectedJobType;

        return matchesSearch && matchesStatus && matchesJobType;
      })
      .sort((a, b) => {
        if (sortBy === 'newest') return new Date(b.applicationDate) - new Date(a.applicationDate);
        if (sortBy === 'oldest') return new Date(a.applicationDate) - new Date(b.applicationDate);
        if (sortBy === 'company') return a.companyName.localeCompare(b.companyName);
        return 0;
      });
  }, [applications, searchQuery, selectedStatus, selectedJobType, sortBy]);

  // Statistics Summary
  const stats = useMemo(() => {
    const total = applications.length;
    const applied = applications.filter(a => a.status === 'Applied').length;
    const shortlisted = applications.filter(a => a.status === 'Shortlisted').length;
    const interview = applications.filter(a => a.status === 'Interview').length;
    const selected = applications.filter(a => a.status === 'Selected').length;
    const rejected = applications.filter(a => a.status === 'Rejected').length;
    
    const offerRate = total > 0 ? ((selected / total) * 100).toFixed(1) : 0;
    const responseRate = total > 0 ? (((shortlisted + interview + selected + rejected) / total) * 100).toFixed(1) : 0;

    return { total, applied, shortlisted, interview, selected, rejected, offerRate, responseRate };
  }, [applications]);

  return (
    <div className="min-h-screen flex flex-col bg-[#0b0f19] text-slate-100">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className={`fixed bottom-6 right-6 z-50 px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 border animate-fade-in ${
          toastMessage.type === 'error' ? 'bg-red-950/90 border-red-500/50 text-red-200' :
          toastMessage.type === 'warning' ? 'bg-amber-950/90 border-amber-500/50 text-amber-200' :
          'bg-emerald-950/90 border-emerald-500/50 text-emerald-200'
        }`}>
          <i data-lucide={toastMessage.type === 'error' ? 'alert-circle' : toastMessage.type === 'warning' ? 'alert-triangle' : 'check-circle'} className="w-5 h-5"></i>
          <span className="text-sm font-medium">{toastMessage.message}</span>
        </div>
      )}

      {/* Main Navbar */}
      <header className="sticky top-0 z-40 glass-nav">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            
            {/* Brand Logo */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                <i data-lucide="briefcase" className="w-5 h-5 text-white"></i>
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight bg-gradient-to-r from-white via-slate-200 to-indigo-200 bg-clip-text text-transparent">
                  Placement Companion
                </h1>
                <p className="text-xs text-slate-400 font-medium">Job Application Tracker</p>
              </div>
            </div>

            {/* Navigation Tabs */}
            <nav className="hidden md:flex items-center bg-slate-900/60 p-1.5 rounded-xl border border-slate-800">
              <button
                onClick={() => setActiveTab('kanban')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === 'kanban' ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30' : 'text-slate-400 hover:text-white'
                }`}
              >
                <i data-lucide="kanban" className="w-4 h-4"></i>
                Kanban Pipeline
              </button>
              <button
                onClick={() => setActiveTab('table')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === 'table' ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30' : 'text-slate-400 hover:text-white'
                }`}
              >
                <i data-lucide="list" className="w-4 h-4"></i>
                List View
              </button>
              <button
                onClick={() => setActiveTab('analytics')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === 'analytics' ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30' : 'text-slate-400 hover:text-white'
                }`}
              >
                <i data-lucide="bar-chart-3" className="w-4 h-4"></i>
                Analytics
              </button>
            </nav>

            {/* Right Action & API Toggle */}
            <div className="flex items-center gap-3">
              {/* REST API Toggle */}
              <button
                onClick={() => setUseBackendAPI(!useBackendAPI)}
                title={useBackendAPI ? "Using Spring Boot REST API (http://localhost:8080)" : "Click to connect Spring Boot REST API"}
                className={`hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                  useBackendAPI && isBackendConnected 
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                    : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${useBackendAPI && isBackendConnected ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`}></span>
                {useBackendAPI ? (isBackendConnected ? 'API Connected' : 'Connecting API...') : 'Demo Mode'}
              </button>

              {/* Add Application Button */}
              <button
                onClick={() => setIsAddModalOpen(true)}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-600/25 transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <i data-lucide="plus" className="w-4 h-4"></i>
                Add Application
              </button>
            </div>

          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">

        {/* Stats Metrics Banner */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <StatCard label="Total Applied" value={stats.total} icon="briefcase" color="text-slate-300" bg="bg-slate-800/60" />
          <StatCard label="Applied" value={stats.applied} icon="send" color="text-blue-400" bg="bg-blue-500/10" badge="Applied" />
          <StatCard label="Shortlisted" value={stats.shortlisted} icon="file-check" color="text-purple-400" bg="bg-purple-500/10" badge="Shortlisted" />
          <StatCard label="Interviewing" value={stats.interview} icon="calendar" color="text-amber-400" bg="bg-amber-500/10" badge="Interview" />
          <StatCard label="Selected" value={stats.selected} icon="trophy" color="text-emerald-400" bg="bg-emerald-500/10" badge="Selected" />
          <StatCard label="Rejected" value={stats.rejected} icon="x-circle" color="text-rose-400" bg="bg-rose-500/10" badge="Rejected" />
        </div>

        {/* Filter and Search Controls */}
        <div className="glass-panel p-4 rounded-2xl flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          
          {/* Search Input */}
          <div className="relative flex-1">
            <i data-lucide="search" className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"></i>
            <input
              type="text"
              placeholder="Search company, job role, or location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-900/80 border border-slate-700/80 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-all"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 text-xs">
                ✕
              </button>
            )}
          </div>

          {/* Filters & Export */}
          <div className="flex flex-wrap items-center gap-2">
            
            {/* Status Filter Pills */}
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-3 py-2 bg-slate-900/80 border border-slate-700/80 rounded-xl text-xs text-slate-300 font-medium focus:outline-none focus:border-indigo-500"
            >
              <option value="ALL">All Statuses</option>
              <option value="Applied">Applied</option>
              <option value="Shortlisted">Shortlisted</option>
              <option value="Interview">Interview</option>
              <option value="Selected">Selected</option>
              <option value="Rejected">Rejected</option>
            </select>

            {/* Job Type Filter */}
            <select
              value={selectedJobType}
              onChange={(e) => setSelectedJobType(e.target.value)}
              className="px-3 py-2 bg-slate-900/80 border border-slate-700/80 rounded-xl text-xs text-slate-300 font-medium focus:outline-none focus:border-indigo-500"
            >
              <option value="ALL">All Types</option>
              <option value="Full-time">Full-time</option>
              <option value="Internship">Internship</option>
            </select>

            {/* Sort Dropdown */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-2 bg-slate-900/80 border border-slate-700/80 rounded-xl text-xs text-slate-300 font-medium focus:outline-none focus:border-indigo-500"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="company">Company Name A-Z</option>
            </select>

            {/* CSV Export Button */}
            <button
              onClick={handleExportCSV}
              title="Export to CSV"
              className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 rounded-xl text-xs font-medium transition-all"
            >
              <i data-lucide="download" className="w-3.5 h-3.5"></i>
              Export CSV
            </button>

          </div>
        </div>

        {/* View Switcher Output */}
        {activeTab === 'kanban' && (
          <KanbanBoard
            applications={filteredApplications}
            onMoveStatus={handleUpdateStatus}
            onEdit={setEditingApp}
            onView={setViewingApp}
            onDelete={handleDeleteApplication}
          />
        )}

        {activeTab === 'table' && (
          <TableView
            applications={filteredApplications}
            onEdit={setEditingApp}
            onView={setViewingApp}
            onDelete={handleDeleteApplication}
            onMoveStatus={handleUpdateStatus}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsView applications={applications} stats={stats} />
        )}

      </main>

      {/* Add Application Modal */}
      {isAddModalOpen && (
        <ApplicationModal
          title="Add New Application"
          onSubmit={handleCreateApplication}
          onClose={() => setIsAddModalOpen(false)}
        />
      )}

      {/* Edit Application Modal */}
      {editingApp && (
        <ApplicationModal
          title={`Edit ${editingApp.companyName} Application`}
          initialData={editingApp}
          onSubmit={handleUpdateApplication}
          onClose={() => setEditingApp(null)}
        />
      )}

      {/* View Details Modal */}
      {viewingApp && (
        <ViewDetailsModal
          app={viewingApp}
          onClose={() => setViewingApp(null)}
          onEdit={(app) => { setViewingApp(null); setEditingApp(app); }}
          onDelete={handleDeleteApplication}
          onStatusChange={handleUpdateStatus}
        />
      )}

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-800/80 py-4 text-center text-xs text-slate-500">
        <p>Placement Companion • Job & Internship Application Tracker • Built with React & Spring Boot</p>
      </footer>
    </div>
  );
}

// Sub-component: Stat Overview Cards
function StatCard({ label, value, icon, color, bg }) {
  return (
    <div className={`${bg} border border-slate-800/80 p-3.5 rounded-2xl flex items-center justify-between transition-all hover:border-slate-700`}>
      <div>
        <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">{label}</p>
        <h3 className="text-xl font-bold text-white mt-0.5">{value}</h3>
      </div>
      <div className={`w-8 h-8 rounded-xl ${bg} flex items-center justify-center ${color}`}>
        <i data-lucide={icon} className="w-4 h-4"></i>
      </div>
    </div>
  );
}

// Sub-component: Kanban Pipeline Board
function KanbanBoard({ applications, onMoveStatus, onEdit, onView, onDelete }) {
  const columns = [
    { key: 'Applied', title: 'Applied', colorClass: 'applied-col', icon: 'send', bgBadge: 'bg-blue-500/10 text-blue-400 border-blue-500/30' },
    { key: 'Shortlisted', title: 'Shortlisted', colorClass: 'shortlisted-col', icon: 'file-check', bgBadge: 'bg-purple-500/10 text-purple-400 border-purple-500/30' },
    { key: 'Interview', title: 'Interview', colorClass: 'interview-col', icon: 'calendar', bgBadge: 'bg-amber-500/10 text-amber-400 border-amber-500/30' },
    { key: 'Selected', title: 'Selected', colorClass: 'selected-col', icon: 'trophy', bgBadge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' },
    { key: 'Rejected', title: 'Rejected', colorClass: 'rejected-col', icon: 'x-circle', bgBadge: 'bg-rose-500/10 text-rose-400 border-rose-500/30' }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
      {columns.map(col => {
        const colApps = applications.filter(a => a.status === col.key);
        return (
          <div key={col.key} className={`kanban-col ${col.colorClass} p-3.5`}>
            
            {/* Column Header */}
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold border ${col.bgBadge}`}>
                  <i data-lucide={col.icon} className="w-3.5 h-3.5"></i>
                </span>
                <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">{col.title}</h4>
              </div>
              <span className="px-2 py-0.5 bg-slate-800 text-slate-400 rounded-md text-[11px] font-bold">
                {colApps.length}
              </span>
            </div>

            {/* Application Cards List */}
            <div className="space-y-3 flex-1 overflow-y-auto max-h-[70vh] pr-1">
              {colApps.length === 0 ? (
                <div className="h-28 border border-dashed border-slate-800 rounded-xl flex items-center justify-center text-slate-600 text-xs font-medium">
                  No applications
                </div>
              ) : (
                colApps.map(app => (
                  <KanbanCard
                    key={app.id}
                    app={app}
                    onMoveStatus={onMoveStatus}
                    onEdit={onEdit}
                    onView={onView}
                    onDelete={onDelete}
                  />
                ))
              )}
            </div>

          </div>
        );
      })}
    </div>
  );
}

// Sub-component: Individual Kanban Card
function KanbanCard({ app, onMoveStatus, onEdit, onView, onDelete }) {
  const [showMenu, setShowMenu] = useState(false);

  return (
    <div className="application-card glass-panel p-3.5 rounded-xl space-y-3 relative group">
      
      {/* Top Company & Actions */}
      <div className="flex items-start justify-between gap-2">
        <div onClick={() => onView(app)} className="cursor-pointer flex-1 min-w-0">
          <h4 className="text-sm font-bold text-white truncate hover:text-indigo-400 transition-colors">
            {app.companyName}
          </h4>
          <p className="text-xs font-medium text-slate-400 truncate mt-0.5">{app.jobTitle}</p>
        </div>

        {/* Quick Menu */}
        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="p-1 text-slate-500 hover:text-slate-300 rounded-lg hover:bg-slate-800"
          >
            <i data-lucide="more-vertical" className="w-4 h-4"></i>
          </button>
          {showMenu && (
            <div className="absolute right-0 top-6 z-20 w-36 bg-slate-900 border border-slate-800 rounded-xl shadow-xl py-1 text-xs">
              <button
                onClick={() => { onView(app); setShowMenu(false); }}
                className="w-full text-left px-3 py-1.5 text-slate-300 hover:bg-slate-800 flex items-center gap-2"
              >
                <i data-lucide="eye" className="w-3.5 h-3.5"></i> View Details
              </button>
              <button
                onClick={() => { onEdit(app); setShowMenu(false); }}
                className="w-full text-left px-3 py-1.5 text-slate-300 hover:bg-slate-800 flex items-center gap-2"
              >
                <i data-lucide="edit-3" className="w-3.5 h-3.5"></i> Edit
              </button>
              <button
                onClick={() => { onDelete(app.id); setShowMenu(false); }}
                className="w-full text-left px-3 py-1.5 text-rose-400 hover:bg-slate-800 flex items-center gap-2 border-t border-slate-800"
              >
                <i data-lucide="trash-2" className="w-3.5 h-3.5"></i> Delete
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Package & Location */}
      <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
        <span className="font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md">
          {app.packageOffered || 'N/A'}
        </span>
        <span className="truncate max-w-[120px] text-slate-500">{app.location || 'Remote/India'}</span>
      </div>

      {/* Interview Date Banner if available */}
      {app.interviewDate && app.status === 'Interview' && (
        <div className="bg-amber-500/10 border border-amber-500/30 p-2 rounded-lg text-[11px] text-amber-300 flex items-center gap-1.5 font-medium">
          <i data-lucide="clock" className="w-3.5 h-3.5 text-amber-400"></i>
          <span>Interview: {new Date(app.interviewDate).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</span>
        </div>
      )}

      {/* Quick Move Status Buttons */}
      <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-1 text-[10px]">
        <span className="text-slate-500">Move to:</span>
        <div className="flex items-center gap-1">
          {['Applied', 'Shortlisted', 'Interview', 'Selected', 'Rejected'].filter(s => s !== app.status).map(status => (
            <button
              key={status}
              onClick={() => onMoveStatus(app.id, status)}
              className="px-1.5 py-0.5 bg-slate-800/80 hover:bg-indigo-600 text-slate-400 hover:text-white rounded font-medium transition-all"
              title={`Move to ${status}`}
            >
              {status.slice(0, 3)}
            </button>
          ))}
        </div>
      </div>

    </div>
  );
}

// Sub-component: Table View
function TableView({ applications, onEdit, onView, onDelete, onMoveStatus }) {
  return (
    <div className="glass-panel rounded-2xl overflow-hidden border border-slate-800">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-900/90 text-slate-400 uppercase font-semibold border-b border-slate-800">
            <tr>
              <th className="p-4">Company</th>
              <th className="p-4">Role & Type</th>
              <th className="p-4">Package</th>
              <th className="p-4">Applied Date</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-slate-300">
            {applications.length === 0 ? (
              <tr>
                <td colSpan="6" className="p-8 text-center text-slate-500">
                  No job applications matching current filters.
                </td>
              </tr>
            ) : (
              applications.map(app => (
                <tr key={app.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="p-4 font-bold text-white flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center font-extrabold text-sm">
                      {app.companyName.charAt(0)}
                    </div>
                    <div>
                      <div>{app.companyName}</div>
                      <div className="text-[11px] font-normal text-slate-400">{app.location || 'India'}</div>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="font-semibold text-slate-200">{app.jobTitle}</div>
                    <span className="text-[10px] text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded mt-0.5 inline-block">
                      {app.jobType}
                    </span>
                  </td>
                  <td className="p-4 font-semibold text-emerald-400">
                    {app.packageOffered || 'N/A'}
                  </td>
                  <td className="p-4 text-slate-400">
                    {app.applicationDate ? new Date(app.applicationDate).toLocaleDateString() : 'N/A'}
                  </td>
                  <td className="p-4">
                    <span className={`status-badge ${app.status.toLowerCase()}`}>
                      <span className="pulse-dot"></span>
                      {app.status}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => onView(app)}
                        className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg"
                        title="View Details"
                      >
                        <i data-lucide="eye" className="w-4 h-4"></i>
                      </button>
                      <button
                        onClick={() => onEdit(app)}
                        className="p-1.5 bg-slate-800 hover:bg-indigo-600 text-slate-300 hover:text-white rounded-lg"
                        title="Edit Application"
                      >
                        <i data-lucide="edit-3" className="w-4 h-4"></i>
                      </button>
                      <button
                        onClick={() => onDelete(app.id)}
                        className="p-1.5 bg-slate-800 hover:bg-rose-600 text-slate-300 hover:text-white rounded-lg"
                        title="Delete"
                      >
                        <i data-lucide="trash-2" className="w-4 h-4"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// Sub-component: Analytics View
function AnalyticsView({ applications, stats }) {
  const maxVal = Math.max(stats.applied, stats.shortlisted, stats.interview, stats.selected, stats.rejected, 1);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Placement Rate Card */}
        <div className="glass-panel p-5 rounded-2xl space-y-2 border border-slate-800">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Placement Success Rate</p>
          <div className="flex items-baseline gap-2">
            <h2 className="text-3xl font-extrabold text-emerald-400">{stats.offerRate}%</h2>
            <span className="text-xs text-slate-400">offers secured</span>
          </div>
          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
            <div className="bg-emerald-500 h-full transition-all" style={{ width: `${stats.offerRate}%` }}></div>
          </div>
        </div>

        {/* Response Rate Card */}
        <div className="glass-panel p-5 rounded-2xl space-y-2 border border-slate-800">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Company Response Rate</p>
          <div className="flex items-baseline gap-2">
            <h2 className="text-3xl font-extrabold text-indigo-400">{stats.responseRate}%</h2>
            <span className="text-xs text-slate-400">responses received</span>
          </div>
          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
            <div className="bg-indigo-500 h-full transition-all" style={{ width: `${stats.responseRate}%` }}></div>
          </div>
        </div>

        {/* Active Pipeline Card */}
        <div className="glass-panel p-5 rounded-2xl space-y-2 border border-slate-800">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Interviews</p>
          <div className="flex items-baseline gap-2">
            <h2 className="text-3xl font-extrabold text-amber-400">{stats.interview}</h2>
            <span className="text-xs text-slate-400">rounds in progress</span>
          </div>
          <p className="text-xs text-slate-500">Keep preparing DSA & System Design!</p>
        </div>

      </div>

      {/* Visual Distribution Chart */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider">Application Status Breakdown</h3>
        <div className="space-y-3 pt-2">
          
          <BarRow label="Applied" count={stats.applied} total={maxVal} color="bg-blue-500" text="text-blue-400" />
          <BarRow label="Shortlisted" count={stats.shortlisted} total={maxVal} color="bg-purple-500" text="text-purple-400" />
          <BarRow label="Interviewing" count={stats.interview} total={maxVal} color="bg-amber-500" text="text-amber-400" />
          <BarRow label="Selected (Offers)" count={stats.selected} total={maxVal} color="bg-emerald-500" text="text-emerald-400" />
          <BarRow label="Rejected" count={stats.rejected} total={maxVal} color="bg-rose-500" text="text-rose-400" />

        </div>
      </div>
    </div>
  );
}

function BarRow({ label, count, total, color, text }) {
  const percentage = total > 0 ? ((count / total) * 100).toFixed(0) : 0;
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs font-medium">
        <span className="text-slate-300">{label}</span>
        <span className={`font-bold ${text}`}>{count}</span>
      </div>
      <div className="w-full bg-slate-900 h-3 rounded-full overflow-hidden p-0.5 border border-slate-800">
        <div className={`${color} h-full rounded-full transition-all duration-500`} style={{ width: `${percentage}%` }}></div>
      </div>
    </div>
  );
}

// Sub-component: Add/Edit Application Modal
function ApplicationModal({ title, initialData = null, onSubmit, onClose }) {
  const [formData, setFormData] = useState(initialData || {
    companyName: '',
    jobTitle: '',
    jobType: 'Full-time',
    location: '',
    packageOffered: '',
    applicationDate: new Date().toISOString().slice(0, 10),
    status: 'Applied',
    interviewDate: '',
    jobUrl: '',
    contactEmail: '',
    notes: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.companyName || !formData.jobTitle) {
      alert('Please fill in required fields: Company Name and Job Title.');
      return;
    }
    onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-overlay animate-fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl max-h-[90vh] flex flex-col shadow-2xl">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <h3 className="text-base font-bold text-white">{title}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-lg">✕</button>
        </div>

        {/* Body Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1 text-xs">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-400 font-semibold mb-1">Company Name *</label>
              <input
                type="text"
                name="companyName"
                required
                placeholder="e.g. Google, Microsoft"
                value={formData.companyName}
                onChange={handleChange}
                className="w-full px-3 py-2 custom-input rounded-xl"
              />
            </div>
            <div>
              <label className="block text-slate-400 font-semibold mb-1">Job Role / Title *</label>
              <input
                type="text"
                name="jobTitle"
                required
                placeholder="e.g. Software Engineer, SDE-1"
                value={formData.jobTitle}
                onChange={handleChange}
                className="w-full px-3 py-2 custom-input rounded-xl"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-slate-400 font-semibold mb-1">Job Type</label>
              <select
                name="jobType"
                value={formData.jobType}
                onChange={handleChange}
                className="w-full px-3 py-2 custom-input rounded-xl"
              >
                <option value="Full-time">Full-time</option>
                <option value="Internship">Internship</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-400 font-semibold mb-1">Application Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full px-3 py-2 custom-input rounded-xl"
              >
                <option value="Applied">Applied</option>
                <option value="Shortlisted">Shortlisted</option>
                <option value="Interview">Interview</option>
                <option value="Selected">Selected</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-400 font-semibold mb-1">Package / Stipend</label>
              <input
                type="text"
                name="packageOffered"
                placeholder="e.g. 18.0 LPA or ₹80k/mo"
                value={formData.packageOffered}
                onChange={handleChange}
                className="w-full px-3 py-2 custom-input rounded-xl"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-400 font-semibold mb-1">Location</label>
              <input
                type="text"
                name="location"
                placeholder="e.g. Bengaluru / Hybrid"
                value={formData.location}
                onChange={handleChange}
                className="w-full px-3 py-2 custom-input rounded-xl"
              />
            </div>

            <div>
              <label className="block text-slate-400 font-semibold mb-1">Applied Date</label>
              <input
                type="date"
                name="applicationDate"
                value={formData.applicationDate}
                onChange={handleChange}
                className="w-full px-3 py-2 custom-input rounded-xl"
              />
            </div>
          </div>

          {formData.status === 'Interview' && (
            <div>
              <label className="block text-amber-400 font-semibold mb-1">Interview Date & Time</label>
              <input
                type="datetime-local"
                name="interviewDate"
                value={formData.interviewDate}
                onChange={handleChange}
                className="w-full px-3 py-2 custom-input border-amber-500/50 rounded-xl"
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-400 font-semibold mb-1">Job Portal / Link</label>
              <input
                type="url"
                name="jobUrl"
                placeholder="https://company.com/careers"
                value={formData.jobUrl}
                onChange={handleChange}
                className="w-full px-3 py-2 custom-input rounded-xl"
              />
            </div>
            <div>
              <label className="block text-slate-400 font-semibold mb-1">Contact Email / HR</label>
              <input
                type="email"
                name="contactEmail"
                placeholder="hr@company.com"
                value={formData.contactEmail}
                onChange={handleChange}
                className="w-full px-3 py-2 custom-input rounded-xl"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-400 font-semibold mb-1">Notes & Round Details</label>
            <textarea
              name="notes"
              rows="3"
              placeholder="e.g. Cleared OA test. Topics: Trees, Dynamic Programming, Behavioral..."
              value={formData.notes}
              onChange={handleChange}
              className="w-full px-3 py-2 custom-input rounded-xl resize-none"
            ></textarea>
          </div>

          <div className="pt-4 border-t border-slate-800 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-semibold text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold text-xs shadow-lg shadow-indigo-600/30"
            >
              Save Application
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}

// Sub-component: View Details Modal
function ViewDetailsModal({ app, onClose, onEdit, onDelete, onStatusChange }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-overlay animate-fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl space-y-4">
        
        {/* Modal Header */}
        <div className="px-6 py-4 bg-slate-800/40 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center font-bold text-lg">
              {app.companyName.charAt(0)}
            </div>
            <div>
              <h3 className="text-base font-bold text-white">{app.companyName}</h3>
              <p className="text-xs text-slate-400">{app.jobTitle}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-lg">✕</button>
        </div>

        {/* Modal Content */}
        <div className="px-6 py-2 space-y-4 text-xs">
          
          <div className="flex items-center justify-between bg-slate-800/50 p-3 rounded-xl">
            <span className="text-slate-400 font-medium">Status</span>
            <select
              value={app.status}
              onChange={(e) => onStatusChange(app.id, e.target.value)}
              className="px-3 py-1 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-200 font-bold"
            >
              <option value="Applied">Applied</option>
              <option value="Shortlisted">Shortlisted</option>
              <option value="Interview">Interview</option>
              <option value="Selected">Selected</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3 text-slate-300">
            <div className="bg-slate-800/30 p-3 rounded-xl border border-slate-800">
              <p className="text-slate-500 text-[10px] uppercase font-bold">Package Offered</p>
              <p className="font-bold text-emerald-400 text-sm mt-0.5">{app.packageOffered || 'Not Specified'}</p>
            </div>
            <div className="bg-slate-800/30 p-3 rounded-xl border border-slate-800">
              <p className="text-slate-500 text-[10px] uppercase font-bold">Job Type</p>
              <p className="font-semibold text-slate-200 mt-0.5">{app.jobType}</p>
            </div>
            <div className="bg-slate-800/30 p-3 rounded-xl border border-slate-800">
              <p className="text-slate-500 text-[10px] uppercase font-bold">Location</p>
              <p className="font-semibold text-slate-200 mt-0.5">{app.location || 'India'}</p>
            </div>
            <div className="bg-slate-800/30 p-3 rounded-xl border border-slate-800">
              <p className="text-slate-500 text-[10px] uppercase font-bold">Applied On</p>
              <p className="font-semibold text-slate-200 mt-0.5">{app.applicationDate || 'N/A'}</p>
            </div>
          </div>

          {app.interviewDate && (
            <div className="bg-amber-500/10 border border-amber-500/30 p-3 rounded-xl text-amber-300 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <i data-lucide="calendar" className="w-4 h-4 text-amber-400"></i>
                <span className="font-semibold">Interview Schedule</span>
              </div>
              <span className="font-bold">{new Date(app.interviewDate).toLocaleString()}</span>
            </div>
          )}

          {app.notes && (
            <div className="space-y-1">
              <p className="text-slate-400 font-semibold">Notes & Round Logs:</p>
              <div className="p-3 bg-slate-800/40 rounded-xl text-slate-300 leading-relaxed border border-slate-800">
                {app.notes}
              </div>
            </div>
          )}

          {app.jobUrl && (
            <div>
              <a
                href={app.jobUrl}
                target="_blank"
                rel="noreferrer"
                className="text-indigo-400 hover:underline inline-flex items-center gap-1 font-semibold"
              >
                View Job Posting Link ↗
              </a>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-slate-800/40 border-t border-slate-800 flex items-center justify-between">
          <button
            onClick={() => onDelete(app.id)}
            className="px-3 py-1.5 text-rose-400 hover:bg-rose-500/10 rounded-lg font-semibold"
          >
            Delete
          </button>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-semibold"
            >
              Close
            </button>
            <button
              onClick={() => onEdit(app)}
              className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold"
            >
              Edit Application
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}

// Render React App to DOM
const rootElement = document.getElementById('root');
const root = ReactDOM.createRoot(rootElement);
root.render(<App />);

// Initialize Lucide icons after mount & updates
setTimeout(() => {
  if (window.lucide) lucide.createIcons();
}, 200);
