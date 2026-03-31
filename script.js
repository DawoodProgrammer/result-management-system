// ========================================
// GLOBAL VARIABLES & CONSTANTS
// ========================================

const STORAGE_KEY = 'studentResults';
const PASS_PERCENTAGE = 40;

// Ensure DOM is fully loaded before initializing
document.addEventListener('DOMContentLoaded', function() {
    // Initialize teacher portal if on teacher page
    if (document.getElementById('classSelect')) {
        initializeTeacherPortal();
    }
    
    // Initialize student portal if on student page
    if (document.getElementById('searchForm')) {
        initializeStudentPortal();
    }
});

// Subject configuration for different classes
const SUBJECTS_CONFIG = {
    // Primary Level (Class 1-5)
    '1': ['English', 'Urdu', 'Mathematics', 'General Science', 'Islamiat', 'Social Studies'],
    '2': ['English', 'Urdu', 'Mathematics', 'General Science', 'Islamiat', 'Social Studies'],
    '3': ['English', 'Urdu', 'Mathematics', 'General Science', 'Islamiat', 'Social Studies'],
    '4': ['English', 'Urdu', 'Mathematics', 'General Science', 'Islamiat', 'Social Studies'],
    '5': ['English', 'Urdu', 'Mathematics', 'General Science', 'Islamiat', 'Social Studies'],
    // Middle Level (Class 6-8)
    '6': ['English', 'Urdu', 'Mathematics', 'General Science', 'Computer Science', 'Islamiat', 'Pakistan Studies'],
    '7': ['English', 'Urdu', 'Mathematics', 'General Science', 'Computer Science', 'Islamiat', 'Pakistan Studies'],
    '8': ['English', 'Urdu', 'Mathematics', 'General Science', 'Computer Science', 'Islamiat', 'Pakistan Studies'],
    // Secondary Level (Class 9-10)
    '9': {
        'science': {
            'biology': ['English', 'Urdu', 'Mathematics', 'Physics', 'Chemistry', 'Biology', 'Islamiat', 'Pakistan Studies'],
            'computer': ['English', 'Urdu', 'Mathematics', 'Physics', 'Chemistry', 'Computer Science', 'Islamiat', 'Pakistan Studies']
        },
        'arts': ['English', 'Urdu', 'General Mathematics', 'General Science', 'Islamiat', 'Pakistan Studies', 'Education', 'Civics']
    },
    '10': {
        'science': {
            'biology': ['English', 'Urdu', 'Mathematics', 'Physics', 'Chemistry', 'Biology', 'Islamiat', 'Pakistan Studies'],
            'computer': ['English', 'Urdu', 'Mathematics', 'Physics', 'Chemistry', 'Computer Science', 'Islamiat', 'Pakistan Studies']
        },
        'arts': ['English', 'Urdu', 'General Mathematics', 'General Science', 'Islamiat', 'Pakistan Studies', 'Education', 'Civics']
    }
};

// Terms configuration
const TERMS_CONFIG = {
    '1': ['1st Term', '2nd Term', 'Final Term'],
    '2': ['1st Term', '2nd Term', 'Final Term'],
    '3': ['1st Term', '2nd Term', 'Final Term'],
    '4': ['1st Term', '2nd Term', 'Final Term'],
    '5': ['1st Term', '2nd Term', 'Final Term'],
    '6': ['1st Term', '2nd Term', 'Final Term'],
    '7': ['1st Term', '2nd Term', 'Final Term'],
    '8': ['1st Term', '2nd Term', 'Final Term'],
    '9': ['Mid-Term'],
    '10': ['Mid-Term']
};

// ========================================
// UTILITY FUNCTIONS
// ========================================

// Load results from localStorage
function loadResults() {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
}

// Save results to localStorage
function saveResults(results) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(results));
}

// Generate unique ID
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Calculate grade based on percentage
function calculateGrade(percentage) {
    if (percentage >= 80) return 'A+';
    if (percentage >= 70) return 'A';
    if (percentage >= 60) return 'B';
    if (percentage >= 50) return 'C';
    if (percentage >= 40) return 'D';
    return 'F';
}

// Show alert message
function showAlert(message, type = 'success') {
    const alertContainer = document.getElementById('alertContainer');
    if (!alertContainer) return;

    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type} alert-dismissible fade show`;
    alertDiv.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;

    alertContainer.innerHTML = '';
    alertContainer.appendChild(alertDiv);

    // Auto-dismiss after 5 seconds
    setTimeout(() => {
        alertDiv.remove();
    }, 5000);
}

// ========================================
// TEACHER PORTAL FUNCTIONS
// ========================================

// Initialize teacher portal
function initializeTeacherPortal() {
    const classSelect = document.getElementById('classSelect');
    const addResultForm = document.getElementById('addResultForm');

    if (classSelect) {
        classSelect.addEventListener('change', handleClassChange);
    }

    if (addResultForm) {
        addResultForm.addEventListener('submit', handleAddResult);
    }

    // Load statistics
    updateStatistics();
    loadResultsTable();
}

// Handle class selection change
function handleClassChange() {
    const selectedClass = document.getElementById('classSelect').value;
    const termSelect = document.getElementById('termSelect');
    const groupSection = document.getElementById('groupSection');
    const scienceOptions = document.getElementById('scienceOptions');

    if (!selectedClass) {
        termSelect.disabled = true;
        termSelect.innerHTML = '<option value="">Select Term</option>';
        groupSection.style.display = 'none';
        scienceOptions.style.display = 'none';
        document.getElementById('subjectsContainer').innerHTML = '';
        return;
    }

    // Enable and populate terms
    termSelect.disabled = false;
    termSelect.innerHTML = '<option value="">Select Term</option>';
    TERMS_CONFIG[selectedClass].forEach(term => {
        const option = document.createElement('option');
        option.value = term;
        option.textContent = term;
        termSelect.appendChild(option);
    });

    // Show/hide group selection for classes 9-10
    if (selectedClass === '9' || selectedClass === '10') {
        groupSection.style.display = 'block';
        document.getElementById('groupSelect').addEventListener('change', handleGroupChange);
    } else {
        groupSection.style.display = 'none';
        scienceOptions.style.display = 'none';
        loadSubjects(selectedClass);
    }
}

// Handle group selection change
function handleGroupChange() {
    const selectedClass = document.getElementById('classSelect').value;
    const selectedGroup = document.getElementById('groupSelect').value;
    const scienceOptions = document.getElementById('scienceOptions');

    if (selectedGroup === 'science') {
        scienceOptions.style.display = 'block';
        // Load subjects based on science sub-group selection
        document.querySelectorAll('input[name="scienceSubject"]').forEach(radio => {
            radio.addEventListener('change', () => {
                loadSubjects(selectedClass, selectedGroup, radio.value);
            });
        });
        // Load default (biology) subjects
        loadSubjects(selectedClass, selectedGroup, 'biology');
    } else if (selectedGroup === 'arts') {
        scienceOptions.style.display = 'none';
        loadSubjects(selectedClass, selectedGroup);
    } else {
        scienceOptions.style.display = 'none';
        document.getElementById('subjectsContainer').innerHTML = '';
    }
}

// Load subjects based on class and group
function loadSubjects(classNum, group = null, scienceSubGroup = 'biology') {
    const container = document.getElementById('subjectsContainer');
    if (!container) return;

    container.innerHTML = '';

    let subjects = [];
    if (classNum === '9' || classNum === '10') {
        if (group === 'science') {
            subjects = SUBJECTS_CONFIG[classNum].science[scienceSubGroup];
        } else if (group === 'arts') {
            subjects = SUBJECTS_CONFIG[classNum].arts;
        }
    } else {
        subjects = SUBJECTS_CONFIG[classNum];
    }

    subjects.forEach(subject => {
        const div = document.createElement('div');
        div.className = 'col-md-6';
        div.innerHTML = `
            <label for="${subject.replace(/\s/g, '')}" class="form-label">${subject}</label>
            <input type="number" class="form-control" id="${subject.replace(/\s/g, '')}" 
                   name="${subject}" min="0" max="100" required 
                   placeholder="Enter marks (0-100)">
        `;
        container.appendChild(div);
    });
}

// Handle add result form submission
function handleAddResult(event) {
    event.preventDefault();

    const formData = new FormData(event.target);
    const studentName = document.getElementById('studentName').value;
    const rollNumber = document.getElementById('rollNumber').value;
    const selectedClass = document.getElementById('classSelect').value;
    const term = document.getElementById('termSelect').value;
    const group = document.getElementById('groupSelect').value;
    const scienceSubGroup = document.querySelector('input[name="scienceSubject"]:checked')?.value;

    // Get subjects for this configuration
    let subjects = [];
    if (selectedClass === '9' || selectedClass === '10') {
        if (group === 'science') {
            subjects = SUBJECTS_CONFIG[selectedClass].science[scienceSubGroup];
        } else if (group === 'arts') {
            subjects = SUBJECTS_CONFIG[selectedClass].arts;
        }
    } else {
        subjects = SUBJECTS_CONFIG[selectedClass];
    }

    // Collect marks
    const marks = {};
    let totalObtained = 0;
    let totalMaximum = 0;

    subjects.forEach(subject => {
        const mark = parseInt(formData.get(subject)) || 0;
        marks[subject] = {
            obtained: mark,
            total: 100
        };
        totalObtained += mark;
        totalMaximum += 100;
    });

    const percentage = (totalObtained / totalMaximum) * 100;
    const grade = calculateGrade(percentage);
    const status = percentage >= PASS_PERCENTAGE ? 'Pass' : 'Fail';

    // Create result object
    const result = {
        id: generateId(),
        studentName,
        rollNumber,
        class: selectedClass,
        term,
        group: group || null,
        scienceSubGroup: scienceSubGroup || null,
        marks,
        totalObtained,
        totalMaximum,
        percentage: percentage.toFixed(2),
        grade,
        status,
        dateAdded: new Date().toISOString()
    };

    // Check for duplicate
    const results = loadResults();
    const duplicate = results.find(r => 
        r.rollNumber === rollNumber && 
        r.class === selectedClass && 
        r.term === term
    );

    if (duplicate) {
        showAlert('A result already exists for this student in this term!', 'danger');
        return;
    }

    // Save result
    results.push(result);
    saveResults(results);

    showAlert('Result added successfully!', 'success');
    event.target.reset();
    document.getElementById('subjectsContainer').innerHTML = '';
    document.getElementById('termSelect').disabled = true;

    // Refresh tables and statistics
    loadResultsTable();
    updateStatistics();
}

// Load results table
function loadResultsTable() {
    const tbody = document.getElementById('resultsTableBody');
    const noResultsMessage = document.getElementById('noResultsMessage');
    if (!tbody) return;

    const results = loadResults();

    if (results.length === 0) {
        tbody.innerHTML = '';
        if (noResultsMessage) noResultsMessage.style.display = 'block';
        return;
    }

    if (noResultsMessage) noResultsMessage.style.display = 'none';

    tbody.innerHTML = results.map(result => `
        <tr>
            <td>${result.rollNumber}</td>
            <td>${result.studentName}</td>
            <td>Class ${result.class}</td>
            <td>${result.term}</td>
            <td>${result.percentage}%</td>
            <td>
                <span class="badge bg-${result.status === 'Pass' ? 'success' : 'danger'}">
                    ${result.status}
                </span>
            </td>
            <td>
                <button class="btn btn-sm btn-primary" onclick="editResult('${result.id}')">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-danger" onclick="deleteResult('${result.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

// Filter results
function filterResults() {
    const filterClass = document.getElementById('filterClass').value;
    const searchTerm = document.getElementById('searchStudent').value.toLowerCase();
    const tbody = document.getElementById('resultsTableBody');

    const results = loadResults();
    let filtered = results;

    if (filterClass) {
        filtered = filtered.filter(r => r.class === filterClass);
    }

    if (searchTerm) {
        filtered = filtered.filter(r => 
            r.studentName.toLowerCase().includes(searchTerm) ||
            r.rollNumber.toLowerCase().includes(searchTerm)
        );
    }

    tbody.innerHTML = filtered.map(result => `
        <tr>
            <td>${result.rollNumber}</td>
            <td>${result.studentName}</td>
            <td>Class ${result.class}</td>
            <td>${result.term}</td>
            <td>${result.percentage}%</td>
            <td>
                <span class="badge bg-${result.status === 'Pass' ? 'success' : 'danger'}">
                    ${result.status}
                </span>
            </td>
            <td>
                <button class="btn btn-sm btn-primary" onclick="editResult('${result.id}')">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-danger" onclick="deleteResult('${result.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');

    if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center">No results found</td></tr>';
    }
}

// Edit result
function editResult(id) {
    const results = loadResults();
    const result = results.find(r => r.id === id);
    if (!result) return;

    const modal = new bootstrap.Modal(document.getElementById('editModal'));
    const form = document.getElementById('editResultForm');

    // Get subjects for this result
    let subjects = Object.keys(result.marks);

    form.innerHTML = `
        <input type="hidden" id="editResultId" value="${result.id}">
        <div class="row g-3">
            <div class="col-md-6">
                <label class="form-label">Student Name</label>
                <input type="text" class="form-control" id="editStudentName" value="${result.studentName}" required>
            </div>
            <div class="col-md-6">
                <label class="form-label">Roll Number</label>
                <input type="text" class="form-control" value="${result.rollNumber}" disabled>
            </div>
            <div class="col-md-6">
                <label class="form-label">Class</label>
                <input type="text" class="form-control" value="Class ${result.class}" disabled>
            </div>
            <div class="col-md-6">
                <label class="form-label">Term</label>
                <input type="text" class="form-control" value="${result.term}" disabled>
            </div>
        </div>
        <hr>
        <h6>Subject Marks</h6>
        <div class="row g-3">
            ${subjects.map(subject => `
                <div class="col-md-6">
                    <label class="form-label">${subject}</label>
                    <input type="number" class="form-control" id="edit_${subject.replace(/\s/g, '')}" 
                           value="${result.marks[subject].obtained}" min="0" max="100" required>
                </div>
            `).join('')}
        </div>
    `;

    modal.show();
}

// Update result
function updateResult() {
    const id = document.getElementById('editResultId').value;
    const results = loadResults();
    const resultIndex = results.findIndex(r => r.id === id);

    if (resultIndex === -1) return;

    const result = results[resultIndex];
    result.studentName = document.getElementById('editStudentName').value;

    // Update marks
    let totalObtained = 0;
    let totalMaximum = 0;

    Object.keys(result.marks).forEach(subject => {
        const mark = parseInt(document.getElementById(`edit_${subject.replace(/\s/g, '')}`).value) || 0;
        result.marks[subject].obtained = mark;
        totalObtained += mark;
        totalMaximum += 100;
    });

    result.totalObtained = totalObtained;
    result.totalMaximum = totalMaximum;
    result.percentage = ((totalObtained / totalMaximum) * 100).toFixed(2);
    result.grade = calculateGrade(result.percentage);
    result.status = result.percentage >= PASS_PERCENTAGE ? 'Pass' : 'Fail';

    saveResults(results);
    showAlert('Result updated successfully!', 'success');

    // Close modal and refresh
    bootstrap.Modal.getInstance(document.getElementById('editModal')).hide();
    loadResultsTable();
    updateStatistics();
}

// Delete result
function deleteResult(id) {
    if (!confirm('Are you sure you want to delete this result?')) return;

    const results = loadResults();
    const filtered = results.filter(r => r.id !== id);
    saveResults(filtered);

    showAlert('Result deleted successfully!', 'success');
    loadResultsTable();
    updateStatistics();
}

// Update statistics
function updateStatistics() {
    const results = loadResults();
    const totalStudents = results.length;
    const passedStudents = results.filter(r => r.status === 'Pass').length;
    const failedStudents = results.filter(r => r.status === 'Fail').length;
    const passPercentage = totalStudents > 0 ? ((passedStudents / totalStudents) * 100).toFixed(1) : 0;

    // Update summary cards
    const totalStudentsEl = document.getElementById('totalStudents');
    const passedStudentsEl = document.getElementById('passedStudents');
    const failedStudentsEl = document.getElementById('failedStudents');
    const passPercentageEl = document.getElementById('passPercentage');

    if (totalStudentsEl) totalStudentsEl.textContent = totalStudents;
    if (passedStudentsEl) passedStudentsEl.textContent = passedStudents;
    if (failedStudentsEl) failedStudentsEl.textContent = failedStudents;
    if (passPercentageEl) passPercentageEl.textContent = `${passPercentage}%`;

    // Update class-wise statistics
    updateClassStats();
}

// Update class-wise statistics
function updateClassStats() {
    const tbody = document.getElementById('classStatsBody');
    if (!tbody) return;

    const results = loadResults();
    const classStats = {};

    // Initialize stats for all classes
    for (let i = 1; i <= 10; i++) {
        classStats[i] = {
            total: 0,
            passed: 0,
            failed: 0,
            totalPercentage: 0
        };
    }

    // Calculate stats
    results.forEach(result => {
        const classNum = parseInt(result.class);
        classStats[classNum].total++;
        if (result.status === 'Pass') {
            classStats[classNum].passed++;
        } else {
            classStats[classNum].failed++;
        }
        classStats[classNum].totalPercentage += parseFloat(result.percentage);
    });

    // Display stats
    tbody.innerHTML = Object.entries(classStats)
        .filter(([_, stats]) => stats.total > 0)
        .map(([classNum, stats]) => {
            const avgPercentage = (stats.totalPercentage / stats.total).toFixed(1);
            return `
                <tr>
                    <td>Class ${classNum}</td>
                    <td>${stats.total}</td>
                    <td>${stats.passed}</td>
                    <td>${stats.failed}</td>
                    <td>${avgPercentage}%</td>
                </tr>
            `;
        }).join('');

    if (tbody.innerHTML === '') {
        tbody.innerHTML = '<tr><td colspan="5" class="text-center">No data available</td></tr>';
    }
}

// Reset form
function resetForm() {
    document.getElementById('addResultForm').reset();
    document.getElementById('subjectsContainer').innerHTML = '';
    document.getElementById('termSelect').disabled = true;
    document.getElementById('groupSection').style.display = 'none';
    document.getElementById('scienceOptions').style.display = 'none';
}

// ========================================
// STUDENT PORTAL FUNCTIONS
// ========================================

// Initialize student portal
function initializeStudentPortal() {
    const searchForm = document.getElementById('searchForm');
    if (searchForm) {
        searchForm.addEventListener('submit', handleStudentSearch);
    }
}

// Handle student search
function handleStudentSearch(event) {
    event.preventDefault();

    const rollNo = document.getElementById('rollNo').value;
    const studentClass = document.getElementById('studentClass').value;

    const results = loadResults();
    const studentResults = results.filter(r => 
        r.rollNumber === rollNo && r.class === studentClass
    );

    if (studentResults.length === 0) {
        showAlert('No results found for the given roll number and class!', 'warning');
        document.getElementById('resultSection').style.display = 'none';
        return;
    }

    // Display the most recent result
    const result = studentResults[studentResults.length - 1];
    displayStudentResult(result);
}

// Display student result
function displayStudentResult(result) {
    document.getElementById('resultSection').style.display = 'block';

    // Student information
    document.getElementById('studentName').textContent = result.studentName;
    document.getElementById('studentRoll').textContent = result.rollNumber;
    document.getElementById('studentClassDisplay').textContent = `Class ${result.class}`;
    document.getElementById('studentTerm').textContent = result.term;

    // Show group if applicable
    if (result.group) {
        document.getElementById('groupDisplay').style.display = 'block';
        let groupText = result.group === 'science' ? 'Science' : 'Arts';
        if (result.group === 'science' && result.scienceSubGroup) {
            groupText += ` (${result.scienceSubGroup === 'biology' ? 'Biology' : 'Computer Science'})`;
        }
        document.getElementById('studentGroup').textContent = groupText;
    } else {
        document.getElementById('groupDisplay').style.display = 'none';
    }

    // Marks table
    const tbody = document.getElementById('marksTableBody');
    tbody.innerHTML = Object.entries(result.marks).map(([subject, marks]) => {
        const percentage = (marks.obtained / marks.total) * 100;
        const grade = calculateGrade(percentage);
        return `
            <tr>
                <td>${subject}</td>
                <td>${marks.obtained}</td>
                <td>${marks.total}</td>
                <td>${percentage.toFixed(1)}%</td>
                <td>${grade}</td>
            </tr>
        `;
    }).join('');

    // Totals
    document.getElementById('totalObtained').textContent = result.totalObtained;
    document.getElementById('totalMarks').textContent = result.totalMaximum;
    document.getElementById('totalPercentage').textContent = `${result.percentage}%`;
    document.getElementById('overallGrade').textContent = result.grade;

    // Summary
    document.getElementById('finalPercentage').textContent = `${result.percentage}%`;
    document.getElementById('finalGrade').textContent = result.grade;
    
    const statusEl = document.getElementById('resultStatus');
    statusEl.textContent = result.status;
    statusEl.className = result.status === 'Pass' ? 'text-success' : 'text-danger';

    // Store current result for PDF generation
    window.currentResult = result;
}



// Download result as PDF
function downloadPDF() {
    if (!window.currentResult) {
        showAlert('No result to download!', 'danger');
        return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const result = window.currentResult;

    // Header
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text('STUDENT RESULT CERTIFICATE', 105, 20, { align: 'center' });

    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text('Result Management System', 105, 30, { align: 'center' });

    // Student Information
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Student Information', 20, 50);

    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.text(`Name: ${result.studentName}`, 20, 60);
    doc.text(`Roll Number: ${result.rollNumber}`, 20, 67);
    doc.text(`Class: ${result.class}`, 20, 74);
    doc.text(`Term: ${result.term}`, 20, 81);

    if (result.group) {
        let groupText = result.group === 'science' ? 'Science' : 'Arts';
        if (result.group === 'science' && result.scienceSubGroup) {
            groupText += ` (${result.scienceSubGroup === 'biology' ? 'Biology' : 'Computer Science'})`;
        }
        doc.text(`Group: ${groupText}`, 20, 88);
    }

    // Subject Marks Table
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Subject-wise Marks', 20, 105);

    // Table headers
    const tableData = [];
    Object.entries(result.marks).forEach(([subject, marks]) => {
        const percentage = (marks.obtained / marks.total) * 100;
        const grade = calculateGrade(percentage);
        tableData.push([subject, marks.obtained.toString(), marks.total.toString(), `${percentage.toFixed(1)}%`, grade]);
    });

    // Add total row
    tableData.push([
        'TOTAL',
        result.totalObtained.toString(),
        result.totalMaximum.toString(),
        `${result.percentage}%`,
        result.grade
    ]);

    // Create table
    doc.autoTable({
        startY: 110,
        head: [['Subject', 'Obtained', 'Total', 'Percentage', 'Grade']],
        body: tableData,
        theme: 'grid',
        headStyles: { fillColor: [13, 110, 253] },
        footStyles: { fontStyle: 'bold' }
    });

    // Result Summary
    const finalY = doc.lastAutoTable.finalY + 20;
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Result Summary', 20, finalY);

    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.text(`Overall Percentage: ${result.percentage}%`, 20, finalY + 10);
    doc.text(`Overall Grade: ${result.grade}`, 20, finalY + 17);
    
    doc.setFont('helvetica', 'bold');
    const statusColor = result.status === 'Pass' ? [0, 128, 0] : [255, 0, 0];
    doc.setTextColor(...statusColor);
    doc.text(`Status: ${result.status}`, 20, finalY + 24);

    // Footer
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'italic');
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 105, 280, { align: 'center' });

    // Save PDF
    doc.save(`Resultof_${result.studentName}_Class${result.class}.pdf`);
}

// ========================================
// INITIALIZATION
// ========================================

document.addEventListener('DOMContentLoaded', function() {
    // Check which page we're on and initialize accordingly
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';

    if (currentPage === 'teacher.html') {
        initializeTeacherPortal();
    } else if (currentPage === 'student.html') {
        initializeStudentPortal();
    }

    // Initialize tooltips if Bootstrap is available
    if (typeof bootstrap !== 'undefined') {
        const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
        tooltipTriggerList.map(function (tooltipTriggerEl) {
            return new bootstrap.Tooltip(tooltipTriggerEl);
        });
    }
});