// Initialize the CV preview
let paymentCompleted = localStorage.getItem('seraty_payment') === 'completed';

// Initialize the CV preview
function initPreview() {
    const cvPreview = document.getElementById('cv-preview');
    cvPreview.innerHTML = `
        <div class="cv-page" id="page-1">
            <div class="cv-header">
                <h1 id="preview-name">Your Name</h1>
                <h2 id="preview-title">Professional Title</h2>
                <div class="contact-info">
                    <div class="contact-item" id="preview-phone">
                        <i class="fas fa-phone"></i>
                        <span></span>
                    </div>
                    <div class="contact-item" id="preview-email">
                        <i class="fas fa-envelope"></i>
                        <span></span>
                    </div>
                    <div class="contact-item" id="preview-location">
                        <i class="fas fa-map-marker-alt"></i>
                        <span></span>
                    </div>
                    <div class="contact-item" id="preview-website">
                        <i class="fas fa-globe"></i>
                        <span></span>
                    </div>
                    <div class="contact-item" id="preview-linkedin">
                        <i class="fab fa-linkedin"></i>
                        <span></span>
                    </div>
                </div>
            </div>
            
            <div class="summary-section">
                <h3 class="section-title">
                    <i class="fas fa-user"></i>
                    PROFESSIONAL SUMMARY
                </h3>
                <p class="section-content" id="preview-summary"></p>
            </div>
            
            <div class="work-section">
                <h3 class="section-title">
                    <i class="fas fa-briefcase"></i>
                    WORK EXPERIENCE
                </h3>
                <div id="preview-work"></div>
            </div>
            
            <div class="education-section">
                <h3 class="section-title">
                    <i class="fas fa-graduation-cap"></i>
                    EDUCATION
                </h3>
                <div id="preview-education"></div>
            </div>
            
            <div class="skills-section">
                <h3 class="section-title">
                    <i class="fas fa-star"></i>
                    SKILLS
                </h3>
                <div class="skills-container">
                    <div class="skill-column">
                        <h4>Professional Skills</h4>
                        <ul class="skill-list" id="preview-professional-skills"></ul>
                    </div>
                    <div class="skill-column">
                        <h4>Technical Skills</h4>
                        <ul class="skill-list" id="preview-technical-skills"></ul>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Update UI based on payment status
    updatePaymentUI();
}

// Initialize PayPal button
function initPayPal() {
    paypal.Buttons({
        createOrder: function(data, actions) {
            return actions.order.create({
                purchase_units: [{
                    description: "Seraty Premium Resume Download",
                    amount: {
                        currency_code: "USD",
                        value: '9.99'
                    }
                }]
            });
        },
        onApprove: function(data, actions) {
            return actions.order.capture().then(function(details) {
                // Payment completed
                paymentCompleted = true;
                localStorage.setItem('seraty_payment', 'completed');
                updatePaymentUI();
                
                // Show success message
                const paymentCard = document.querySelector('.payment-card');
                const successHTML = `
                    <div class="payment-success">
                        <i class="fas fa-check-circle"></i>
                        <h3>Payment Successful!</h3>
                        <p>Your premium access has been unlocked</p>
                        <button id="download-now" class="btn primary">
                            <i class="fas fa-download"></i> Download Resume Now
                        </button>
                    </div>
                `;
                paymentCard.innerHTML = successHTML;
                
                // Add event listener to download button
                document.getElementById('download-now').addEventListener('click', exportPDF);
            });
        },
        onError: function(err) {
            console.error('PayPal error:', err);
            alert('Payment failed. Please try again or use a different payment method.');
        }
    }).render('#paypal-button-container');
}

// Update UI based on payment status
function updatePaymentUI() {
    const exportBtn = document.getElementById('export-pdf');
    const paymentStatus = document.getElementById('payment-status');
    
    if (paymentCompleted) {
        exportBtn.classList.remove('secondary');
        exportBtn.classList.add('primary');
        paymentStatus.innerHTML = '<i class="fas fa-check-circle"></i> Premium Unlocked';
        paymentStatus.style.display = 'inline-flex';
    } else {
        exportBtn.classList.remove('primary');
        exportBtn.classList.add('secondary');
        paymentStatus.innerHTML = '<i class="fas fa-lock"></i> Premium';
        paymentStatus.style.display = 'inline-flex';
    }
}

// Set up real-time preview updates
function setupLivePreview() {
    // Personal Details
    const personalFields = [
        {id: 'full-name', target: 'preview-name'},
        {id: 'job-title', target: 'preview-title'},
        {id: 'email', target: 'preview-email span'},
        {id: 'phone', target: 'preview-phone span'},
        {id: 'location', target: 'preview-location span'},
        {id: 'website', target: 'preview-website span'},
        {id: 'linkedin', target: 'preview-linkedin span'},
        {id: 'summary', target: 'preview-summary'}
    ];
    
    personalFields.forEach(field => {
        const input = document.getElementById(field.id);
        const target = document.querySelector(`#${field.target}`);
        
        if (input && target) {
            input.addEventListener('input', function() {
                if (field.id === 'website' && this.value) {
                    target.innerHTML = this.value;
                    target.closest('.contact-item').style.display = 'flex';
                } else if (field.id === 'linkedin' && this.value) {
                    target.innerHTML = this.value;
                    target.closest('.contact-item').style.display = 'flex';
                } else if (field.id === 'summary') {
                    target.textContent = this.value;
                    target.closest('.summary-section').style.display = this.value ? 'block' : 'none';
                } else {
                    target.textContent = this.value;
                    target.closest('.contact-item').style.display = this.value ? 'flex' : 'none';
                }
            });
        }
    });

    // Work Experience
    document.getElementById('add-work').addEventListener('click', addWorkEntry);
    document.getElementById('work-entries').addEventListener('input', updateWorkPreview);
    
    // Education
    document.getElementById('add-education').addEventListener('click', addEducationEntry);
    document.getElementById('education-entries').addEventListener('input', updateEducationPreview);
    
    // Skills
    document.getElementById('professional-skills').addEventListener('input', updateSkillsPreview);
    document.getElementById('technical-skills').addEventListener('input', updateSkillsPreview);
    
    // Form navigation
    setupFormNavigation();
    
    // Initialize tabs
    updateWorkTabs();
    updateEducationTabs();

    // Set up initial entries
    document.querySelectorAll('#work-entries .entry').forEach(entry => {
        const removeBtn = entry.querySelector('.remove-entry');
        if (removeBtn) {
            removeBtn.addEventListener('click', function() {
                entry.remove();
                updateWorkPreview();
                updateWorkTabs();
            });
        }

        const currentCheckbox = entry.querySelector('.current');
        if (currentCheckbox) {
            currentCheckbox.addEventListener('change', function() {
                const endDate = entry.querySelector('.end-date');
                endDate.disabled = this.checked;
                if (this.checked) {
                    endDate.value = '';
                }
                updateWorkPreview();
            });
        }
    });

    document.querySelectorAll('#education-entries .entry').forEach(entry => {
        const removeBtn = entry.querySelector('.remove-entry');
        if (removeBtn) {
            removeBtn.addEventListener('click', function() {
                entry.remove();
                updateEducationPreview();
                updateEducationTabs();
            });
        }
    });
}

// Add work experience entry
function addWorkEntry() {
    const workEntries = document.getElementById('work-entries');
    const entryCount = workEntries.querySelectorAll('.entry').length + 1;
    
    const entry = document.createElement('div');
    entry.className = 'entry active';
    entry.innerHTML = `
        <div class="entry-header">
            <h4>Experience #${entryCount}</h4>
            <button type="button" class="btn icon remove-entry">
                <i class="fas fa-times"></i>
            </button>
        </div>
        
        <div class="form-group">
            <label>Job Title *</label>
            <input type="text" class="position" placeholder="Your Position" required>
        </div>
        
        <div class="form-group">
            <label>Company *</label>
            <input type="text" class="company" placeholder="Company Name" required>
        </div>
        
        <div class="form-row">
            <div class="form-group">
                <label>Start Date *</label>
                <input type="month" class="start-date" required>
            </div>
            <div class="form-group">
                <label>End Date</label>
                <input type="month" class="end-date">
                <div class="checkbox-group">
                    <input type="checkbox" id="current-${entryCount}" class="current">
                    <label for="current-${entryCount}">I currently work here</label>
                </div>
            </div>
        </div>
        
        <div class="form-group">
            <label>Location</label>
            <input type="text" class="job-location" placeholder="City, Country">
        </div>
        
        <div class="form-group">
            <label>Description *</label>
            <textarea class="description" placeholder="Describe your responsibilities and achievements..." required></textarea>
        </div>
    `;
    workEntries.appendChild(entry);
    
    // Add event listener to remove button
    entry.querySelector('.remove-entry').addEventListener('click', () => {
        entry.remove();
        updateWorkPreview();
        updateWorkTabs();
    });
    
    // Add current job toggle
    const currentCheckbox = entry.querySelector('.current');
    currentCheckbox.addEventListener('change', function() {
        const endDate = entry.querySelector('.end-date');
        endDate.disabled = this.checked;
        if (this.checked) {
            endDate.value = '';
        }
        updateWorkPreview();
    });
    
    // Add input listeners to new fields
    const inputs = entry.querySelectorAll('input, textarea');
    inputs.forEach(input => {
        input.addEventListener('input', updateWorkPreview);
        input.addEventListener('input', updateWorkTabs);
    });
    
    // Activate this new entry
    document.querySelectorAll('#work-entries .entry').forEach(e => e.classList.remove('active'));
    entry.classList.add('active');
    
    updateWorkPreview();
    updateWorkTabs();
}

// Update work tabs
function updateWorkTabs() {
    const tabsContainer = document.getElementById('work-tabs');
    tabsContainer.innerHTML = '';
    
    const entries = document.querySelectorAll('#work-entries .entry');
    
    entries.forEach((entry, index) => {
        const company = entry.querySelector('.company').value || 'Company';
        const position = entry.querySelector('.position').value || 'Position';
        
        const tab = document.createElement('div');
        tab.className = `tab ${entry.classList.contains('active') ? 'active' : ''}`;
        tab.textContent = `${company} - ${position}`;
        
        if (tab.textContent.length > 30) {
            tab.textContent = tab.textContent.substring(0, 27) + '...';
        }
        
        tab.addEventListener('click', () => {
            // Show this entry
            document.querySelectorAll('#work-entries .entry').forEach(e => e.classList.remove('active'));
            entry.classList.add('active');
            
            // Update active tab
            document.querySelectorAll('#work-tabs .tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
        });
        
        tabsContainer.appendChild(tab);
    });
}

// Update work preview section
function updateWorkPreview() {
    const previewWork = document.getElementById('preview-work');
    previewWork.innerHTML = '';
    
    const entries = document.querySelectorAll('#work-entries .entry');
    
    if (entries.length === 0) {
        const workSection = document.querySelector('.work-section');
        if (workSection) workSection.style.display = 'none';
        return;
    }
    
    document.querySelector('.work-section').style.display = 'block';
    
    entries.forEach(entry => {
        const position = entry.querySelector('.position').value;
        const company = entry.querySelector('.company').value;
        const startDate = entry.querySelector('.start-date').value;
        const endDate = entry.querySelector('.end-date').value;
        const isCurrent = entry.querySelector('.current').checked;
        const location = entry.querySelector('.job-location').value;
        const description = entry.querySelector('.description').value;
        
        if (position || company || startDate || description) {
            const dateRange = startDate ? 
                `${formatDate(startDate)} - ${isCurrent ? 'Present' : formatDate(endDate)}` : '';
            
            const entryHtml = `
                <div class="job-entry">
                    <div class="entry-title">
                        <div class="entry-name">${position || 'Position'}</div>
                        <div class="entry-date">${dateRange}</div>
                    </div>
                    <div class="entry-subtitle">${company ? company : ''}${location ? ` • ${location}` : ''}</div>
                    <p class="entry-description">${description || ''}</p>
                </div>
            `;
            previewWork.innerHTML += entryHtml;
        }
    });
}

// Add education entry
function addEducationEntry() {
    const educationEntries = document.getElementById('education-entries');
    const entryCount = educationEntries.querySelectorAll('.entry').length + 1;
    
    const entry = document.createElement('div');
    entry.className = 'entry active';
    entry.innerHTML = `
        <div class="entry-header">
            <h4>Education #${entryCount}</h4>
            <button type="button" class="btn icon remove-entry">
                <i class="fas fa-times"></i>
            </button>
        </div>
        
        <div class="form-group">
            <label>Degree / Program *</label>
            <input type="text" class="degree" placeholder="Degree Earned" required>
        </div>
        
        <div class="form-group">
            <label>Institution *</label>
            <input type="text" class="institution" placeholder="University Name" required>
        </div>
        
        <div class="form-row">
            <div class="form-group">
                <label>Start Date</label>
                <input type="month" class="ed-start-date">
            </div>
            <div class="form-group">
                <label>End Date (or expected)</label>
                <input type="month" class="ed-end-date">
            </div>
        </div>
        
        <div class="form-group">
            <label>Location</label>
            <input type="text" class="ed-location" placeholder="City, Country">
        </div>
        
        <div class="form-group">
            <label>Description</label>
            <textarea class="ed-description" placeholder="Relevant coursework, achievements..."></textarea>
        </div>
    `;
    educationEntries.appendChild(entry);
    
    // Add event listener to remove button
    entry.querySelector('.remove-entry').addEventListener('click', () => {
        entry.remove();
        updateEducationPreview();
        updateEducationTabs();
    });
    
    // Add input listeners to new fields
    const inputs = entry.querySelectorAll('input, textarea');
    inputs.forEach(input => {
        input.addEventListener('input', updateEducationPreview);
        input.addEventListener('input', updateEducationTabs);
    });
    
    // Activate this new entry
    document.querySelectorAll('#education-entries .entry').forEach(e => e.classList.remove('active'));
    entry.classList.add('active');
    
    updateEducationPreview();
    updateEducationTabs();
}

// Update education tabs
function updateEducationTabs() {
    const tabsContainer = document.getElementById('education-tabs');
    tabsContainer.innerHTML = '';
    
    const entries = document.querySelectorAll('#education-entries .entry');
    
    entries.forEach((entry, index) => {
        const institution = entry.querySelector('.institution').value || 'Institution';
        const degree = entry.querySelector('.degree').value || 'Degree';
        
        const tab = document.createElement('div');
        tab.className = `tab ${entry.classList.contains('active') ? 'active' : ''}`;
        tab.textContent = `${institution} - ${degree}`;
        
        if (tab.textContent.length > 30) {
            tab.textContent = tab.textContent.substring(0, 27) + '...';
        }
        
        tab.addEventListener('click', () => {
            // Show this entry
            document.querySelectorAll('#education-entries .entry').forEach(e => e.classList.remove('active'));
            entry.classList.add('active');
            
            // Update active tab
            document.querySelectorAll('#education-tabs .tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
        });
        
        tabsContainer.appendChild(tab);
    });
}

// Update education preview section
function updateEducationPreview() {
    const previewEducation = document.getElementById('preview-education');
    previewEducation.innerHTML = '';
    
    const entries = document.querySelectorAll('#education-entries .entry');
    
    if (entries.length === 0) {
        const educationSection = document.querySelector('.education-section');
        if (educationSection) educationSection.style.display = 'none';
        return;
    }
    
    document.querySelector('.education-section').style.display = 'block';
    
    entries.forEach(entry => {
        const degree = entry.querySelector('.degree').value;
        const institution = entry.querySelector('.institution').value;
        const startDate = entry.querySelector('.ed-start-date').value;
        const endDate = entry.querySelector('.ed-end-date').value;
        const location = entry.querySelector('.ed-location').value;
        const description = entry.querySelector('.ed-description').value;
        
        if (degree || institution || startDate || description) {
            const dateRange = startDate ? 
                `${formatDate(startDate)} - ${endDate ? formatDate(endDate) : 'Present'}` : '';
            
            const entryHtml = `
                <div class="education-entry">
                    <div class="entry-title">
                        <div class="entry-name">${degree || 'Degree'}</div>
                        <div class="entry-date">${dateRange}</div>
                    </div>
                    <div class="entry-subtitle">${institution ? institution : ''}${location ? ` • ${location}` : ''}</div>
                    <p class="entry-description">${description || ''}</p>
                </div>
            `;
            previewEducation.innerHTML += entryHtml;
        }
    });
}

// Update skills preview
function updateSkillsPreview() {
    const professionalSkills = document.getElementById('professional-skills').value;
    const technicalSkills = document.getElementById('technical-skills').value;
    const professionalList = document.getElementById('preview-professional-skills');
    const technicalList = document.getElementById('preview-technical-skills');
    
    professionalList.innerHTML = '';
    technicalList.innerHTML = '';
    
    if (!professionalSkills && !technicalSkills) {
        const skillsSection = document.querySelector('.skills-section');
        if (skillsSection) skillsSection.style.display = 'none';
        return;
    }
    
    document.querySelector('.skills-section').style.display = 'block';
    
    if (professionalSkills) {
        professionalSkills.split('\n').forEach(skill => {
            if (skill.trim()) {
                professionalList.innerHTML += `<li>${skill.trim()}</li>`;
            }
        });
    }
    
    if (technicalSkills) {
        technicalSkills.split('\n').forEach(skill => {
            if (skill.trim()) {
                technicalList.innerHTML += `<li>${skill.trim()}</li>`;
            }
        });
    }
}

// Set up form navigation
function setupFormNavigation() {
    const sections = document.querySelectorAll('.form-section');
    const prevBtn = document.getElementById('prev-section');
    const nextBtn = document.getElementById('next-section');
    let currentSection = 0;
    
    // Show first section
    showSection(currentSection);
    
    // Next button click
    nextBtn.addEventListener('click', () => {
        if (currentSection < sections.length - 1) {
            currentSection++;
            showSection(currentSection);
            // Scroll to top of form
            document.querySelector('.form-column').scrollTop = 0;
        }
    });
    
    // Previous button click
    prevBtn.addEventListener('click', () => {
        if (currentSection > 0) {
            currentSection--;
            showSection(currentSection);
            // Scroll to top of form
            document.querySelector('.form-column').scrollTop = 0;
        }
    });
}

// Show specific section
function showSection(index) {
    document.querySelectorAll('.form-section').forEach((section, i) => {
        section.classList.toggle('active', i === index);
    });
    
    // Update button visibility
    document.getElementById('prev-section').style.display = index === 0 ? 'none' : 'block';
    document.getElementById('next-section').textContent = index === document.querySelectorAll('.form-section').length - 1 ? 'Finish' : 'Next';
}

// Format date for display (YYYY-MM to MMM YYYY)
function formatDate(dateString) {
    if (!dateString) return '';
    
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

// PDF Export functionality
document.getElementById('export-pdf').addEventListener('click', exportPDF);

async function exportPDF() {
    if (!paymentCompleted) {
        alert('Please complete payment to download your resume.');
        document.querySelector('.payment-section').scrollIntoView({
            behavior: 'smooth'
        });
        return;
    }
    
    const exportButton = document.getElementById('export-pdf');
    exportButton.disabled = true;
    exportButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Generating PDF...';
    
    try {
        const element = document.getElementById('cv-preview');
        const opt = {
            margin: 0,
            filename: 'seraty-resume.pdf',
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2, useCORS: true, logging: false, backgroundColor: '#ffffff' },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
        };
        
        // Use html2pdf from the global namespace
        await html2pdf().set(opt).from(element).save();
    } catch (error) {
        console.error('Error generating PDF:', error);
        alert('Error generating PDF. Please try again.');
    } finally {
        exportButton.disabled = false;
        exportButton.innerHTML = '<i class="fas fa-download"></i> Export PDF';
    }
}

// Initialize application
document.addEventListener('DOMContentLoaded', () => {
    initPreview();
    setupLivePreview();
    initPayPal(); // Initialize PayPal
    
    // Initialize section visibility
    document.querySelector('.summary-section').style.display = 'none';
    document.querySelector('.work-section').style.display = 'none';
    document.querySelector('.education-section').style.display = 'none';
    document.querySelector('.skills-section').style.display = 'none';
    
    // Hide contact items initially
    document.querySelectorAll('.contact-item').forEach(item => {
        item.style.display = 'none';
    });
    
    // Trigger initial preview updates
    updateWorkPreview();
    updateEducationPreview();
    updateSkillsPreview();
});