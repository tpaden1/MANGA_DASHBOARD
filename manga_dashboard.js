// ============================================================================
// 🔥 MANGA HELL DASHBOARD - JAVASCRIPT FROM THE ABYSS 😈
// ============================================================================

let DATA = null;
let filteredManga = [];
let selectedGenres = new Set();

// ============================================================================
// LOAD DATA FROM HELL
// ============================================================================

async function loadData() {
    try {
        const response = await fetch('manga_data.json');
        DATA = await response.json();
        
        console.log(`🔥 SUMMONED ${DATA.manga.length} MANGA FROM HELL`);
        console.log(`😈 ${DATA.genres.length} GENRES AVAILABLE`);
        
        filteredManga = [...DATA.manga];
        
        hideLoading();
        initDashboard();
    } catch (error) {
        console.error('❌ FAILED TO SUMMON DATA:', error);
        document.getElementById('loadingIndicator').textContent = 
            '😈 THE PORTAL FAILED TO OPEN... Refresh the page to try again.';
    }
}

function hideLoading() {
    document.getElementById('loadingIndicator').style.display = 'none';
}

// ============================================================================
// INITIALIZE DASHBOARD
// ============================================================================

function initDashboard() {
    populateGenreCheckboxes();
    updateStats();
    renderBrowseTable();
    createTopRatedChart();
    createTypeChart();
}

// ============================================================================
// MULTI-SELECT GENRE FILTERING
// ============================================================================

function populateGenreCheckboxes() {
    const container = document.getElementById('genreCheckboxes');
    
    DATA.genres.forEach(genre => {
        const label = document.createElement('label');
        label.className = 'genre-checkbox';
        label.innerHTML = `
            <input type="checkbox" 
                   value="${genre}" 
                   onchange="toggleGenre('${genre.replace(/'/g, "\\'")}')">
            <span>${genre}</span>
        `;
        container.appendChild(label);
    });
}

function toggleGenre(genre) {
    if (selectedGenres.has(genre)) {
        selectedGenres.delete(genre);
    } else {
        selectedGenres.add(genre);
    }
    
    // Update checkbox styling
    updateCheckboxStyles();
    
    // Filter manga
    filterManga();
    
    // Update info
    updateFilterInfo();
}

function updateCheckboxStyles() {
    document.querySelectorAll('.genre-checkbox').forEach(label => {
        const checkbox = label.querySelector('input[type="checkbox"]');
        if (checkbox.checked) {
            label.classList.add('selected');
        } else {
            label.classList.remove('selected');
        }
    });
}

function filterManga() {
    if (selectedGenres.size === 0) {
        // No filters, show all
        filteredManga = [...DATA.manga];
    } else {
        // Filter: manga must have ALL selected genres (AND logic)
        filteredManga = DATA.manga.filter(manga => {
            // Check if manga has ALL selected genres
            return Array.from(selectedGenres).every(genre => 
                manga.g.includes(genre)
            );
        });
    }
    
    console.log(`🔥 Filtered to ${filteredManga.length} manga with genres:`, Array.from(selectedGenres));
    
    updateStats();
    renderBrowseTable();
}

function updateFilterInfo() {
    const info = document.getElementById('filterInfo');
    
    if (selectedGenres.size === 0) {
        info.textContent = 'Select genres to filter. Manga must have ALL selected genres.';
        info.style.color = 'var(--fire-yellow)';
    } else {
        const genreList = Array.from(selectedGenres).join(', ');
        info.innerHTML = `
            <strong>Filtering by: ${genreList}</strong><br>
            Showing manga that have <strong>ALL</strong> of these genres.<br>
            Results: ${filteredManga.length.toLocaleString()} manga
        `;
        info.style.color = 'var(--flame-orange)';
    }
}

// ============================================================================
// STATS UPDATE
// ============================================================================

function updateStats() {
    document.getElementById('totalManga').textContent = DATA.manga.length.toLocaleString();
    document.getElementById('filteredCount').textContent = filteredManga.length.toLocaleString();
    
    const avgRating = filteredManga.length > 0
        ? (filteredManga.reduce((sum, m) => sum + m.s, 0) / filteredManga.length).toFixed(2)
        : '0.00';
    document.getElementById('avgRating').textContent = avgRating;
}

// ============================================================================
// BROWSE TABLE
// ============================================================================

function renderBrowseTable() {
    const tbody = document.getElementById('browseTable');
    
    // Show top 200 for performance
    const display = filteredManga.slice(0, 200);
    
    if (display.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" style="text-align: center; padding: 3rem; color: var(--flame-orange);">
                    😈 NO MANGA FOUND WITH ALL SELECTED GENRES 🔥<br>
                    <small>Try selecting fewer genres or different combinations</small>
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = display.map(manga => {
        // Show first 5 genres
        const genreDisplay = manga.g.slice(0, 5).join(', ') + 
                            (manga.g.length > 5 ? ` +${manga.g.length - 5} more` : '');
        
        return `
            <tr onclick='showMangaDetail(${JSON.stringify(manga).replace(/'/g, "&#39;")})'>
                <td><strong>${manga.n}</strong></td>
                <td>⭐ ${manga.s}</td>
                <td>${manga.t}</td>
                <td><small>${genreDisplay}</small></td>
                <td>${manga.y || 'Unknown'}</td>
            </tr>
        `;
    }).join('');
    
    if (filteredManga.length > 200) {
        tbody.innerHTML += `
            <tr style="background: rgba(139, 0, 0, 0.3);">
                <td colspan="5" style="text-align: center; font-style: italic; color: var(--fire-yellow);">
                    Showing top 200 of ${filteredManga.length.toLocaleString()} manga 🔥
                </td>
            </tr>
        `;
    }
}

// ============================================================================
// SEARCH FUNCTIONALITY
// ============================================================================

function searchManga(query) {
    if (!query || query.length < 2) {
        document.getElementById('searchResults').innerHTML = '';
        return;
    }
    
    const results = fuzzySearch(query.toLowerCase(), filteredManga, 20);
    
    if (results.length === 0) {
        document.getElementById('searchResults').innerHTML = `
            <div style="padding: 1rem; background: rgba(139, 0, 0, 0.5); border: 1px solid var(--blood-red); border-radius: 10px; margin-top: 1rem;">
                😈 NO MANGA FOUND IN HELL
            </div>
        `;
        return;
    }
    
    const resultsHTML = results.map(manga => `
        <div style="padding: 1rem; background: rgba(0, 0, 0, 0.8); border: 1px solid var(--blood-red); border-radius: 10px; margin-top: 0.5rem; cursor: pointer; transition: all 0.3s;"
             onclick='showMangaDetail(${JSON.stringify(manga).replace(/'/g, "&#39;")})'
             onmouseover="this.style.background='rgba(139, 0, 0, 0.5)'; this.style.borderColor='var(--flame-orange)'"
             onmouseout="this.style.background='rgba(0, 0, 0, 0.8)'; this.style.borderColor='var(--blood-red)'">
            <strong style="color: var(--fire-yellow);">${manga.n}</strong><br>
            <small style="color: var(--bone-white);">⭐ ${manga.s} • ${manga.t} • ${manga.g.slice(0, 3).join(', ')}</small>
        </div>
    `).join('');
    
    document.getElementById('searchResults').innerHTML = resultsHTML;
}

function fuzzySearch(query, mangaList, limit) {
    const scored = mangaList.map(manga => {
        const name = manga.n.toLowerCase();
        let score = 0;
        
        // Exact match
        if (name === query) score += 1000;
        
        // Starts with
        if (name.startsWith(query)) score += 500;
        
        // Contains
        if (name.includes(query)) score += 250;
        
        // Word matching
        const words = query.split(' ');
        words.forEach(word => {
            if (name.includes(word)) score += 100;
        });
        
        // Levenshtein distance
        const distance = levenshteinDistance(name, query);
        if (distance <= 3) {
            score += 50 - (distance * 10);
        }
        
        return { manga, score };
    });
    
    return scored
        .filter(item => item.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, limit)
        .map(item => item.manga);
}

function levenshteinDistance(a, b) {
    const matrix = [];
    
    for (let i = 0; i <= b.length; i++) {
        matrix[i] = [i];
    }
    
    for (let j = 0; j <= a.length; j++) {
        matrix[0][j] = j;
    }
    
    for (let i = 1; i <= b.length; i++) {
        for (let j = 1; j <= a.length; j++) {
            if (b.charAt(i - 1) === a.charAt(j - 1)) {
                matrix[i][j] = matrix[i - 1][j - 1];
            } else {
                matrix[i][j] = Math.min(
                    matrix[i - 1][j - 1] + 1,
                    matrix[i][j - 1] + 1,
                    matrix[i - 1][j] + 1
                );
            }
        }
    }
    
    return matrix[b.length][a.length];
}

// ============================================================================
// RANDOM MANGA SUMMON
// ============================================================================

function summonRandom() {
    // Filter out adult content
    const blockedGenres = ['hentai', 'ecchi', 'erotica', 'adult'];
    
    const safeManga = filteredManga.filter(manga => {
        const genresLower = manga.g.map(g => g.toLowerCase());
        return !blockedGenres.some(blocked => 
            genresLower.some(g => g.includes(blocked))
        );
    });
    
    if (safeManga.length === 0) {
        alert('😈 NO SAFE MANGA FOUND IN CURRENT FILTER!');
        return;
    }
    
    const randomIndex = Math.floor(Math.random() * safeManga.length);
    const randomManga = safeManga[randomIndex];
    
    console.log(`🔥 SUMMONED: ${randomManga.n}`);
    
    showMangaDetail(randomManga);
}

// ============================================================================
// MANGA DETAIL MODAL
// ============================================================================

function showMangaDetail(manga) {
    document.getElementById('modal').classList.add('active');
    document.getElementById('modalTitle').textContent = manga.n;
    document.getElementById('modalCover').src = manga.c;
    
    document.getElementById('modalStats').innerHTML = `
        <div style="color: var(--bone-white); line-height: 2;">
            ⭐ <strong>Rating:</strong> ${manga.s}/5.0<br>
            📱 <strong>Type:</strong> ${manga.t}<br>
            📅 <strong>Year:</strong> ${manga.y || 'Unknown'}<br>
            🏷️ <strong>Genres:</strong> ${manga.g.length} total
        </div>
    `;
    
    document.getElementById('modalDescription').textContent = manga.d;
    
    // Show ALL genres
    const genresHTML = manga.g.map(genre => 
        `<span class="genre-tag">${genre}</span>`
    ).join('');
    document.getElementById('modalGenres').innerHTML = genresHTML;
    
    // Disable body scroll
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    document.getElementById('modal').classList.remove('active');
    document.body.style.overflow = 'auto';
}

// Close modal on escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.getElementById('modal').classList.contains('active')) {
        closeModal();
    }
});

// Close modal on outside click
document.getElementById('modal').addEventListener('click', (e) => {
    if (e.target.id === 'modal') {
        closeModal();
    }
});

// ============================================================================
// CHARTS
// ============================================================================

function createTopRatedChart() {
    const ctx = document.getElementById('topRatedChart').getContext('2d');
    
    const top30 = filteredManga.slice(0, 30);
    
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: top30.map(m => m.n.length > 30 ? m.n.substring(0, 30) + '...' : m.n),
            datasets: [{
                label: 'Rating',
                data: top30.map(m => m.s),
                backgroundColor: 'rgba(139, 0, 0, 0.8)',
                borderColor: 'rgba(255, 69, 0, 1)',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            onClick: (event, elements) => {
                if (elements.length > 0) {
                    const index = elements[0].index;
                    showMangaDetail(top30[index]);
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 5,
                    ticks: { color: 'rgba(245, 245, 220, 0.8)' },
                    grid: { color: 'rgba(139, 0, 0, 0.2)' }
                },
                x: {
                    ticks: { 
                        color: 'rgba(245, 245, 220, 0.8)',
                        maxRotation: 45,
                        minRotation: 45
                    },
                    grid: { color: 'rgba(139, 0, 0, 0.2)' }
                }
            },
            plugins: {
                legend: {
                    labels: { color: 'rgba(245, 245, 220, 0.8)' }
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.9)',
                    borderColor: 'rgba(139, 0, 0, 1)',
                    borderWidth: 2,
                    titleColor: 'rgba(255, 165, 0, 1)',
                    bodyColor: 'rgba(245, 245, 220, 1)'
                }
            }
        }
    });
}

function createTypeChart() {
    const ctx = document.getElementById('typeChart').getContext('2d');
    
    const typeCounts = {};
    filteredManga.forEach(manga => {
        typeCounts[manga.t] = (typeCounts[manga.t] || 0) + 1;
    });
    
    const types = Object.keys(typeCounts);
    const counts = Object.values(typeCounts);
    
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: types,
            datasets: [{
                data: counts,
                backgroundColor: [
                    'rgba(139, 0, 0, 0.8)',
                    'rgba(255, 69, 0, 0.8)',
                    'rgba(255, 165, 0, 0.8)',
                    'rgba(75, 0, 130, 0.8)'
                ],
                borderColor: 'rgba(0, 0, 0, 1)',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { 
                        color: 'rgba(245, 245, 220, 0.8)',
                        font: { size: 14 }
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.9)',
                    borderColor: 'rgba(139, 0, 0, 1)',
                    borderWidth: 2,
                    titleColor: 'rgba(255, 165, 0, 1)',
                    bodyColor: 'rgba(245, 245, 220, 1)'
                }
            }
        }
    });
}

// ============================================================================
// TAB SWITCHING
// ============================================================================

function showTab(tabName) {
    // Hide all content sections
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Remove active from all tabs
    document.querySelectorAll('.tab').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Show selected content
    document.getElementById(tabName).classList.add('active');
    
    // Add active to clicked tab
    event.target.classList.add('active');
}

// ============================================================================
// INITIALIZE ON LOAD
// ============================================================================

window.addEventListener('load', loadData);
