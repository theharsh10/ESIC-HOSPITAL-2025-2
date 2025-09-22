// Hospital Dashboard JavaScript
class HospitalDashboard {
    constructor() {
        this.currentTab = 'overview';
        this.charts = {};
        this.data = {
            hospitalInfo: {
                name: "Dhanwantari Hospital (ESIC Pune)",
                totalBeds: 350,
                totalStaff: 280,
                departments: ["General Medicine", "Surgery", "Pediatrics", "Gynecology", "Orthopedics", "Cardiology", "Neurology", "ICU", "Emergency"]
            },
            overview: {
                totalOpdCheckIns: 1250,
                newRegistrations: 180,
                onlinePrescriptions: 950,
                pharmacyIssues: 890,
                emergencyCases: 65,
                immunizations: 85,
                monthlyFootfall: [980, 1100, 1250, 1180, 1350, 1200],
                admissions: [45, 52, 38, 60, 48, 55],
                discharges: [42, 48, 41, 58, 45, 50],
                occupancyRate: 78
            },
            opd: {
                checkInsBySpecialty: {
                    "General Medicine": 320,
                    "Surgery": 180,
                    "Pediatrics": 150,
                    "Gynecology": 200,
                    "Orthopedics": 120,
                    "Cardiology": 100,
                    "Others": 180
                },
                gynaecology: {
                    ancCheckups: 85,
                    pncCheckups: 35
                },
                trends: [280, 320, 350, 380, 400, 420, 450, 480, 500, 520, 550, 580]
            },
            ipd: {
                patientClassification: {
                    "ESIC": 180,
                    "PMJAY": 95
                },
                admissionsByWard: {
                    "Male Ward": 85,
                    "Female Ward": 95,
                    "OT Patients": 45,
                    "ICU": 25,
                    "Pediatric": 25
                },
                bedOccupancy: {
                    "Male Ward": {"occupied": 68, "total": 80},
                    "Female Ward": {"occupied": 75, "total": 90}, 
                    "ICU": {"occupied": 18, "total": 25},
                    "Pediatric": {"occupied": 20, "total": 30}
                },
                operations: {
                    "Major Surgery": 15,
                    "Minor Surgery": 25,
                    "C-Section": 8,
                    "Family Planning": 5
                },
                deliveries: {
                    normal: 12,
                    cSection: 8
                }
            },
            icu: {
                patientClassification: {
                    "ESIC": 15,
                    "PMJAY": 10
                },
                totalAdmitted: 25,
                bedOccupancy: {"occupied": 18, "total": 25},
                outcomes: {
                    "Discharged": 45,
                    "Referred": 8,
                    "Mortality": 3
                },
                weeklyTrends: [20, 22, 18, 25, 23, 19, 25]
            },
            laboratory: {
                samplesCollected: {
                    "General Medicine": 180,
                    "Surgery": 95,
                    "Pediatrics": 65,
                    "Gynecology": 85,
                    "ICU": 120,
                    "Emergency": 75
                },
                samplesDispatched: {
                    "General Medicine": 175,
                    "Surgery": 90,
                    "Pediatrics": 62,
                    "Gynecology": 82,
                    "ICU": 115,
                    "Emergency": 70
                },
                positiveCases: {
                    "TB": 3,
                    "Malaria": 1,
                    "Dengue": 2,
                    "Measles": 0,
                    "Rubella": 0
                }
            },
            referrals: {
                byFacilityType: {
                    "Secondary Private": 25,
                    "Tertiary Private (SST)": 18,
                    "Government Hospital": 12,
                    "ESIC Hospital": 8
                },
                monthlyTrends: [50, 55, 48, 63, 58, 62]
            },
            alerts: [
                {
                    type: "warning",
                    message: "ICU Bed Occupancy at 72% - Monitor closely",
                    priority: "medium",
                    department: "ICU",
                    time: "2 minutes ago"
                },
                {
                    type: "info",
                    message: "Laboratory samples pending dispatch: 15",
                    priority: "low",
                    department: "Lab",
                    time: "15 minutes ago"
                },
                {
                    type: "success",
                    message: "Emergency response time improved by 15%",
                    priority: "low",
                    department: "Emergency",
                    time: "1 hour ago"
                }
            ],
            targets: {
                opdFootfall: {"target": 1200, "achieved": 1250},
                bedOccupancy: {"target": 80, "achieved": 78},
                emergencyResponse: {"target": 10, "achieved": 8.5},
                patientSatisfaction: {"target": 85, "achieved": 88}
            }
        };
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.updateTime();
        this.setupOccupancyHeatmap();
        this.hideLoadingOverlay();
        
        // Initialize charts after a short delay to ensure DOM is ready
        setTimeout(() => {
            this.initializeCharts();
        }, 500);
        
        // Update time every second
        setInterval(() => this.updateTime(), 1000);
        
        // Set default date values
        this.setDefaultDates();
    }

    setupEventListeners() {
        // Tab navigation
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tabName = e.currentTarget.getAttribute('data-tab');
                this.switchTab(tabName);
            });
        });

        // Filter apply button
        const applyButton = document.querySelector('.apply-filters-btn');
        if (applyButton) {
            applyButton.addEventListener('click', () => this.applyFilters());
        }

        // Export buttons
        document.querySelectorAll('.export-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const format = e.currentTarget.getAttribute('data-format');
                this.exportData(format);
            });
        });

        // Alert actions
        document.getElementById('markAllRead')?.addEventListener('click', () => this.markAllAlertsRead());
        document.getElementById('refreshAlerts')?.addEventListener('click', () => this.refreshAlerts());

        // Alert item actions
        document.querySelectorAll('.action-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const action = e.currentTarget.textContent.trim();
                this.handleAlertAction(action);
            });
        });
    }

    switchTab(tabName) {
        // Update active tab button
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

        // Update active tab content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(`${tabName}-content`).classList.add('active');

        this.currentTab = tabName;
        
        // Initialize charts for the current tab
        this.initializeTabCharts(tabName);
    }

    initializeCharts() {
        this.initializeTabCharts(this.currentTab);
    }

    initializeTabCharts(tabName) {
        switch(tabName) {
            case 'overview':
                this.createFootfallChart();
                this.createOccupancyChart();
                break;
            case 'opd':
                this.createOpdSpecialtyChart();
                this.createGynaecologyChart();
                this.createOpdTrendsChart();
                break;
            case 'ipd':
                this.createIpdClassificationChart();
                this.createAdmissionsByWardChart();
                this.createOperationsChart();
                break;
            case 'icu':
                this.createIcuOccupancyGauge();
                this.createIcuClassificationChart();
                this.createIcuOutcomesChart();
                this.createIcuTrendsChart();
                break;
            case 'laboratory':
                this.createSamplesCollectedChart();
                this.createSamplesDispatchedChart();
                this.createPositiveCasesChart();
                this.createLabWorkloadChart();
                break;
            case 'referral':
                this.createReferralsByFacilityChart();
                this.createReferralTrendsChart();
                break;
        }
    }

    createFootfallChart() {
        const ctx = document.getElementById('footfallChart');
        if (!ctx) return;

        if (this.charts.footfall) {
            this.charts.footfall.destroy();
        }

        this.charts.footfall = new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                datasets: [
                    {
                        label: 'Patient Footfall',
                        data: this.data.overview.monthlyFootfall,
                        borderColor: 'rgb(192, 21, 47)',
                        backgroundColor: 'rgba(192, 21, 47, 0.1)',
                        fill: true,
                        tension: 0.4
                    },
                    {
                        label: 'Admissions',
                        data: this.data.overview.admissions,
                        borderColor: 'rgb(33, 128, 141)',
                        backgroundColor: 'rgba(33, 128, 141, 0.1)',
                        fill: false,
                        tension: 0.4
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

    createOccupancyChart() {
        const ctx = document.getElementById('occupancyChart');
        if (!ctx) return;

        if (this.charts.occupancy) {
            this.charts.occupancy.destroy();
        }

        this.charts.occupancy = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Occupied', 'Available'],
                datasets: [{
                    data: [this.data.overview.occupancyRate, 100 - this.data.overview.occupancyRate],
                    backgroundColor: ['rgb(192, 21, 47)', 'rgb(245, 245, 245)'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }

    createOpdSpecialtyChart() {
        const ctx = document.getElementById('opdSpecialtyChart');
        if (!ctx) return;

        if (this.charts.opdSpecialty) {
            this.charts.opdSpecialty.destroy();
        }

        this.charts.opdSpecialty = new Chart(ctx, {
            type: 'pie',
            data: {
                labels: Object.keys(this.data.opd.checkInsBySpecialty),
                datasets: [{
                    data: Object.values(this.data.opd.checkInsBySpecialty),
                    backgroundColor: [
                        '#C0152F', '#218D8D', '#F59E0B', '#10B981', 
                        '#8B5CF6', '#F97316', '#EC4899'
                    ]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }

    createGynaecologyChart() {
        const ctx = document.getElementById('gynaecologyChart');
        if (!ctx) return;

        if (this.charts.gynaecology) {
            this.charts.gynaecology.destroy();
        }

        this.charts.gynaecology = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['ANC Check-ups', 'PNC Check-ups'],
                datasets: [{
                    data: [this.data.opd.gynaecology.ancCheckups, this.data.opd.gynaecology.pncCheckups],
                    backgroundColor: ['rgb(192, 21, 47)', 'rgb(33, 128, 141)']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

    createOpdTrendsChart() {
        const ctx = document.getElementById('opdTrendsChart');
        if (!ctx) return;

        if (this.charts.opdTrends) {
            this.charts.opdTrends.destroy();
        }

        this.charts.opdTrends = new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
                datasets: [{
                    label: 'OPD Trends',
                    data: this.data.opd.trends,
                    borderColor: 'rgb(192, 21, 47)',
                    backgroundColor: 'rgba(192, 21, 47, 0.1)',
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

    createIpdClassificationChart() {
        const ctx = document.getElementById('ipdClassificationChart');
        if (!ctx) return;

        if (this.charts.ipdClassification) {
            this.charts.ipdClassification.destroy();
        }

        this.charts.ipdClassification = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: Object.keys(this.data.ipd.patientClassification),
                datasets: [{
                    data: Object.values(this.data.ipd.patientClassification),
                    backgroundColor: ['rgb(192, 21, 47)', 'rgb(33, 128, 141)']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }

    createAdmissionsByWardChart() {
        const ctx = document.getElementById('admissionsByWardChart');
        if (!ctx) return;

        if (this.charts.admissionsByWard) {
            this.charts.admissionsByWard.destroy();
        }

        this.charts.admissionsByWard = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: Object.keys(this.data.ipd.admissionsByWard),
                datasets: [{
                    label: 'Admissions',
                    data: Object.values(this.data.ipd.admissionsByWard),
                    backgroundColor: 'rgb(192, 21, 47)'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

    createOperationsChart() {
        const ctx = document.getElementById('operationsChart');
        if (!ctx) return;

        if (this.charts.operations) {
            this.charts.operations.destroy();
        }

        this.charts.operations = new Chart(ctx, {
            type: 'horizontalBar',
            data: {
                labels: Object.keys(this.data.ipd.operations),
                datasets: [{
                    data: Object.values(this.data.ipd.operations),
                    backgroundColor: ['#C0152F', '#218D8D', '#F59E0B', '#10B981']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                indexAxis: 'y',
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    x: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

    createIcuOccupancyGauge() {
        const ctx = document.getElementById('icuOccupancyGauge');
        if (!ctx) return;

        if (this.charts.icuOccupancy) {
            this.charts.icuOccupancy.destroy();
        }

        const occupancyPercentage = (this.data.icu.bedOccupancy.occupied / this.data.icu.bedOccupancy.total) * 100;

        this.charts.icuOccupancy = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Occupied', 'Available'],
                datasets: [{
                    data: [occupancyPercentage, 100 - occupancyPercentage],
                    backgroundColor: ['rgb(192, 21, 47)', 'rgb(245, 245, 245)'],
                    borderWidth: 0,
                    cutout: '70%'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                }
            }
        });
    }

    createIcuClassificationChart() {
        const ctx = document.getElementById('icuClassificationChart');
        if (!ctx) return;

        if (this.charts.icuClassification) {
            this.charts.icuClassification.destroy();
        }

        this.charts.icuClassification = new Chart(ctx, {
            type: 'pie',
            data: {
                labels: Object.keys(this.data.icu.patientClassification),
                datasets: [{
                    data: Object.values(this.data.icu.patientClassification),
                    backgroundColor: ['rgb(192, 21, 47)', 'rgb(33, 128, 141)']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }

    createIcuOutcomesChart() {
        const ctx = document.getElementById('icuOutcomesChart');
        if (!ctx) return;

        if (this.charts.icuOutcomes) {
            this.charts.icuOutcomes.destroy();
        }

        this.charts.icuOutcomes = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: Object.keys(this.data.icu.outcomes),
                datasets: [{
                    data: Object.values(this.data.icu.outcomes),
                    backgroundColor: ['#10B981', '#F59E0B', '#EF4444']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

    createIcuTrendsChart() {
        const ctx = document.getElementById('icuTrendsChart');
        if (!ctx) return;

        if (this.charts.icuTrends) {
            this.charts.icuTrends.destroy();
        }

        this.charts.icuTrends = new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                datasets: [{
                    label: 'ICU Admissions',
                    data: this.data.icu.weeklyTrends,
                    borderColor: 'rgb(192, 21, 47)',
                    backgroundColor: 'rgba(192, 21, 47, 0.1)',
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

    createSamplesCollectedChart() {
        const ctx = document.getElementById('samplesCollectedChart');
        if (!ctx) return;

        if (this.charts.samplesCollected) {
            this.charts.samplesCollected.destroy();
        }

        this.charts.samplesCollected = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: Object.keys(this.data.laboratory.samplesCollected),
                datasets: [{
                    label: 'Samples Collected',
                    data: Object.values(this.data.laboratory.samplesCollected),
                    backgroundColor: 'rgb(192, 21, 47)'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

    createSamplesDispatchedChart() {
        const ctx = document.getElementById('samplesDispatchedChart');
        if (!ctx) return;

        if (this.charts.samplesDispatched) {
            this.charts.samplesDispatched.destroy();
        }

        this.charts.samplesDispatched = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: Object.keys(this.data.laboratory.samplesDispatched),
                datasets: [{
                    label: 'Samples Dispatched',
                    data: Object.values(this.data.laboratory.samplesDispatched),
                    backgroundColor: 'rgb(33, 128, 141)'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

    createPositiveCasesChart() {
        const ctx = document.getElementById('positiveCasesChart');
        if (!ctx) return;

        if (this.charts.positiveCases) {
            this.charts.positiveCases.destroy();
        }

        this.charts.positiveCases = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: Object.keys(this.data.laboratory.positiveCases),
                datasets: [{
                    data: Object.values(this.data.laboratory.positiveCases),
                    backgroundColor: ['#EF4444', '#F59E0B', '#10B981', '#3B82F6', '#8B5CF6']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }

    createLabWorkloadChart() {
        const ctx = document.getElementById('labWorkloadChart');
        if (!ctx) return;

        if (this.charts.labWorkload) {
            this.charts.labWorkload.destroy();
        }

        this.charts.labWorkload = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: Object.keys(this.data.laboratory.samplesCollected),
                datasets: [
                    {
                        label: 'Collected',
                        data: Object.values(this.data.laboratory.samplesCollected),
                        backgroundColor: 'rgb(192, 21, 47)'
                    },
                    {
                        label: 'Dispatched',
                        data: Object.values(this.data.laboratory.samplesDispatched),
                        backgroundColor: 'rgb(33, 128, 141)'
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

    createReferralsByFacilityChart() {
        const ctx = document.getElementById('referralsByFacilityChart');
        if (!ctx) return;

        if (this.charts.referralsByFacility) {
            this.charts.referralsByFacility.destroy();
        }

        this.charts.referralsByFacility = new Chart(ctx, {
            type: 'pie',
            data: {
                labels: Object.keys(this.data.referrals.byFacilityType),
                datasets: [{
                    data: Object.values(this.data.referrals.byFacilityType),
                    backgroundColor: ['#C0152F', '#218D8D', '#F59E0B', '#10B981']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }

    createReferralTrendsChart() {
        const ctx = document.getElementById('referralTrendsChart');
        if (!ctx) return;

        if (this.charts.referralTrends) {
            this.charts.referralTrends.destroy();
        }

        this.charts.referralTrends = new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                datasets: [{
                    label: 'Monthly Referrals',
                    data: this.data.referrals.monthlyTrends,
                    borderColor: 'rgb(192, 21, 47)',
                    backgroundColor: 'rgba(192, 21, 47, 0.1)',
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

    setupOccupancyHeatmap() {
        const heatmapContainer = document.getElementById('occupancyHeatmap');
        if (!heatmapContainer) return;

        const wards = Object.keys(this.data.ipd.bedOccupancy);
        let heatmapHTML = '';

        wards.forEach(ward => {
            const occupancy = this.data.ipd.bedOccupancy[ward];
            const percentage = (occupancy.occupied / occupancy.total) * 100;
            let cellClass = 'low';
            
            if (percentage > 80) cellClass = 'high';
            else if (percentage > 60) cellClass = 'medium';

            heatmapHTML += `
                <div class="heatmap-row">
                    <div class="heatmap-cell ${cellClass}">
                        ${ward}: ${occupancy.occupied}/${occupancy.total} (${percentage.toFixed(0)}%)
                    </div>
                </div>
            `;
        });

        heatmapContainer.innerHTML = heatmapHTML;
    }

    updateTime() {
        const now = new Date();
        const timeString = now.toLocaleString();
        
        document.getElementById('currentTime').textContent = now.toLocaleTimeString();
        document.getElementById('lastUpdated').textContent = timeString;
    }

    setDefaultDates() {
        const today = new Date();
        const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
        
        document.getElementById('dateFrom').value = weekAgo.toISOString().split('T')[0];
        document.getElementById('dateTo').value = today.toISOString().split('T')[0];
    }

    applyFilters() {
        const filters = {
            timePeriod: document.getElementById('timePeriod').value,
            specialization: document.getElementById('specialization').value,
            dateFrom: document.getElementById('dateFrom').value,
            dateTo: document.getElementById('dateTo').value,
            city: document.getElementById('city').value,
            hospitalType: document.getElementById('hospitalType').value
        };

        console.log('Applying filters:', filters);
        
        // Show loading and refresh charts
        this.showLoading();
        
        setTimeout(() => {
            this.refreshCurrentTabCharts();
            this.hideLoading();
        }, 1000);
    }

    refreshCurrentTabCharts() {
        this.initializeTabCharts(this.currentTab);
    }

    exportData(format) {
        console.log(`Exporting data in ${format} format for ${this.currentTab} tab`);
        
        // Simulate export process
        const exportBtn = event.target;
        const originalText = exportBtn.innerHTML;
        
        exportBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Exporting...';
        exportBtn.disabled = true;
        
        setTimeout(() => {
            exportBtn.innerHTML = '<i class="fas fa-check"></i> Downloaded';
            setTimeout(() => {
                exportBtn.innerHTML = originalText;
                exportBtn.disabled = false;
            }, 2000);
        }, 1500);
        
        // Here you would implement actual export functionality
        alert(`Exporting ${this.currentTab} data in ${format.toUpperCase()} format`);
    }

    markAllAlertsRead() {
        const alerts = document.querySelectorAll('.alert-item');
        alerts.forEach(alert => {
            alert.style.opacity = '0.6';
        });
        
        const button = document.getElementById('markAllRead');
        button.innerHTML = '<i class="fas fa-check"></i> Marked as Read';
        setTimeout(() => {
            button.innerHTML = '<i class="fas fa-check-double"></i> Mark All Read';
        }, 2000);
    }

    refreshAlerts() {
        const button = document.getElementById('refreshAlerts');
        const originalHTML = button.innerHTML;
        
        button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Refreshing...';
        
        setTimeout(() => {
            // Reset alert opacity
            document.querySelectorAll('.alert-item').forEach(alert => {
                alert.style.opacity = '1';
            });
            
            button.innerHTML = originalHTML;
        }, 1500);
    }

    handleAlertAction(action) {
        console.log(`Handling alert action: ${action}`);
        alert(`${action} functionality would be implemented here`);
    }

    showLoading() {
        document.getElementById('loadingOverlay').classList.remove('hidden');
    }

    hideLoading() {
        document.getElementById('loadingOverlay').classList.add('hidden');
    }

    hideLoadingOverlay() {
        setTimeout(() => {
            this.hideLoading();
        }, 1500);
    }
}

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new HospitalDashboard();
});

// Handle window resize to maintain chart responsiveness
window.addEventListener('resize', () => {
    Object.values(window.dashboard?.charts || {}).forEach(chart => {
        if (chart && chart.resize) {
            chart.resize();
        }
    });
});

// Export dashboard instance globally for debugging
window.dashboard = null;
document.addEventListener('DOMContentLoaded', () => {
    window.dashboard = new HospitalDashboard();
});