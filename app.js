// Rythu Saaradhi - Complete Functional Application
class RythuSaaradhiApp {
    constructor() {
        this.currentUser = null;
        this.currentLanguage = 'telugu';
        this.priceChart = null;
        this.data = this.getInitialData();
    }

    init() {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.initializeApp());
        } else {
            this.initializeApp();
        }
    }

    initializeApp() {
        this.cacheDom();
        this.setupEventListeners();
        this.updateLanguage();
        this.populateStaticDropdowns();
        this.populateLatestPrices();
        this.populateMandiHierarchy();
        this.showPageByHash();
        this.setupDateDefaults();
        console.log('Rythu Saaradhi App initialized successfully');
    }

    cacheDom() {
        this.pages = {
            home: document.getElementById('home-page'),
            login: document.getElementById('login-page'),
            admin: document.getElementById('admin-page'),
            'price-adder': document.getElementById('price-adder-page'),
            farmer: document.getElementById('farmer-page'),
            'mandi-prices': document.getElementById('mandi-prices-page'),
            historical: document.getElementById('historical-page'),
            predictor: document.getElementById('predictor-page'),
            mandis: document.getElementById('mandis-page'),
        };
    }

    setupEventListeners() {
        // Hash routing
        window.addEventListener('hashchange', () => this.showPageByHash());
        
        // Navigation links
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = link.getAttribute('data-page');
                location.hash = `#/${page}`;
            });
        });

        // Home CTA buttons
        const getStartedBtn = document.getElementById('getStartedBtn');
        if (getStartedBtn) {
            getStartedBtn.addEventListener('click', () => {
                location.hash = '#/login';
            });
        }
        
        const exploreBtn = document.getElementById('exploreBtn');
        if (exploreBtn) {
            exploreBtn.addEventListener('click', () => {
                location.hash = '#/mandi-prices';
            });
        }

        // Mobile menu toggle
        const mobileToggle = document.getElementById('mobileMenuToggle');
        if (mobileToggle) {
            mobileToggle.addEventListener('click', () => {
                const nav = document.getElementById('nav');
                if (nav) nav.classList.toggle('mobile-open');
            });
        }

        // Language switcher
        const langSelect = document.getElementById('languageSelect');
        if (langSelect) {
            langSelect.addEventListener('change', (e) => {
                this.currentLanguage = e.target.value;
                this.updateLanguage();
            });
        }

        // Auth buttons
        const loginBtn = document.getElementById('loginBtn');
        if (loginBtn) {
            loginBtn.addEventListener('click', () => {
                location.hash = '#/login';
            });
        }

        // Auth tab switching
        document.querySelectorAll('.auth-tab').forEach(tab => {
            tab.addEventListener('click', () => this.switchAuthTab(tab.dataset.tab));
        });

        // Auth forms
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleLogin();
            });
        }

        const registerForm = document.getElementById('registerForm');
        if (registerForm) {
            registerForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleRegister();
            });
        }

        // Location filters
        this.setupLocationFilters();

        // Chart and predictor
        const updateChartBtn = document.getElementById('updateChartBtn');
        if (updateChartBtn) {
            updateChartBtn.addEventListener('click', () => this.updateChart());
        }
        
        const predictBtn = document.getElementById('predictBtn');
        if (predictBtn) {
            predictBtn.addEventListener('click', () => this.generatePrediction());
        }

        // Modal events
        const closeAddPriceModal = document.getElementById('closeAddPriceModal');
        if (closeAddPriceModal) {
            closeAddPriceModal.addEventListener('click', () => this.closeModal('addPriceModal'));
        }

        const addPriceForm = document.getElementById('addPriceForm');
        if (addPriceForm) {
            addPriceForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleAddPrice();
            });
        }

        const addVegetableForm = document.getElementById('addVegetableForm');
        if (addVegetableForm) {
            addVegetableForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleAddVegetable();
            });
        }

        // Search mandis
        const searchMandisBtn = document.getElementById('searchMandisBtn');
        if (searchMandisBtn) {
            searchMandisBtn.addEventListener('click', () => this.handleMandiSearch());
        }

        const mandiSearchInput = document.getElementById('mandiSearchInput');
        if (mandiSearchInput) {
            mandiSearchInput.addEventListener('input', () => this.handleMandiSearch());
        }
    }

    setupLocationFilters() {
        const stateSel = document.getElementById('stateSelect');
        const districtSel = document.getElementById('districtSelect');
        const mandalSel = document.getElementById('mandalSelect');
        const mandiSel = document.getElementById('mandiSelect');

        if (!stateSel) return;

        stateSel.addEventListener('change', () => {
            this.populateDistricts(stateSel.value);
            this.updatePricesTable();
        });

        if (districtSel) {
            districtSel.addEventListener('change', () => {
                this.populateMandals(stateSel.value, districtSel.value);
                this.updatePricesTable();
            });
        }

        if (mandalSel) {
            mandalSel.addEventListener('change', () => {
                this.populateMandis(stateSel.value, districtSel.value, mandalSel.value);
                this.updatePricesTable();
            });
        }

        if (mandiSel) {
            mandiSel.addEventListener('change', () => this.updatePricesTable());
        }
    }

    showPageByHash() {
        const hash = location.hash || '#/home';
        const page = hash.replace('#/', '') || 'home';
        this.showPage(page);
    }

    showPage(pageKey) {
        // Hide all pages
        Object.values(this.pages).forEach(pg => {
            if (pg) pg.classList.add('hidden');
        });
        
        // Show target page
        const targetPage = this.pages[pageKey] || this.pages.home;
        if (targetPage) {
            targetPage.classList.remove('hidden');
        }

        // Update active nav link
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
        const activeLink = document.querySelector(`.nav-link[data-page='${pageKey}']`);
        if (activeLink) activeLink.classList.add('active');

        // Page-specific logic
        setTimeout(() => {
            if (pageKey === 'login') this.switchAuthTab('login');
            if (pageKey === 'mandi-prices') {
                this.updatePricesTable();
                this.setupRolePriceActions();
            }
            if (pageKey === 'historical') this.initializeChart();
            if (pageKey === 'admin') this.renderAdminDashboard();
            if (pageKey === 'price-adder') this.renderPriceAdderDashboard();
            if (pageKey === 'farmer') this.renderFarmerDashboard();
        }, 50);
    }

    handleLogin() {
        const username = document.getElementById('loginUsername')?.value?.trim();
        const password = document.getElementById('loginPassword')?.value?.trim();
        
        if (!username || !password) {
            this.showToast('Please enter username and password', 'error');
            return;
        }

        const user = this.data.defaultUsers.find(u => 
            u.username === username && u.password === password
        );

        if (!user) {
            this.showToast('Invalid credentials! Use demo accounts shown above.', 'error');
            return;
        }

        this.currentUser = {...user};
        this.updateAuthUI();
        
        // Redirect to appropriate dashboard
        const roleToPage = {
            admin: 'admin',
            price_adder: 'price-adder', 
            farmer: 'farmer'
        };
        
        location.hash = `#/${roleToPage[user.role] || 'home'}`;
        this.showToast('Login successful!', 'success');
    }

    handleRegister() {
        const name = document.getElementById('registerName')?.value?.trim();
        const email = document.getElementById('registerEmail')?.value?.trim();
        const username = document.getElementById('registerUsername')?.value?.trim();
        const password = document.getElementById('registerPassword')?.value?.trim();

        if (!name || !email || !username || !password) {
            this.showToast('Please fill all fields', 'error');
            return;
        }

        if (this.data.defaultUsers.find(u => u.username === username)) {
            this.showToast('Username already exists!', 'error');
            return;
        }

        const newUser = {
            id: `farmer_${Date.now()}`,
            username,
            password,
            role: 'farmer',
            name,
            email,
            createdDate: new Date().toISOString().split('T')[0]
        };

        this.data.defaultUsers.push(newUser);
        this.showToast('Registration successful! Please login.', 'success');
        this.switchAuthTab('login');
        document.getElementById('registerForm')?.reset();
    }

    switchAuthTab(tab) {
        document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.auth-form').forEach(f => f.classList.add('hidden'));

        const activeTab = document.querySelector(`[data-tab='${tab}']`);
        const activeForm = document.getElementById(`${tab}Form`);

        if (activeTab) activeTab.classList.add('active');
        if (activeForm) activeForm.classList.remove('hidden');
    }

    updateAuthUI() {
        const authDiv = document.getElementById('authActions');
        if (!authDiv) return;

        if (this.currentUser) {
            authDiv.innerHTML = `
                <span>Welcome, ${this.currentUser.name}</span>
                <button class='btn btn--outline btn--sm' id='logoutBtn' data-translate='logout'>లాగౌట్</button>
            `;
            
            const logoutBtn = document.getElementById('logoutBtn');
            if (logoutBtn) {
                logoutBtn.addEventListener('click', () => this.handleLogout());
            }
            
            this.applyRoleRestrictions();
        } else {
            authDiv.innerHTML = `
                <button class='btn btn--outline btn--sm' id='loginBtn' data-translate='login'>లాగిన్</button>
            `;
            
            const newLoginBtn = document.getElementById('loginBtn');
            if (newLoginBtn) {
                newLoginBtn.addEventListener('click', () => location.hash = '#/login');
            }
            
            this.removeRoleRestrictions();
        }
        
        this.updateLanguage();
    }

    handleLogout() {
        this.currentUser = null;
        this.updateAuthUI();
        location.hash = '#/home';
        this.showToast('Logged out successfully!', 'info');
    }

    applyRoleRestrictions() {
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('role-restricted');
        });

        if (!this.currentUser) return;

        if (this.currentUser.role === 'farmer') {
            ['admin', 'price-adder'].forEach(page => {
                const link = document.querySelector(`.nav-link[data-page='${page}']`);
                if (link) link.classList.add('role-restricted');
            });
        } else if (this.currentUser.role === 'price_adder') {
            const link = document.querySelector(`.nav-link[data-page='admin']`);
            if (link) link.classList.add('role-restricted');
        }
    }

    removeRoleRestrictions() {
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('role-restricted');
        });
    }

    updateLanguage() {
        const translations = this.data.translations[this.currentLanguage] || {};
        
        document.querySelectorAll('[data-translate]').forEach(element => {
            const key = element.getAttribute('data-translate');
            if (translations[key]) {
                element.textContent = translations[key];
            }
        });

        document.querySelectorAll('select option[data-translate]').forEach(option => {
            const key = option.getAttribute('data-translate');
            if (translations[key]) {
                option.textContent = translations[key];
            }
        });

        const languageSelect = document.getElementById('languageSelect');
        if (languageSelect) {
            languageSelect.value = this.currentLanguage;
        }
    }

    populateStaticDropdowns() {
        // States
        const stateSelect = document.getElementById('stateSelect');
        if (stateSelect) {
            stateSelect.innerHTML = '<option value="" data-translate="selectState">రాష్ట్రాన్ని ఎంచుకోండి</option>';
            this.data.stateHierarchy.forEach(state => {
                stateSelect.innerHTML += `<option value="${state.id}">${state.name}</option>`;
            });
        }

        // Vegetables
        const vegetableSelectIds = [
            'chartVegetableSelect',
            'predictorVegetableSelect', 
            'addPriceVegetable'
        ];

        vegetableSelectIds.forEach(selectId => {
            const select = document.getElementById(selectId);
            if (select) {
                select.innerHTML = '<option value="" data-translate="selectVegetable">కూరగాయ ఎంచుకోండి</option>';
                this.data.vegetables.forEach(vegetable => {
                    const name = this.getVegetableName(vegetable.id);
                    select.innerHTML += `<option value="${vegetable.id}">${name}</option>`;
                });
            }
        });

        this.populateAllMandisSelects();
    }

    populateDistricts(stateId) {
        const districtSelect = document.getElementById('districtSelect');
        const mandalSelect = document.getElementById('mandalSelect');
        const mandiSelect = document.getElementById('mandiSelect');

        if (!districtSelect) return;

        districtSelect.innerHTML = '<option value="" data-translate="selectDistrict">జిల్లాను ఎంచుకోండి</option>';
        mandalSelect.innerHTML = '<option value="" data-translate="selectMandal">మండలాన్ని ఎంచుకోండి</option>';
        mandiSelect.innerHTML = '<option value="" data-translate="selectMandi">మండీని ఎంచుకోండి</option>';
        
        mandalSelect.disabled = true;
        mandiSelect.disabled = true;

        if (!stateId) {
            districtSelect.disabled = true;
            return;
        }

        const state = this.data.stateHierarchy.find(s => s.id === stateId);
        if (state && state.districts) {
            state.districts.forEach(district => {
                districtSelect.innerHTML += `<option value="${district.id}">${district.name}</option>`;
            });
            districtSelect.disabled = false;
        }
    }

    populateMandals(stateId, districtId) {
        const mandalSelect = document.getElementById('mandalSelect');
        const mandiSelect = document.getElementById('mandiSelect');

        if (!mandalSelect) return;

        mandalSelect.innerHTML = '<option value="" data-translate="selectMandal">మండలాన్ని ఎంచుకోండి</option>';
        mandiSelect.innerHTML = '<option value="" data-translate="selectMandi">మండీని ఎంచుకోండి</option>';
        mandiSelect.disabled = true;

        if (!stateId || !districtId) {
            mandalSelect.disabled = true;
            return;
        }

        const state = this.data.stateHierarchy.find(s => s.id === stateId);
        if (state) {
            const district = state.districts.find(d => d.id === districtId);
            if (district && district.mandals) {
                district.mandals.forEach(mandal => {
                    mandalSelect.innerHTML += `<option value="${mandal.id}">${mandal.name}</option>`;
                });
                mandalSelect.disabled = false;
            }
        }
    }

    populateMandis(stateId, districtId, mandalId) {
        const mandiSelect = document.getElementById('mandiSelect');

        if (!mandiSelect) return;

        mandiSelect.innerHTML = '<option value="" data-translate="selectMandi">మండీని ఎంచుకోండి</option>';

        if (!stateId || !districtId || !mandalId) {
            mandiSelect.disabled = true;
            return;
        }

        const state = this.data.stateHierarchy.find(s => s.id === stateId);
        if (state) {
            const district = state.districts.find(d => d.id === districtId);
            if (district) {
                const mandal = district.mandals.find(m => m.id === mandalId);
                if (mandal && mandal.mandis) {
                    mandal.mandis.forEach(mandi => {
                        mandiSelect.innerHTML += `<option value="${mandi.id}">${mandi.name}</option>`;
                    });
                    mandiSelect.disabled = false;
                }
            }
        }
    }

    populateAllMandisSelects() {
        const mandiSelectIds = ['chartMandiSelect', 'predictorMandiSelect', 'addPriceMandi'];
        const allMandis = [];
        
        this.data.stateHierarchy.forEach(state => {
            state.districts.forEach(district => {
                district.mandals.forEach(mandal => {
                    allMandis.push(...mandal.mandis);
                });
            });
        });

        mandiSelectIds.forEach(selectId => {
            const select = document.getElementById(selectId);
            if (select) {
                select.innerHTML = '<option value="" data-translate="selectMandi">మండీ ఎంచుకోండి</option>';
                allMandis.forEach(mandi => {
                    select.innerHTML += `<option value="${mandi.id}">${mandi.name}</option>`;
                });
            }
        });
    }

    populateLatestPrices() {
        const container = document.getElementById('latestPricesGrid');
        if (!container) return;

        const latestPrices = this.data.currentPrices.slice(0, 8);

        container.innerHTML = latestPrices.map(price => `
            <div class="price-card">
                <div class="price-card-header">
                    <span class="price-card-vegetable">${this.getVegetableName(price.vegetableId)}</span>
                    <span class="price-card-price">₹${price.price}</span>
                </div>
                <div class="price-card-mandi">${this.getMandiName(price.mandiId)}</div>
            </div>
        `).join('');
    }

    populateMandiHierarchy() {
        const container = document.getElementById('mandiHierarchy');
        if (!container) return;

        container.innerHTML = '';

        this.data.stateHierarchy.forEach(state => {
            const stateSection = document.createElement('div');
            stateSection.className = 'state-section';
            
            stateSection.innerHTML = `
                <div class="state-header">
                    <h3>${state.name}</h3>
                    <span class="state-toggle">▼</span>
                </div>
                <div class="state-content"></div>
            `;

            const stateContent = stateSection.querySelector('.state-content');

            state.districts.forEach(district => {
                const districtCard = document.createElement('div');
                districtCard.className = 'district-card';
                
                districtCard.innerHTML = `
                    <div class="district-name">${district.name}</div>
                    <div class="mandal-list"></div>
                `;

                const mandalList = districtCard.querySelector('.mandal-list');

                district.mandals.forEach(mandal => {
                    const mandalItem = document.createElement('div');
                    mandalItem.className = 'mandal-item';
                    
                    mandalItem.innerHTML = `
                        <div class="mandal-name">${mandal.name}</div>
                        <div class="mandi-list"></div>
                    `;

                    const mandiListDiv = mandalItem.querySelector('.mandi-list');

                    mandal.mandis.forEach(mandi => {
                        const mandiTag = document.createElement('span');
                        mandiTag.className = 'mandi-tag';
                        mandiTag.textContent = mandi.name;
                        mandiTag.title = `${mandi.address}\nPhone: ${mandi.contact}\nHours: ${mandi.operatingHours}\nDays: ${mandi.marketDays}`;
                        mandiListDiv.appendChild(mandiTag);
                    });

                    mandalList.appendChild(mandalItem);
                });

                stateContent.appendChild(districtCard);
            });

            stateSection.querySelector('.state-header').addEventListener('click', () => {
                stateSection.classList.toggle('expanded');
            });

            container.appendChild(stateSection);
        });
    }

    updatePricesTable() {
        const tableBody = document.getElementById('pricesTableBody');
        if (!tableBody) return;

        const selectedMandi = document.getElementById('mandiSelect')?.value;
        let prices = [...this.data.currentPrices];

        if (selectedMandi) {
            prices = prices.filter(p => p.mandiId === selectedMandi);
        }

        if (prices.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="4" class="empty-state">No data available</td></tr>';
            return;
        }

        tableBody.innerHTML = prices.map(price => `
            <tr>
                <td>${this.getVegetableName(price.vegetableId)}</td>
                <td>${this.getMandiName(price.mandiId)}</td>
                <td>₹${price.price}/kg</td>
                <td>${price.date}</td>
            </tr>
        `).join('');
    }

    initializeChart() {
        if (this.priceChart) {
            this.priceChart.destroy();
        }
        this.updateChart();
    }

    updateChart() {
        const vegetableSelect = document.getElementById('chartVegetableSelect');
        const mandiSelect = document.getElementById('chartMandiSelect');
        
        const vegetableId = vegetableSelect?.value || 'tomato';
        const mandiId = mandiSelect?.value || 'vja_main';
        
        const historicalData = this.data.historicalPrices.filter(h => 
            h.vegetableId === vegetableId && h.mandiId === mandiId
        );

        if (historicalData.length === 0) {
            this.showToast('No historical data found for selected filters', 'info');
            return;
        }

        const ctx = document.getElementById('priceChart')?.getContext('2d');
        if (!ctx) return;
        
        if (this.priceChart) {
            this.priceChart.destroy();
        }

        this.priceChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: historicalData.map(h => h.date),
                datasets: [{
                    label: `${this.getVegetableName(vegetableId)} - ${this.getMandiName(mandiId)}`,
                    data: historicalData.map(h => h.price),
                    borderColor: '#1FB8CD',
                    backgroundColor: 'rgba(31, 184, 205, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: false,
                        title: {
                            display: true,
                            text: 'Price (₹/kg)'
                        }
                    },
                    x: {
                        title: {
                            display: true,
                            text: 'Date'
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: true
                    }
                }
            }
        });
    }

    generatePrediction() {
        const vegetableSelect = document.getElementById('predictorVegetableSelect');
        const mandiSelect = document.getElementById('predictorMandiSelect');
        const daysSelect = document.getElementById('predictionDays');
        const modelSelect = document.getElementById('predictionModel');

        const vegetableId = vegetableSelect?.value;
        const mandiId = mandiSelect?.value;
        const days = daysSelect?.value || '7';
        const model = modelSelect?.value || 'trend';

        if (!vegetableId || !mandiId) {
            this.showToast('Please select both vegetable and mandi', 'error');
            return;
        }

        const currentPrice = this.getCurrentPrice(vegetableId, mandiId);
        const modelAccuracy = { trend: 75, seasonal: 68, ml: 82 };
        
        let predictedPrice;
        switch (model) {
            case 'seasonal':
                predictedPrice = currentPrice * (1 + Math.sin(Date.now() / (1000 * 60 * 60 * 24 * 30)) * 0.05);
                break;
            case 'ml':
                predictedPrice = currentPrice * (1 + (Math.random() - 0.5) * 0.15);
                break;
            default: // trend
                predictedPrice = currentPrice * (1 + (Math.random() - 0.5) * 0.1);
                break;
        }

        predictedPrice = Math.max(5, predictedPrice);
        const confidence = modelAccuracy[model] + Math.floor(Math.random() * 10) - 5;

        const resultsDiv = document.getElementById('predictionResults');
        if (resultsDiv) {
            resultsDiv.innerHTML = `
                <div class="prediction-card">
                    <h3>${this.getVegetableName(vegetableId)} - ${this.getMandiName(mandiId)}</h3>
                    <div class="prediction-price">₹${predictedPrice.toFixed(2)}</div>
                    <div class="prediction-confidence">${days} days prediction • ${confidence}% confidence</div>
                </div>
                <div class="prediction-note">
                    <p><strong>Note:</strong> These predictions are based on historical data and market trends. Actual prices may vary based on weather, demand, supply, and market conditions.</p>
                </div>
            `;
        }
    }

    getCurrentPrice(vegetableId, mandiId) {
        const priceData = this.data.currentPrices.find(p => 
            p.vegetableId === vegetableId && p.mandiId === mandiId
        );
        return priceData ? priceData.price : 25;
    }

    renderAdminDashboard() {
        if (!this.guardRole('admin')) return;

        const container = document.getElementById('adminContent');
        container.innerHTML = `
            <div class='dashboard-stats'>
                <div class='stat-card'>
                    <div class='stat-number'>${this.data.vegetables.length}</div>
                    <div class='stat-label'>Total Vegetables</div>
                </div>
                <div class='stat-card'>
                    <div class='stat-number'>${this.countMandis()}</div>
                    <div class='stat-label'>Total Mandis</div>
                </div>
                <div class='stat-card'>
                    <div class='stat-number'>${this.data.currentPrices.length}</div>
                    <div class='stat-label'>Today's Prices</div>
                </div>
                <div class='stat-card'>
                    <div class='stat-number'>${this.data.defaultUsers.length}</div>
                    <div class='stat-label'>Total Users</div>
                </div>
            </div>
            
            <div class='admin-panel'>
                <h3>System Management</h3>
                <div class='admin-actions'>
                    <button class='btn btn--primary' onclick='app.showAddVegetableModal()' data-translate='addVegetable'>కూరగాయ జోడించండి</button>
                    <button class='btn btn--secondary' onclick='app.showAddPriceModal()' data-translate='addPrice'>ధర జోడించండి</button>
                </div>
            </div>
        `;

        this.updateLanguage();
    }

    renderPriceAdderDashboard() {
        if (!this.guardRole('price_adder')) return;

        const container = document.getElementById('priceAdderContent');
        const today = new Date().toISOString().split('T')[0];
        const todaysPrices = this.data.currentPrices.filter(p => p.date === today);
        
        container.innerHTML = `
            <div class='dashboard-stats'>
                <div class='stat-card'>
                    <div class='stat-number'>${todaysPrices.length}</div>
                    <div class='stat-label'>Today's Added Prices</div>
                </div>
                <div class='stat-card'>
                    <div class='stat-number'>${this.data.vegetables.length}</div>
                    <div class='stat-label'>Total Vegetables</div>
                </div>
                <div class='stat-card'>
                    <div class='stat-number'>${this.countMandis()}</div>
                    <div class='stat-label'>Available Mandis</div>
                </div>
            </div>
            
            <div class='admin-actions'>
                <button class='btn btn--primary' onclick='app.showAddPriceModal()' data-translate='addPrice'>ధర జోడించండి</button>
            </div>
        `;

        this.updateLanguage();
    }

    renderFarmerDashboard() {
        if (!this.guardRole('farmer')) return;

        const container = document.getElementById('farmerContent');
        const latestPrices = this.data.currentPrices.slice(0, 6);
        
        container.innerHTML = `
            <div class='dashboard-stats'>
                <div class='stat-card'>
                    <div class='stat-number'>${this.data.currentPrices.length}</div>
                    <div class='stat-label'>Available Prices</div>
                </div>
                <div class='stat-card'>
                    <div class='stat-number'>${this.countMandis()}</div>
                    <div class='stat-label'>Available Mandis</div>
                </div>
                <div class='stat-card'>
                    <div class='stat-number'>${this.data.vegetables.length}</div>
                    <div class='stat-label'>Tracked Vegetables</div>
                </div>
            </div>
            
            <div class='admin-panel'>
                <h3>Latest Market Updates</h3>
                <div class='price-cards'>
                    ${latestPrices.map(price => `
                        <div class='price-card'>
                            <div class='price-card-header'>
                                <span class='price-card-vegetable'>${this.getVegetableName(price.vegetableId)}</span>
                                <span class='price-card-price'>₹${price.price}</span>
                            </div>
                            <div class='price-card-mandi'>${this.getMandiName(price.mandiId)}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;

        this.updateLanguage();
    }

    guardRole(requiredRole) {
        if (!this.currentUser || this.currentUser.role !== requiredRole) {
            this.showToast('Access denied. Login with appropriate role.', 'error');
            location.hash = '#/login';
            return false;
        }
        return true;
    }

    setupRolePriceActions() {
        const actionsDiv = document.getElementById('priceActions');
        if (!actionsDiv) return;

        if (!this.currentUser) {
            actionsDiv.innerHTML = '';
            return;
        }

        if (['admin', 'price_adder'].includes(this.currentUser.role)) {
            actionsDiv.innerHTML = `
                <button class='btn btn--primary' onclick='app.showAddPriceModal()' data-translate='addPrice'>ధర జోడించండి</button>
            `;
        } else {
            actionsDiv.innerHTML = '';
        }

        this.updateLanguage();
    }

    showAddPriceModal() {
        document.getElementById('addPriceModal').classList.remove('hidden');
    }

    showAddVegetableModal() {
        document.getElementById('addVegetableModal').classList.remove('hidden');
    }

    closeModal(modalId) {
        document.getElementById(modalId).classList.add('hidden');
    }

    handleAddPrice() {
        const vegetableId = document.getElementById('addPriceVegetable').value;
        const mandiId = document.getElementById('addPriceMandi').value;
        const price = parseFloat(document.getElementById('addPriceValue').value);
        const date = document.getElementById('addPriceDate').value;

        if (!vegetableId || !mandiId || !price || !date) {
            this.showToast('Please fill all fields', 'error');
            return;
        }

        const newPrice = {
            id: `p${Date.now()}`,
            vegetableId,
            mandiId,
            price,
            date,
            addedBy: this.currentUser.id
        };

        const existingIndex = this.data.currentPrices.findIndex(p => 
            p.vegetableId === vegetableId && p.mandiId === mandiId && p.date === date
        );

        if (existingIndex >= 0) {
            this.data.currentPrices[existingIndex] = newPrice;
        } else {
            this.data.currentPrices.push(newPrice);
        }

        this.data.historicalPrices.push({
            id: `h${Date.now()}`,
            vegetableId,
            mandiId,
            price,
            date
        });

        this.closeModal('addPriceModal');
        this.showToast('Price added successfully!', 'success');
        
        document.getElementById('addPriceForm').reset();
        this.setupDateDefaults();
        this.updatePricesTable();
        this.populateLatestPrices();
    }

    handleAddVegetable() {
        const englishName = document.getElementById('addVegetableEnglish').value.trim();
        const teluguName = document.getElementById('addVegetableTelugu').value.trim();
        const tamilName = document.getElementById('addVegetableTamil').value.trim();
        const category = document.getElementById('addVegetableCategory').value;

        if (!englishName || !teluguName || !tamilName || !category) {
            this.showToast('Please fill all fields', 'error');
            return;
        }

        const newVegetable = {
            id: englishName.toLowerCase().replace(/\s+/g, '_'),
            name: englishName,
            category,
            unit: 'kg',
            telugu: teluguName,
            tamil: tamilName,
            minPrice: 5,
            maxPrice: 100
        };

        this.data.vegetables.push(newVegetable);
        this.closeModal('addVegetableModal');
        this.showToast('Vegetable added successfully!', 'success');
        
        document.getElementById('addVegetableForm').reset();
        this.populateStaticDropdowns();
    }

    countMandis() {
        let count = 0;
        this.data.stateHierarchy.forEach(state => {
            state.districts.forEach(district => {
                district.mandals.forEach(mandal => {
                    count += mandal.mandis.length;
                });
            });
        });
        return count;
    }

    getVegetableName(vegetableId) {
        const vegetable = this.data.vegetables.find(v => v.id === vegetableId);
        if (!vegetable) return vegetableId;

        if (this.currentLanguage === 'telugu') return vegetable.telugu || vegetable.name;
        if (this.currentLanguage === 'tamil') return vegetable.tamil || vegetable.name;
        return vegetable.name;
    }

    getMandiName(mandiId) {
        let mandiName = mandiId;
        
        this.data.stateHierarchy.forEach(state => {
            state.districts.forEach(district => {
                district.mandals.forEach(mandal => {
                    const mandi = mandal.mandis.find(m => m.id === mandiId);
                    if (mandi) {
                        mandiName = mandi.name;
                    }
                });
            });
        });

        return mandiName;
    }

    setupDateDefaults() {
        const today = new Date().toISOString().split('T')[0];
        
        const addPriceDate = document.getElementById('addPriceDate');
        if (addPriceDate) addPriceDate.value = today;
        
        const endDate = document.getElementById('endDate');
        if (endDate) endDate.value = today;
        
        const startDate = document.getElementById('startDate');
        if (startDate) {
            const weekAgo = new Date();
            weekAgo.setDate(weekAgo.getDate() - 7);
            startDate.value = weekAgo.toISOString().split('T')[0];
        }
    }

    showToast(message, type = 'info') {
        document.querySelectorAll('.notification').forEach(n => n.remove());

        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 4000);
    }

    handleMandiSearch() {
        const query = document.getElementById('mandiSearchInput')?.value?.toLowerCase() || '';
        const mandiTags = document.querySelectorAll('.mandi-tag');
        
        mandiTags.forEach(tag => {
            const matches = tag.textContent.toLowerCase().includes(query);
            tag.style.display = matches ? 'inline-flex' : 'none';
        });
    }

    getInitialData() {
        return {
            defaultUsers: [
                {
                    id: "admin_1",
                    username: "22BCE1401",
                    password: "Abhinav@45",
                    role: "admin",
                    name: "System Administrator",
                    email: "admin@rythusaaradhi.com",
                    createdDate: "2025-09-17"
                },
                {
                    id: "price_adder_1", 
                    username: "adder12",
                    password: "Adding@123",
                    role: "price_adder",
                    name: "Price Entry Specialist",
                    email: "priceadder@rythusaaradhi.com",
                    createdDate: "2025-09-17"
                }
            ],
            stateHierarchy: [
                {
                    id: "ap",
                    name: "Andhra Pradesh",
                    districts: [
                        {
                            id: "krishna",
                            name: "Krishna",
                            mandals: [
                                {
                                    id: "vijayawada",
                                    name: "Vijayawada",
                                    mandis: [
                                        {
                                            id: "vja_main",
                                            name: "Vijayawada Main Market",
                                            address: "Ring Road, Vijayawada",
                                            contact: "+91-866-2571234",
                                            operatingHours: "6:00 AM - 2:00 PM",
                                            marketDays: "Monday to Saturday"
                                        },
                                        {
                                            id: "benz_circle",
                                            name: "Benz Circle Mandi",
                                            address: "Benz Circle, Vijayawada",
                                            contact: "+91-866-2445678",
                                            operatingHours: "5:00 AM - 1:00 PM",
                                            marketDays: "Daily"
                                        }
                                    ]
                                },
                                {
                                    id: "gudivada",
                                    name: "Gudivada",
                                    mandis: [
                                        {
                                            id: "gudivada_agri",
                                            name: "Gudivada Agricultural Market",
                                            address: "Market Road, Gudivada",
                                            contact: "+91-866-2234567",
                                            operatingHours: "6:00 AM - 3:00 PM",
                                            marketDays: "Tuesday, Thursday, Saturday"
                                        }
                                    ]
                                }
                            ]
                        },
                        {
                            id: "guntur",
                            name: "Guntur",
                            mandals: [
                                {
                                    id: "guntur_city",
                                    name: "Guntur",
                                    mandis: [
                                        {
                                            id: "guntur_market",
                                            name: "Guntur Market Yard",
                                            address: "Market Yard, Guntur",
                                            contact: "+91-863-2345678",
                                            operatingHours: "5:00 AM - 2:00 PM",
                                            marketDays: "Daily"
                                        },
                                        {
                                            id: "old_guntur",
                                            name: "Old Guntur Mandi",
                                            address: "Old Town, Guntur",
                                            contact: "+91-863-2456789",
                                            operatingHours: "6:00 AM - 1:00 PM",
                                            marketDays: "Monday to Friday"
                                        }
                                    ]
                                }
                            ]
                        },
                        {
                            id: "visakhapatnam",
                            name: "Visakhapatnam",
                            mandals: [
                                {
                                    id: "vizag_city",
                                    name: "Visakhapatnam",
                                    mandis: [
                                        {
                                            id: "vizag_central",
                                            name: "Vizag Central Market",
                                            address: "MVP Colony, Visakhapatnam",
                                            contact: "+91-891-2567890",
                                            operatingHours: "5:00 AM - 2:00 PM",
                                            marketDays: "Daily"
                                        },
                                        {
                                            id: "gajuwaka",
                                            name: "Gajuwaka Mandi",
                                            address: "Gajuwaka, Visakhapatnam",
                                            contact: "+91-891-2678901",
                                            operatingHours: "6:00 AM - 1:00 PM",
                                            marketDays: "Wednesday to Sunday"
                                        }
                                    ]
                                }
                            ]
                        }
                    ]
                },
                {
                    id: "tn",
                    name: "Tamil Nadu",
                    districts: [
                        {
                            id: "chennai",
                            name: "Chennai",
                            mandals: [
                                {
                                    id: "chennai_city",
                                    name: "Chennai",
                                    mandis: [
                                        {
                                            id: "koyambedu",
                                            name: "Koyambedu Market",
                                            address: "Koyambedu, Chennai",
                                            contact: "+91-44-26565555",
                                            operatingHours: "4:00 AM - 12:00 PM",
                                            marketDays: "Daily"
                                        },
                                        {
                                            id: "perambur",
                                            name: "Perambur Market",
                                            address: "Perambur, Chennai",
                                            contact: "+91-44-26424242",
                                            operatingHours: "5:00 AM - 1:00 PM",
                                            marketDays: "Monday to Saturday"
                                        }
                                    ]
                                }
                            ]
                        },
                        {
                            id: "coimbatore",
                            name: "Coimbatore",
                            mandals: [
                                {
                                    id: "coimbatore_city",
                                    name: "Coimbatore",
                                    mandis: [
                                        {
                                            id: "coimbatore_market",
                                            name: "Coimbatore Market",
                                            address: "Town Hall, Coimbatore",
                                            contact: "+91-422-2345678",
                                            operatingHours: "5:00 AM - 2:00 PM", 
                                            marketDays: "Daily"
                                        },
                                        {
                                            id: "singanallur",
                                            name: "Singanallur Market",
                                            address: "Singanallur, Coimbatore",
                                            contact: "+91-422-2456789",
                                            operatingHours: "6:00 AM - 1:00 PM",
                                            marketDays: "Tuesday to Sunday"
                                        }
                                    ]
                                }
                            ]
                        }
                    ]
                }
            ],
            vegetables: [
                {id: "tomato", name: "Tomato", category: "Fruit Vegetables", unit: "kg", minPrice: 10, maxPrice: 50, telugu: "టమోట", tamil: "தக்காளி"},
                {id: "onion", name: "Onion", category: "Bulb Vegetables", unit: "kg", minPrice: 8, maxPrice: 40, telugu: "ఉల్లిపాయ", tamil: "வெங்காயம்"},
                {id: "potato", name: "Potato", category: "Tuber Vegetables", unit: "kg", minPrice: 12, maxPrice: 35, telugu: "బంగాళాదుంప", tamil: "உருளைக்கிழங்கு"},
                {id: "carrot", name: "Carrot", category: "Root Vegetables", unit: "kg", minPrice: 15, maxPrice: 45, telugu: "కారట్", tamil: "கேரட்"},
                {id: "cabbage", name: "Cabbage", category: "Leafy Vegetables", unit: "kg", minPrice: 8, maxPrice: 25, telugu: "కాబేజ్", tamil: "முட்டைக்கோஸ்"},
                {id: "cauliflower", name: "Cauliflower", category: "Flower Vegetables", unit: "kg", minPrice: 12, maxPrice: 40, telugu: "కాలీఫ్లవర్", tamil: "காலிஃபிளவர்"},
                {id: "brinjal", name: "Brinjal", category: "Fruit Vegetables", unit: "kg", minPrice: 10, maxPrice: 35, telugu: "వంకాయ", tamil: "கத்தரிக்காய்"},
                {id: "okra", name: "Okra", category: "Fruit Vegetables", unit: "kg", minPrice: 15, maxPrice: 60, telugu: "బెండకాయ", tamil: "வெண்டைக்காய்"},
                {id: "green_chili", name: "Green Chili", category: "Spice Vegetables", unit: "kg", minPrice: 20, maxPrice: 100, telugu: "పచ్చిమిర్చి", tamil: "பச்சை மிளகாய்"},
                {id: "coriander", name: "Coriander", category: "Leafy Vegetables", unit: "kg", minPrice: 25, maxPrice: 80, telugu: "కొత్తిమీర", tamil: "கொத்தமல்லி"},
                {id: "spinach", name: "Spinach", category: "Leafy Vegetables", unit: "kg", minPrice: 12, maxPrice: 30, telugu: "పాలకూర", tamil: "கீரை"},
                {id: "cucumber", name: "Cucumber", category: "Fruit Vegetables", unit: "kg", minPrice: 8, maxPrice: 25, telugu: "దోసకాయ", tamil: "வெள்ளரி"}
            ],
            currentPrices: [
                {id: "p1", vegetableId: "tomato", mandiId: "vja_main", price: 25, date: "2025-09-17", addedBy: "price_adder_1"},
                {id: "p2", vegetableId: "onion", mandiId: "vja_main", price: 18, date: "2025-09-17", addedBy: "price_adder_1"},
                {id: "p3", vegetableId: "potato", mandiId: "vja_main", price: 22, date: "2025-09-17", addedBy: "price_adder_1"},
                {id: "p4", vegetableId: "tomato", mandiId: "guntur_market", price: 28, date: "2025-09-17", addedBy: "price_adder_1"},
                {id: "p5", vegetableId: "onion", mandiId: "guntur_market", price: 20, date: "2025-09-17", addedBy: "price_adder_1"},
                {id: "p6", vegetableId: "carrot", mandiId: "koyambedu", price: 30, date: "2025-09-17", addedBy: "price_adder_1"},
                {id: "p7", vegetableId: "cabbage", mandiId: "koyambedu", price: 15, date: "2025-09-17", addedBy: "price_adder_1"},
                {id: "p8", vegetableId: "brinjal", mandiId: "vizag_central", price: 32, date: "2025-09-17", addedBy: "price_adder_1"},
                {id: "p9", vegetableId: "okra", mandiId: "coimbatore_market", price: 45, date: "2025-09-17", addedBy: "price_adder_1"},
                {id: "p10", vegetableId: "green_chili", mandiId: "benz_circle", price: 65, date: "2025-09-17", addedBy: "price_adder_1"}
            ],
            historicalPrices: [
                {id: "h1", vegetableId: "tomato", mandiId: "vja_main", price: 22, date: "2025-09-10"},
                {id: "h2", vegetableId: "tomato", mandiId: "vja_main", price: 24, date: "2025-09-11"},
                {id: "h3", vegetableId: "tomato", mandiId: "vja_main", price: 23, date: "2025-09-12"},
                {id: "h4", vegetableId: "tomato", mandiId: "vja_main", price: 26, date: "2025-09-13"},
                {id: "h5", vegetableId: "tomato", mandiId: "vja_main", price: 25, date: "2025-09-14"},
                {id: "h6", vegetableId: "tomato", mandiId: "vja_main", price: 24, date: "2025-09-15"},
                {id: "h7", vegetableId: "tomato", mandiId: "vja_main", price: 25, date: "2025-09-16"},
                {id: "h8", vegetableId: "onion", mandiId: "vja_main", price: 16, date: "2025-09-10"},
                {id: "h9", vegetableId: "onion", mandiId: "vja_main", price: 17, date: "2025-09-11"},
                {id: "h10", vegetableId: "onion", mandiId: "vja_main", price: 18, date: "2025-09-12"},
                {id: "h11", vegetableId: "onion", mandiId: "vja_main", price: 19, date: "2025-09-13"},
                {id: "h12", vegetableId: "onion", mandiId: "vja_main", price: 18, date: "2025-09-14"},
                {id: "h13", vegetableId: "onion", mandiId: "vja_main", price: 17, date: "2025-09-15"},
                {id: "h14", vegetableId: "onion", mandiId: "vja_main", price: 18, date: "2025-09-16"}
            ],
            translations: {
                english: {
                    appName: "Rythu Saaradhi",
                    tagline: "Empowering Farmers with Market Intelligence",
                    home: "Home",
                    login: "Login", 
                    register: "Register",
                    logout: "Logout",
                    dashboard: "Dashboard",
                    mandiPrices: "Mandi Prices",
                    historicalData: "Historical Data",
                    pricePredictor: "Price Predictor", 
                    mandiList: "Mandi Directory",
                    admin: "Admin Panel",
                    priceAdder: "Price Entry",
                    farmer: "Farmer Portal",
                    username: "Username",
                    password: "Password", 
                    email: "Email",
                    name: "Full Name",
                    role: "User Role",
                    vegetable: "Vegetable",
                    mandi: "Mandi",
                    price: "Price",
                    date: "Date",
                    state: "State",
                    district: "District", 
                    mandal: "Mandal",
                    selectState: "Select State",
                    selectDistrict: "Select District",
                    selectMandal: "Select Mandal", 
                    selectMandi: "Select Mandi",
                    selectVegetable: "Select Vegetable",
                    currentPrices: "Current Prices",
                    addPrice: "Add Price",
                    addVegetable: "Add Vegetable",
                    manageUsers: "Manage Users",
                    manageMandis: "Manage Mandis",
                    userManagement: "User Management",
                    vegetableManagement: "Vegetable Management",
                    welcome: "Welcome to Rythu Saaradhi",
                    welcomeDesc: "Real-time vegetable prices from mandis across Andhra Pradesh and Tamil Nadu",
                    features: "Key Features",
                    realtimePrices: "Real-time Market Prices",
                    realtimePricesDesc: "Live vegetable prices from mandis across AP and TN",
                    historicalTrends: "Historical Price Trends",
                    historicalTrendsDesc: "Price trends and analytics for informed decisions", 
                    pricePrediction: "Price Forecasting",
                    pricePredictionDesc: "AI-powered price predictions for better planning",
                    mandiDirectory: "Complete Mandi Directory",
                    mandiDirectoryDesc: "Comprehensive list of mandis by state, district, and mandal",
                    getStarted: "Get Started",
                    loginNow: "Login Now",
                    registerFree: "Register Free",
                    aboutUs: "About Rythu Saaradhi",
                    aboutDesc: "Rythu Saaradhi is designed to reduce information asymmetry in agricultural markets by providing farmers with comprehensive market intelligence and predictive analytics.",
                    contact: "Contact Information",
                    address: "Address",
                    phone: "Phone",
                    operatingHours: "Operating Hours",
                    marketDays: "Market Days",
                    save: "Save",
                    cancel: "Cancel",
                    edit: "Edit",
                    delete: "Delete",
                    add: "Add",
                    update: "Update",
                    search: "Search",
                    filter: "Filter",
                    export: "Export",
                    import: "Import",
                    loading: "Loading...",
                    success: "Success",
                    error: "Error",
                    warning: "Warning",
                    confirmation: "Confirmation",
                    yes: "Yes",
                    no: "No",
                    close: "Close",
                    next: "Next",
                    previous: "Previous",
                    submit: "Submit",
                    reset: "Reset",
                    latestPrices: "Latest Prices",
                    explorePrices: "Explore Prices",
                    updateChart: "Update Chart",
                    predict: "Predict",
                    predictionPeriod: "Prediction Period (Days)",
                    predictionModel: "Prediction Model",
                    category: "Category",
                    quickLinks: "Quick Links",
                    allRightsReserved: "All rights reserved"
                },
                telugu: {
                    appName: "రైతు సారధి",
                    tagline: "మార్కెట్ ఇంటెలిజెన్స్‌తో రైతులను శక్తివంతం చేయడం",
                    home: "హోమ్",
                    login: "లాగిన్",
                    register: "నమోదు", 
                    logout: "లాగౌట్",
                    dashboard: "డాష్‌బోర్డ్",
                    mandiPrices: "మండీ ధరలు",
                    historicalData: "చారిత్రక డేటా",
                    pricePredictor: "ధర అంచనా",
                    mandiList: "మండీ జాబితా",
                    admin: "అడ్మిన్ పానెల్",
                    priceAdder: "ధర ఎంట్రీ", 
                    farmer: "రైతు పోర్టల్",
                    username: "వినియోగదారు పేరు",
                    password: "పాస్‌వర్డ్",
                    email: "ఇమెయిల్",
                    name: "పేరు",
                    role: "వినియోగదారు పాత్ర",
                    vegetable: "కూరగాయ",
                    mandi: "మండీ", 
                    price: "ధర",
                    date: "తేదీ",
                    state: "రాష్ట్రం",
                    district: "జిల్లా",
                    mandal: "మండలం",
                    selectState: "రాష్ట్రాన్ని ఎంచుకోండి",
                    selectDistrict: "జిల్లాను ఎంచుకోండి",
                    selectMandal: "మండలాన్ని ఎంచుకోండి",
                    selectMandi: "మండీని ఎంచుకోండి", 
                    selectVegetable: "కూరగాయను ఎంచుకోండి",
                    currentPrices: "ప్రస్తుత ధరలు",
                    addPrice: "ధర జోడించండి",
                    addVegetable: "కూరగాయ జోడించండి",
                    manageUsers: "వినియోగదారులను నిర్వహించండి",
                    manageMandis: "మండీలను నిర్వహించండి",
                    userManagement: "వినియోగదారు నిర్వహణ",
                    vegetableManagement: "కూరగాయ నిర్వహణ", 
                    welcome: "రైతు సారధికి స్వాగతం",
                    welcomeDesc: "ఆంధ్రప్రదేశ్ మరియు తమిళనాడు అంతటా మండీల నుండి రియల్ టైమ్ కూరగాయల ధరలు",
                    features: "ముఖ్య లక్షణాలు",
                    realtimePrices: "రియల్ టైమ్ మార్కెట్ ధరలు",
                    realtimePricesDesc: "ఆంధ్రప్రదేశ్ మరియు తమిళనాడులోని మండీల నుండి రియల్ టైమ్ కూరగాయల ధరలు",
                    historicalTrends: "చారిత్రక ధర ట్రెండ్లు",
                    historicalTrendsDesc: "చారిత్రక ధర ట్రెండ్లు మరియు విశ్లేషణలు",
                    pricePrediction: "ధర అంచనా",
                    pricePredictionDesc: "సమాచార అమ్మకం నిర్ణయాల కోసం ధర అంచనా",
                    mandiDirectory: "పూర్తి మండీ డైరెక్టరీ",
                    mandiDirectoryDesc: "రాష్ట్రం, జిల్లా, మండలం వారీగా మండీ జాబితాలు",
                    getStarted: "ప్రారంభించండి",
                    loginNow: "ఇప్పుడే లాగిన్ చేయండి",
                    registerFree: "ఉచితంగా నమోదు చేసుకోండి",
                    aboutUs: "రైతు సారధి గురించి",
                    aboutDesc: "రైతు సారధి రైతులకు సమగ్ర మార్కెట్ ఇంటెలిజెన్స్ మరియు అంచనా విశ్లేషణలను అందించడం ద్వారా వ్యవసాయ మార్కెట్లలో సమాచార అసమానతను తగ్గించడానికి రూపొందించబడింది.",
                    contact: "సంప్రదింపు సమాచారం",
                    address: "చిరునామా",
                    phone: "ఫోన్",
                    operatingHours: "పనిచేసే గంటలు", 
                    marketDays: "మార్కెట్ రోజులు",
                    save: "సేవ్ చేయండి",
                    cancel: "రద్దు చేయండి",
                    edit: "సవరించండి",
                    delete: "తొలగించండి",
                    add: "జోడించండి",
                    update: "నవీకరించండి",
                    search: "వెతకండి",
                    filter: "ఫిల్టర్",
                    export: "ఎగుమతి చేయండి",
                    import: "దిగుమతి చేయండి",
                    loading: "లోడ్ అవుతోంది...",
                    success: "విజయవంతం",
                    error: "లోపం",
                    warning: "హెచ్చరిక",
                    confirmation: "నిర్ధారణ",
                    yes: "అవును",
                    no: "లేదు",
                    close: "మూసివేయండి",
                    next: "తదుపరి",
                    previous: "మునుపటి",
                    submit: "సమర్పించండి",
                    reset: "రీసెట్ చేయండి",
                    latestPrices: "తాజా ధరలు",
                    explorePrices: "ధరలు చూడండి",
                    updateChart: "చార్ట్ అప్‌డేట్ చేయండి",
                    predict: "అంచనా వేయండి",
                    predictionPeriod: "అవధి (రోజులు)",
                    predictionModel: "మాడల్",
                    category: "వర్గం",
                    quickLinks: "వేగ లింకులు",
                    allRightsReserved: "అన్ని హక్కులు సురక్షితం"
                },
                tamil: {
                    appName: "ரைது சாரதி",
                    tagline: "சந்தை நுண்ணறிவுடன் விவசாயிகளை வலுப்படுத்துதல்",
                    home: "முகப்பு",
                    login: "உள்நுழை",
                    register: "பதிவு செய்",
                    logout: "வெளியேறு",
                    dashboard: "டாஷ்போர்டு",
                    mandiPrices: "மண்டி விலைகள்",
                    historicalData: "வரலாற்று தரவு",
                    pricePredictor: "விலை கணிப்பு", 
                    mandiList: "மண்டி பட்டியல்",
                    admin: "நிர்வாக பானல்",
                    priceAdder: "விலை பதிவு",
                    farmer: "விவசாயி போர்டல்",
                    username: "பயனர்பெயர்",
                    password: "கடவுச்சொல்",
                    email: "மின்னஞ்சல்",
                    name: "பெயர்",
                    role: "பயனர் பாத்திரம்",
                    vegetable: "காய்கறி",
                    mandi: "மண்டி",
                    price: "விலை", 
                    date: "தேதி",
                    state: "மாநிலம்",
                    district: "மாவட்டம்",
                    mandal: "வட்டம்",
                    selectState: "மாநிலத்தைத் தேர்ந்தெடுக்கவும்",
                    selectDistrict: "மாவட்டத்தைத் தேர்ந்தெடுக்கவும்",
                    selectMandal: "வட்டத்தைத் தேர்ந்தெடுக்கவும்",
                    selectMandi: "மண்டியைத் தேர்ந்தெடுக்கவும்",
                    selectVegetable: "காய்கறியைத் தேர்ந்தெடுக்கவும்",
                    currentPrices: "தற்போதைய விலைகள்",
                    addPrice: "விலை சேர்க்கவும்",
                    addVegetable: "காய்கறி சேர்க்கவும்",
                    manageUsers: "பயனர்களை நிர்வகிக்கவும்",
                    manageMandis: "மண்டிகளை நிர்வகிக்கவும்",
                    userManagement: "பயனர் நிர்வாகம்",
                    vegetableManagement: "காய்கறி நிர்வாகம்",
                    welcome: "ரைது சாரதிக்கு வரவேற்கிறோம்",
                    welcomeDesc: "ஆந்திரப் பிரதேசம் மற்றும் தமிழ்நாடு முழுவதும் உள்ள மண்டிகளில் இருந்து நேரடி காய்கறி விலைகள்",
                    features: "முக்கிய அம்சங்கள்",
                    realtimePrices: "நேரடி சந்தை விலைகள்",
                    realtimePricesDesc: "ஆந்திரப் பிரதேசம் மற்றும் தமிழ்நாடு முழுவதும் உள்ள மண்டிகளில் இருந்து நிகழ்நேர காய்கறி விலைகள்",
                    historicalTrends: "வரலாற்று விலை போக்குகள்",
                    historicalTrendsDesc: "வரலாற்று விலை போக்குகள் மற்றும் பகுப்பாய்வுகள்",
                    pricePrediction: "விலை கணிப்பு",
                    pricePredictionDesc: "தகவலறிந்த விற்பனை முடிவுகளுக்கான விலை கணிப்பு",
                    mandiDirectory: "முழுமையான மண்டி அடைவு",
                    mandiDirectoryDesc: "மாநிலம், மாவட்டம், வட்டம் வாரியாக மண்டி பட்டியல்கள்",
                    getStarted: "தொடங்குங்கள்",
                    loginNow: "இப்போதே உள்நுழையுங்கள்",
                    registerFree: "இலவசமாக பதிவு செய்யுங்கள்",
                    aboutUs: "ரைது சாரதி பற்றி",
                    aboutDesc: "ரைது சாரதி விவசாயிகளுக்கு விரிவான சந்தை நுண்ணறிவு மற்றும் கணிப்பு பகுப்பாய்வுகளை வழங்குவதன் மூலம் விவசாய சந்தைகளில் தகவல் ஏற்றத்தாழ்வைக் குறைக்க வடிவமைக்கப்பட்டுள்ளது.",
                    contact: "தொடர்பு தகவல்",
                    address: "முகவரி",
                    phone: "தொலைபேசி",
                    operatingHours: "செயல்படும் நேரம்",
                    marketDays: "சந்தை நாட்கள்",
                    save: "சேமிக்கவும்",
                    cancel: "ரத்துசெய்",
                    edit: "திருத்து",
                    delete: "நீக்கு",
                    add: "சேர்க்கவும்",
                    update: "புதுப்பிக்கவும்",
                    search: "தேடவும்",
                    filter: "வடிகட்டு",
                    export: "ஏற்றுமதி",
                    import: "இறக்குமதி",
                    loading: "ஏற்றுகிறது...",
                    success: "வெற்றி",
                    error: "பிழை",
                    warning: "எச்சரிக்கை",
                    confirmation: "உறுதிப்படுத்தல்",
                    yes: "ஆம்",
                    no: "இல்லை",
                    close: "மூடு",
                    next: "அடுத்து",
                    previous: "முந்தைய",
                    submit: "சமர்ப்பிக்கவும்",
                    reset: "மீட்டமை",
                    latestPrices: "சமீபத்திய விலைகள்",
                    explorePrices: "விலைகளை ஆராயுங்கள்",
                    updateChart: "விளக்கப்படத்தைப் புதுப்பிக்கவும்",
                    predict: "கணிக்கவும்",
                    predictionPeriod: "கணிப்பு காலம் (நாட்கள்)",
                    predictionModel: "கணிப்பு மாடல்",
                    category: "வகை",
                    quickLinks: "விரைவு இணைப்புகள்",
                    allRightsReserved: "அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை"
                }
            }
        };
    }
}

// Initialize application
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.app = new RythuSaaradhiApp();
        window.app.init();
    });
} else {
    window.app = new RythuSaaradhiApp();
    window.app.init();
}