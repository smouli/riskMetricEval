/**
 * Automated Test Suite for Risk Metric Evaluation Platform
 * 
 * This test suite evaluates the platform by:
 * 1. Testing prompt generation for categories/subcategories
 * 2. Testing document analysis with known test documents
 * 3. Validating extracted values against expected results
 * 4. Testing scoring accuracy
 */

// Test configuration
const TEST_CONFIG = {
    industry: 'itservices',
    testDocuments: [
        {
            name: 'test-document-1.txt',
            content: `Financial Due Diligence Report
Company: Example Corp
Date: 2024

FINANCIAL METRICS:
- Revenue from top 5 clients: 45%
- Client Attrition Rate: 8%
- Average Contract Duration: 2.5 years

SERVICE DELIVERY:
- SLA Compliance Rate: 92%
- Project Delay Rate: 15%
- Customer Satisfaction Score: 4.2/5

TALENT MANAGEMENT:
- Annual Attrition Rate: 18%
- Skill Gap Index: 8%
- Training Investment: $1,500 per employee

DATA SECURITY:
- Security Certifications: All current (ISO 27001, SOC 2)
- Data Breach History: 1 incident in past 3 years
- Security Audit Frequency: Quarterly

FINANCIAL STABILITY:
- DSO (Days Sales Outstanding): 55 days
- Contract Renewal Rate: 78%
- Debt-to-Equity Ratio: 0.8
- Adjusted EBITDA: $8M
- EBITDA Margin: 15%

REGULATORY COMPLIANCE:
- GDPR Compliance: Full compliance
- Audit Findings: 2 critical issues found`,
            expectedValues: {
                'Client Concentration': {
                    'Top 5 Client Revenue %': 45,
                    'Client Attrition Rate': 8,
                    'Contract Duration': 2.5
                },
                'Service Delivery Quality': {
                    'SLA Compliance Rate': 92,
                    'Project Delay Rate': 15,
                    'Customer Satisfaction': 4.2
                },
                'Talent Management': {
                    'Annual Attrition Rate': 18,
                    'Skill Gap Index': 8,
                    'Training Investment': 1500
                },
                'Data Security': {
                    'Security Certifications': 'All current',
                    'Data Breach History': 1,
                    'Security Audit Frequency': 'Quarterly'
                },
                'Financial Stability': {
                    'DSO (Days Sales Outstanding)': 55,
                    'Contract Renewal Rate': 78,
                    'Debt-to-Equity Ratio': 0.8,
                    'Adjusted EBITDA': 8000000,
                    'EBITDA Margin': 15
                },
                'Regulatory Compliance': {
                    'GDPR Compliance': 'Full compliance',
                    'Audit Findings': 2
                }
            }
        },
        {
            name: 'test-document-2.txt',
            content: `Risk Assessment Report
High Risk Indicators:
- Top 5 Client Revenue: 75% (very concentrated)
- Client Attrition: 20% (high)
- SLA Compliance: 80% (below threshold)
- Data Breaches: 3 incidents
- DSO: 90 days (very high)
- Contract Renewal: 60% (low)`,
            expectedValues: {
                'Client Concentration': {
                    'Top 5 Client Revenue %': 75,
                    'Client Attrition Rate': 20
                },
                'Service Delivery Quality': {
                    'SLA Compliance Rate': 80
                },
                'Data Security': {
                    'Data Breach History': 3
                },
                'Financial Stability': {
                    'DSO (Days Sales Outstanding)': 90,
                    'Contract Renewal Rate': 60
                }
            }
        }
    ]
};

// Test Results Storage
let testResults = {
    passed: 0,
    failed: 0,
    tests: []
};

/**
 * Run all tests
 */
async function runTestSuite() {
    console.log('🧪 Starting Automated Test Suite...\n');
    testResults = { passed: 0, failed: 0, tests: [] };
    
    // Test 1: Prompt Generation
    await testPromptGeneration();
    
    // Test 2: Document Analysis (Pattern Matching)
    await testDocumentAnalysis();
    
    // Test 3: Score Calculation
    await testScoreCalculation();
    
    // Test 4: Threshold Matching
    await testThresholdMatching();
    
    // Display results
    displayTestResults();
    
    return testResults;
}

/**
 * Test 1: Verify prompt generation
 */
async function testPromptGeneration() {
    console.log('📝 Test 1: Prompt Generation');
    
    // Simulate adding a test category
    const testCategory = 'Test Category';
    const testSubcategory = 'Test Metric';
    
    // Check if generatePrompts exists
    if (typeof generatePrompts !== 'function') {
        recordTest('Prompt Generation - Function Exists', false, 'generatePrompts function not found');
        return;
    }
    
    // Generate prompts
    const prompts = generatePrompts();
    
    // Verify prompts structure
    const hasSubcategoryPrompts = prompts && prompts.subcategoryPrompts;
    const hasMasterPrompt = prompts && prompts.masterPrompt && prompts.masterPrompt.length > 0;
    
    recordTest('Prompt Generation - Structure', hasSubcategoryPrompts && hasMasterPrompt, 
        hasSubcategoryPrompts && hasMasterPrompt ? 'Prompts generated correctly' : 'Missing prompt structure');
    
    // Verify master prompt includes categories
    if (hasMasterPrompt) {
        const params = riskParameters[currentIndustry];
        let allCategoriesFound = true;
        for (const category of Object.keys(params)) {
            if (!prompts.masterPrompt.includes(category)) {
                allCategoriesFound = false;
                break;
            }
        }
        recordTest('Prompt Generation - Master Prompt Includes Categories', allCategoriesFound,
            allCategoriesFound ? 'All categories in master prompt' : 'Some categories missing from master prompt');
    }
    
    // Verify subcategory prompts exist
    const subcategoryCount = Object.keys(prompts.subcategoryPrompts || {}).length;
    let expectedSubcategoryCount = 0;
    for (const category of Object.values(riskParameters[currentIndustry] || {})) {
        if (category.subcategories) {
            expectedSubcategoryCount += Object.keys(category.subcategories).length;
        }
    }
    
    recordTest('Prompt Generation - Subcategory Prompts', subcategoryCount === expectedSubcategoryCount,
        `Found ${subcategoryCount} subcategory prompts (expected ${expectedSubcategoryCount})`);
    
    console.log('   ✅ Prompt generation tests completed\n');
}

/**
 * Test 2: Document Analysis
 */
async function testDocumentAnalysis() {
    console.log('📄 Test 2: Document Analysis');
    
    for (const testDoc of TEST_CONFIG.testDocuments) {
        console.log(`   Testing: ${testDoc.name}`);
        
        // Simulate document upload
        documentTexts = [testDoc.content];
        
        // Test pattern matching extraction
        const params = riskParameters[TEST_CONFIG.industry];
        let extractionTests = 0;
        let extractionPassed = 0;
        
        for (const [category, categoryData] of Object.entries(params)) {
            if (categoryData.subcategories && testDoc.expectedValues[category]) {
                for (const [subName, subData] of Object.entries(categoryData.subcategories)) {
                    if (testDoc.expectedValues[category][subName] !== undefined) {
                        extractionTests++;
                        const extractedValue = extractMetricValue(
                            testDoc.content.toLowerCase(),
                            subName,
                            subData
                        );
                        const expectedValue = testDoc.expectedValues[category][subName];
                        
                        // Allow some tolerance for numeric values
                        let match = false;
                        if (typeof expectedValue === 'number' && typeof extractedValue === 'number') {
                            match = Math.abs(extractedValue - expectedValue) / expectedValue < 0.2; // 20% tolerance
                        } else if (typeof expectedValue === 'string') {
                            match = extractedValue && extractedValue.toString().toLowerCase().includes(expectedValue.toLowerCase());
                        }
                        
                        if (match) {
                            extractionPassed++;
                        } else {
                            recordTest(`Extraction - ${category} → ${subName}`, false,
                                `Expected: ${expectedValue}, Got: ${extractedValue}`);
                        }
                    }
                }
            }
        }
        
        recordTest(`Document Analysis - ${testDoc.name}`, extractionPassed === extractionTests,
            `Extracted ${extractionPassed}/${extractionTests} values correctly`);
    }
    
    console.log('   ✅ Document analysis tests completed\n');
}

/**
 * Test 3: Score Calculation
 */
async function testScoreCalculation() {
    console.log('🎯 Test 3: Score Calculation');
    
    // Test threshold matching and scoring
    const testCases = [
        {
            value: 45,
            thresholds: { low: '< 40%', medium: '40-60%', high: '> 60%' },
            unit: 'Percentage',
            expectedRange: 'medium' // Should be medium risk (34-66)
        },
        {
            value: 95,
            thresholds: { low: '> 95%', medium: '85-95%', high: '< 85%' },
            unit: 'Percentage',
            expectedRange: 'low' // Should be low risk (0-33)
        },
        {
            value: 75,
            thresholds: { low: '< 40%', medium: '40-60%', high: '> 60%' },
            unit: 'Percentage',
            expectedRange: 'high' // Should be high risk (67-100)
        }
    ];
    
    for (const testCase of testCases) {
        const score = calculateScoreFromThreshold(
            testCase.value,
            testCase.thresholds,
            testCase.unit
        );
        
        let inExpectedRange = false;
        if (testCase.expectedRange === 'low') {
            inExpectedRange = score >= 0 && score <= 33;
        } else if (testCase.expectedRange === 'medium') {
            inExpectedRange = score >= 34 && score <= 66;
        } else if (testCase.expectedRange === 'high') {
            inExpectedRange = score >= 67 && score <= 100;
        }
        
        recordTest(`Score Calculation - ${testCase.value} (${testCase.expectedRange})`, inExpectedRange,
            `Score: ${score} (expected ${testCase.expectedRange} risk range)`);
    }
    
    console.log('   ✅ Score calculation tests completed\n');
}

/**
 * Test 4: Threshold Matching
 */
async function testThresholdMatching() {
    console.log('⚖️ Test 4: Threshold Matching');
    
    const thresholdTests = [
        {
            threshold: '> 95%',
            values: [96, 100, 90],
            expected: [true, true, false],
            unit: 'Percentage'
        },
        {
            threshold: '< 40%',
            values: [35, 45, 30],
            expected: [true, false, true],
            unit: 'Percentage'
        },
        {
            threshold: '40-60%',
            values: [45, 35, 65],
            expected: [true, false, false],
            unit: 'Percentage'
        }
    ];
    
    for (const test of thresholdTests) {
        const parsed = parseThreshold(test.threshold, test.unit);
        let allMatch = true;
        
        for (let i = 0; i < test.values.length; i++) {
            const result = isInRange(test.values[i], parsed);
            if (result !== test.expected[i]) {
                allMatch = false;
                recordTest(`Threshold Matching - ${test.threshold}`, false,
                    `Value ${test.values[i]}: expected ${test.expected[i]}, got ${result}`);
            }
        }
        
        if (allMatch) {
            recordTest(`Threshold Matching - ${test.threshold}`, true, 'All values matched correctly');
        }
    }
    
    console.log('   ✅ Threshold matching tests completed\n');
}

/**
 * Record a test result
 */
function recordTest(name, passed, message) {
    testResults.tests.push({
        name,
        passed,
        message,
        timestamp: new Date().toISOString()
    });
    
    if (passed) {
        testResults.passed++;
        console.log(`   ✅ ${name}: ${message}`);
    } else {
        testResults.failed++;
        console.log(`   ❌ ${name}: ${message}`);
    }
}

/**
 * Display test results summary
 */
function displayTestResults() {
    console.log('\n' + '='.repeat(60));
    console.log('📊 TEST RESULTS SUMMARY');
    console.log('='.repeat(60));
    console.log(`✅ Passed: ${testResults.passed}`);
    console.log(`❌ Failed: ${testResults.failed}`);
    console.log(`📈 Success Rate: ${((testResults.passed / (testResults.passed + testResults.failed)) * 100).toFixed(1)}%`);
    console.log('='.repeat(60) + '\n');
    
    // Display failed tests
    if (testResults.failed > 0) {
        console.log('❌ FAILED TESTS:');
        testResults.tests.filter(t => !t.passed).forEach(test => {
            console.log(`   - ${test.name}: ${test.message}`);
        });
        console.log('');
    }
    
    // Create HTML report
    createTestReport();
}

/**
 * Create HTML test report
 */
function createTestReport() {
    const reportDiv = document.createElement('div');
    reportDiv.id = 'testReport';
    reportDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: white;
        padding: 20px;
        border-radius: 12px;
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        max-width: 400px;
        max-height: 80vh;
        overflow-y: auto;
        z-index: 10000;
        border: 2px solid ${testResults.failed > 0 ? '#ef4444' : '#10b981'};
    `;
    
    const successRate = ((testResults.passed / (testResults.passed + testResults.failed)) * 100).toFixed(1);
    
    reportDiv.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px;">
            <h3 style="color: #2d3748; margin: 0;">🧪 Test Results</h3>
            <button onclick="document.getElementById('testReport').remove()" 
                    style="background: #ef4444; color: white; border: none; padding: 4px 8px; border-radius: 4px; cursor: pointer;">✕</button>
        </div>
        <div style="margin-bottom: 15px;">
            <div style="display: flex; gap: 20px;">
                <div>
                    <div style="font-size: 24px; font-weight: 700; color: #10b981;">${testResults.passed}</div>
                    <div style="font-size: 12px; color: #718096;">Passed</div>
                </div>
                <div>
                    <div style="font-size: 24px; font-weight: 700; color: #ef4444;">${testResults.failed}</div>
                    <div style="font-size: 12px; color: #718096;">Failed</div>
                </div>
                <div>
                    <div style="font-size: 24px; font-weight: 700; color: #667eea;">${successRate}%</div>
                    <div style="font-size: 12px; color: #718096;">Success</div>
                </div>
            </div>
        </div>
        <div style="max-height: 400px; overflow-y: auto;">
            ${testResults.tests.map(test => `
                <div style="padding: 8px; margin-bottom: 8px; background: ${test.passed ? '#ecfdf5' : '#fee2e2'}; 
                            border-radius: 6px; border-left: 4px solid ${test.passed ? '#10b981' : '#ef4444'};">
                    <div style="font-weight: 600; color: #2d3748; font-size: 13px;">
                        ${test.passed ? '✅' : '❌'} ${test.name}
                    </div>
                    <div style="font-size: 12px; color: #718096; margin-top: 4px;">${test.message}</div>
                </div>
            `).join('')}
        </div>
    `;
    
    document.body.appendChild(reportDiv);
}

// Make runTestSuite available globally
if (typeof window !== 'undefined') {
    window.runTestSuite = runTestSuite;
    console.log('🧪 Test suite loaded! Run window.runTestSuite() in console to execute tests.');
}

