document.addEventListener('DOMContentLoaded', () => {
    loadSchemes();
    setupEventListeners();
});

let allSchemes = [];

// Load schemes from LocalStorage or fallback to data.js
function loadSchemes() {
    const storedSchemes = localStorage.getItem('schemes');
    if (storedSchemes) {
        allSchemes = JSON.parse(storedSchemes);
    } else {
        // 'schemes' comes from data.js
        allSchemes = typeof schemes !== 'undefined' ? schemes : [];
        // Save to local storage for persistence across admin edits
        localStorage.setItem('schemes', JSON.stringify(allSchemes));
    }
    displaySchemes(allSchemes);
}

// Display schemes in the grid
function displaySchemes(schemesToDisplay) {
    const container = document.getElementById('schemesContainer');
    container.innerHTML = '';

    if (schemesToDisplay.length === 0) {
        container.innerHTML = '<p>No schemes found matching your criteria.</p>';
        return;
    }

    schemesToDisplay.forEach(scheme => {
        const card = document.createElement('div');
        card.className = 'scheme-card';
        card.innerHTML = `
            <h3>${scheme.name}</h3>
            <p class="scheme-desc">${scheme.description}</p>
            <div class="scheme-details">
                <p><strong>Eligibility:</strong> ${scheme.eligibility.caste.join(', ')}</p>
                <p><strong>Age:</strong> ${scheme.eligibility.ageMin} - ${scheme.eligibility.ageMax} years</p>
                <p><strong>Income Limit:</strong> ₹${formatCurrency(scheme.eligibility.incomeMax)}</p>
                <p><strong>Benefits:</strong> ${scheme.benefits}</p>
            </div>
            <div class="scheme-actions">
                <a href="${scheme.officialLink}" target="_blank" class="btn btn-outline">Details</a>
                <a href="${scheme.applyLink}" target="_blank" class="btn btn-primary">Apply</a>
            </div>
        `;
        container.appendChild(card);
    });
}

// Search functionality
function searchSchemes() {
    const query = document.getElementById('searchInput').value.toLowerCase();
    const filtered = allSchemes.filter(scheme =>
        scheme.name.toLowerCase().includes(query) ||
        scheme.description.toLowerCase().includes(query) ||
        scheme.tags.some(tag => tag.toLowerCase().includes(query))
    );
    displaySchemes(filtered);
}

// Filter functionality
function applyFilters() {
    const caste = document.getElementById('casteFilter').value;
    const gender = document.querySelector('input[name="gender"]:checked').value;
    const state = document.getElementById('stateFilter').value;
    const education = document.getElementById('educationFilter').value;
    const income = parseInt(document.getElementById('incomeFilter').value);
    const age = parseInt(document.getElementById('ageFilter').value);

    const filtered = allSchemes.filter(scheme => {
        const casteMatch = caste === '' || scheme.eligibility.caste.includes(caste) || scheme.eligibility.caste.includes('General');
        const genderMatch = gender === '' || scheme.eligibility.gender.includes(gender);

        // State Logic
        const schemeState = scheme.eligibility.state;
        const stateMatch = state === '' || schemeState === 'All India' || schemeState === state;

        // Education Logic
        // Levels: None < 10th < 12th < Graduate < Post Graduate
        const eduLevels = ["None", "10th Pass", "12th Pass", "Graduate", "Post Graduate"];
        const userEduIndex = eduLevels.indexOf(education);
        const schemeEduIndex = eduLevels.indexOf(scheme.eligibility.education);
        // If user filter is empty (All Levels), match all.
        // If user has valid level, they match if Scheme Level <= User Level.
        const eduMatch = education === '' || (schemeEduIndex <= userEduIndex && schemeEduIndex !== -1);

        // Income: User's income is X. Scheme says Max Y.
        // If User Income is 0 (default), show all (assume they want to see everything or are unemployed).
        // Otherwise, show schemes where User Income <= Max Income.
        const incomeLogic = income === 0 || scheme.eligibility.incomeMax >= income;

        // Age: User's age is X. Scheme says Min 18 Max 70.
        // eligible if Min <= UserAge <= Max
        const ageLogic = age >= scheme.eligibility.ageMin && age <= scheme.eligibility.ageMax;

        return casteMatch && genderMatch && stateMatch && eduMatch && incomeLogic && ageLogic;
    });

    displaySchemes(filtered);
}

// Update labels for range sliders
function updateIncomeLabel(value) {
    if (value == 0) {
        document.getElementById('incomeVal').innerText = `₹0 (Show All)`;
    } else {
        document.getElementById('incomeVal').innerText = `My Income: ₹${formatCurrency(value)}`;
    }
}

function updateAgeLabel(value) {
    document.getElementById('ageVal').innerText = value;
}

// Reset filters
function resetFilters() {
    document.getElementById('casteFilter').value = '';
    document.getElementById('stateFilter').value = '';
    document.getElementById('educationFilter').value = '';
    document.querySelector('input[name="gender"][value=""]').checked = true;
    document.getElementById('incomeFilter').value = 0;
    updateIncomeLabel(0);
    document.getElementById('ageFilter').value = 18;
    updateAgeLabel(18);
    document.getElementById('searchInput').value = '';
    displaySchemes(allSchemes);
}

// Helper to format currency
function formatCurrency(num) {
    return new Intl.NumberFormat('en-IN').format(num);
}

// Modal Logic
function openEligibilityModal() {
    document.getElementById('eligibilityModal').style.display = 'flex';
}

function closeEligibilityModal() {
    document.getElementById('eligibilityModal').style.display = 'none';
}

// Close modal when clicking outside
window.onclick = function (event) {
    const modal = document.getElementById('eligibilityModal');
    if (event.target == modal) {
        modal.style.display = 'none';
    }
}

function handleEligibilityCheck(event) {
    event.preventDefault();
    const caste = document.getElementById('modalCaste').value;
    const income = parseInt(document.getElementById('modalIncome').value);
    const age = parseInt(document.getElementById('modalAge').value);
    const gender = document.getElementById('modalGender').value;

    // Set side filters to these values to show results
    document.getElementById('casteFilter').value = caste;

    // Set gender
    const genderRadios = document.getElementsByName('gender');
    for (let r of genderRadios) {
        if (r.value === gender) r.checked = true;
    }

    // Set Income & Age
    document.getElementById('incomeFilter').value = income;
    updateIncomeLabel(income);
    document.getElementById('ageFilter').value = age;
    updateAgeLabel(age);

    applyFilters();
    closeEligibilityModal();

    // Scroll to results
    document.querySelector('.container').scrollIntoView({ behavior: 'smooth' });
}

function setupEventListeners() {
    // Real-time search
    document.getElementById('searchInput').addEventListener('input', searchSchemes);
}
