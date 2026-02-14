let allSchemes = [];

document.addEventListener('DOMContentLoaded', () => {
    loadSchemes();
});

function loadSchemes() {
    const storedSchemes = localStorage.getItem('schemes');
    if (storedSchemes) {
        allSchemes = JSON.parse(storedSchemes);
    } else {
        allSchemes = typeof schemes !== 'undefined' ? schemes : [];
        localStorage.setItem('schemes', JSON.stringify(allSchemes));
    }
    renderAdminList();
}

function renderAdminList() {
    const container = document.getElementById('adminSchemeList');
    container.innerHTML = '';

    allSchemes.forEach(scheme => {
        const div = document.createElement('div');
        div.className = 'admin-scheme-card';
        div.innerHTML = `
            <div>
                <h4>${scheme.name}</h4>
                <small>ID: ${scheme.id}</small>
            </div>
            <div class="admin-actions">
                <button class="edit-btn" onclick="editScheme(${scheme.id})"><i class="fas fa-edit"></i></button>
                <button class="delete-btn" onclick="deleteScheme(${scheme.id})"><i class="fas fa-trash"></i></button>
            </div>
        `;
        container.appendChild(div);
    });
}

function showAddForm() {
    document.getElementById('schemeFormContainer').style.display = 'block';
    document.getElementById('formTitle').innerText = 'Add New Scheme';
    document.getElementById('schemeForm').reset();
    document.getElementById('schemeId').value = '';
    // Uncheck all boxes
    document.querySelectorAll('input[type="checkbox"]').forEach(cb => cb.checked = false);
}

function hideForm() {
    document.getElementById('schemeFormContainer').style.display = 'none';
}

function handleFormSubmit(e) {
    e.preventDefault();

    const id = document.getElementById('schemeId').value;
    const name = document.getElementById('name').value;
    const description = document.getElementById('description').value;
    const incomeMax = parseInt(document.getElementById('incomeMax').value);
    const ageMin = parseInt(document.getElementById('ageMin').value);
    const ageMax = parseInt(document.getElementById('ageMax').value);
    const state = document.getElementById('state').value;
    const education = document.getElementById('education').value;
    const benefits = document.getElementById('benefits').value;
    const documents = document.getElementById('documents').value.split(',').map(d => d.trim());
    const applyLink = document.getElementById('applyLink').value;
    const officialLink = document.getElementById('officialLink').value;
    const tags = document.getElementById('tags').value.split(',').map(t => t.trim());

    const castes = [];
    document.querySelectorAll('input[name="caste"]:checked').forEach(cb => castes.push(cb.value));

    const gender = [];
    document.querySelectorAll('input[name="gender"]:checked').forEach(cb => gender.push(cb.value));

    const newScheme = {
        id: id ? parseInt(id) : Date.now(),
        name,
        description,
        eligibility: {
            caste: castes,
            incomeMax,
            ageMin,
            ageMax,
            gender,
            state,
            education
        },
        benefits,
        documents: documents,
        applyLink,
        officialLink,
        tags
    };

    if (id) {
        // Edit
        const index = allSchemes.findIndex(s => s.id == id);
        if (index !== -1) {
            allSchemes[index] = newScheme;
        }
    } else {
        // Add
        allSchemes.push(newScheme);
    }

    localStorage.setItem('schemes', JSON.stringify(allSchemes));
    renderAdminList();
    hideForm();
    alert('Scheme Saved Successfully!');
}

function editScheme(id) {
    const scheme = allSchemes.find(s => s.id == id);
    if (!scheme) return;

    showAddForm();
    document.getElementById('formTitle').innerText = 'Edit Scheme';
    document.getElementById('schemeId').value = scheme.id;
    document.getElementById('name').value = scheme.name;
    document.getElementById('description').value = scheme.description;
    document.getElementById('incomeMax').value = scheme.eligibility.incomeMax;
    document.getElementById('ageMin').value = scheme.eligibility.ageMin;
    document.getElementById('ageMax').value = scheme.eligibility.ageMax;
    document.getElementById('state').value = scheme.eligibility.state || 'All India';
    document.getElementById('education').value = scheme.eligibility.education || 'None';
    document.getElementById('benefits').value = scheme.benefits;
    document.getElementById('documents').value = scheme.documents ? scheme.documents.join(', ') : '';
    document.getElementById('applyLink').value = scheme.applyLink;
    document.getElementById('officialLink').value = scheme.officialLink;
    document.getElementById('tags').value = scheme.tags.join(', ');

    // Check boxes
    document.querySelectorAll('input[name="caste"]').forEach(cb => {
        cb.checked = scheme.eligibility.caste.includes(cb.value);
    });
    document.querySelectorAll('input[name="gender"]').forEach(cb => {
        cb.checked = scheme.eligibility.gender.includes(cb.value);
    });
}

function deleteScheme(id) {
    if (confirm('Are you sure you want to delete this scheme?')) {
        allSchemes = allSchemes.filter(s => s.id != id);
        localStorage.setItem('schemes', JSON.stringify(allSchemes));
        renderAdminList();
    }
}

function resetSchemes() {
    if (confirm('Are you sure you want to reset all schemes to default data? This will clear all changes.')) {
        localStorage.removeItem('schemes');
        location.reload();
    }
}
