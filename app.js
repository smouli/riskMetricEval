let currentIndustry = 'itservices';
let riskParameters = {};
let uploadedFiles = [];
let currentCategoryForSub = '';
let documentTexts = []; // Store extracted text from documents
let openAIApiKey = localStorage.getItem('openai_api_key') || ''; // Store API key in localStorage

// Initialize risk parameters with subcategories and thresholds
const defaultParameters = {
    itservices: {
        'Client Concentration': {
            weight: 25,
            description: 'Revenue dependency on top clients',
            unit: 'Mixed',
            subcategories: {
                'Top 5 Client Revenue %': {
                    description: 'Percentage of revenue from top 5 clients',
                    unit: 'Percentage',
                    thresholds: {
                        low: '< 40%',
                        medium: '40-60%',
                        high: '> 60%'
                    }
                },
                'Client Attrition Rate': {
                    description: 'Annual client loss rate',
                    unit: 'Percentage',
                    thresholds: {
                        low: '< 5%',
                        medium: '5-15%',
                        high: '> 15%'
                    }
                },
                'Contract Duration': {
                    description: 'Average contract length',
                    unit: 'Years',
                    thresholds: {
                        low: '> 3 years',
                        medium: '1-3 years',
                        high: '< 1 year'
                    }
                }
            }
        },
        'Service Delivery Quality': {
            weight: 25,
            description: 'SLA compliance and delivery track record',
            unit: 'Mixed',
            subcategories: {
                'SLA Compliance Rate': {
                    description: 'Percentage of SLAs met',
                    unit: 'Percentage',
                    thresholds: {
                        low: '> 95%',
                        medium: '85-95%',
                        high: '< 85%'
                    }
                },
                'Project Delay Rate': {
                    description: 'Projects delivered late',
                    unit: 'Percentage',
                    thresholds: {
                        low: '< 10%',
                        medium: '10-25%',
                        high: '> 25%'
                    }
                },
                'Customer Satisfaction': {
                    description: 'CSAT score',
                    unit: 'Score (1-5)',
                    thresholds: {
                        low: '> 4.5/5',
                        medium: '3.5-4.5/5',
                        high: '< 3.5/5'
                    }
                }
            }
        },
        'Talent Management': {
            weight: 20,
            description: 'Attrition rates and skill availability',
            unit: 'Mixed',
            subcategories: {
                'Annual Attrition Rate': {
                    description: 'Employee turnover percentage',
                    unit: 'Percentage',
                    thresholds: {
                        low: '< 15%',
                        medium: '15-25%',
                        high: '> 25%'
                    }
                },
                'Skill Gap Index': {
                    description: 'Unfilled critical positions',
                    unit: 'Percentage',
                    thresholds: {
                        low: '< 5%',
                        medium: '5-15%',
                        high: '> 15%'
                    }
                },
                'Training Investment': {
                    description: 'Training spend per employee',
                    unit: 'USD',
                    thresholds: {
                        low: '> $2000',
                        medium: '$1000-$2000',
                        high: '< $1000'
                    }
                }
            }
        },
        'Data Security': {
            weight: 15,
            description: 'Cybersecurity certifications and breach history',
            unit: 'Mixed',
            subcategories: {
                'Security Certifications': {
                    description: 'ISO 27001, SOC 2 status',
                    unit: 'Status',
                    thresholds: {
                        low: 'All current',
                        medium: 'Some expired',
                        high: 'None/Expired'
                    }
                },
                'Data Breach History': {
                    description: 'Incidents in past 3 years',
                    unit: 'Count',
                    thresholds: {
                        low: '0 incidents',
                        medium: '1-2 incidents',
                        high: '> 2 incidents'
                    }
                },
                'Security Audit Frequency': {
                    description: 'External security audits',
                    unit: 'Frequency',
                    thresholds: {
                        low: 'Quarterly',
                        medium: 'Semi-annual',
                        high: 'Annual/None'
                    }
                }
            }
        },
        'Financial Stability': {
            weight: 10,
            description: 'Receivables and contract renewals',
            unit: 'Mixed',
            subcategories: {
                'DSO (Days Sales Outstanding)': {
                    description: 'Average collection period',
                    unit: 'Days',
                    thresholds: {
                        low: '< 45 days',
                        medium: '45-75 days',
                        high: '> 75 days'
                    }
                },
                'Contract Renewal Rate': {
                    description: 'Percentage of renewed contracts',
                    unit: 'Percentage',
                    thresholds: {
                        low: '> 85%',
                        medium: '70-85%',
                        high: '< 70%'
                    }
                },
                'Debt-to-Equity Ratio': {
                    description: 'Financial leverage',
                    unit: 'Ratio',
                    thresholds: {
                        low: '< 0.5',
                        medium: '0.5-1.5',
                        high: '> 1.5'
                    }
                },
                'Adjusted EBITDA': {
                    description: 'Earnings before interest, taxes, depreciation, and amortization',
                    unit: 'USD Millions',
                    thresholds: {
                        low: '> $10M',
                        medium: '$5M-$10M',
                        high: '< $5M'
                    }
                },
                'EBITDA Margin': {
                    description: 'EBITDA as percentage of revenue',
                    unit: 'Percentage',
                    thresholds: {
                        low: '> 20%',
                        medium: '10-20%',
                        high: '< 10%'
                    }
                }
            }
        },
        'Regulatory Compliance': {
            weight: 5,
            description: 'Data privacy and offshore compliance',
            unit: 'Mixed',
            subcategories: {
                'GDPR Compliance': {
                    description: 'Data privacy compliance status',
                    unit: 'Status',
                    thresholds: {
                        low: 'Full compliance',
                        medium: 'Partial gaps',
                        high: 'Non-compliant'
                    }
                },
                'Audit Findings': {
                    description: 'Critical audit issues',
                    unit: 'Count',
                    thresholds: {
                        low: '0 critical',
                        medium: '1-3 critical',
                        high: '> 3 critical'
                    }
                }
            }
        }
    },
    financial: {
        'Financial Stability': {
            weight: 30,
            description: 'Cash flow, debt ratios, liquidity',
            unit: 'Mixed',
            subcategories: {
                'Current Ratio': {
                    description: 'Current assets / current liabilities',
                    unit: 'Ratio',
                    thresholds: { low: '> 2.0', medium: '1.0-2.0', high: '< 1.0' }
                },
                'Debt-to-Equity': {
                    description: 'Total debt / total equity',
                    unit: 'Ratio',
                    thresholds: { low: '< 0.5', medium: '0.5-1.5', high: '> 1.5' }
                },
                'Cash Reserve Coverage': {
                    description: 'Months of operating expenses covered',
                    unit: 'Months',
                    thresholds: { low: '> 6 months', medium: '3-6 months', high: '< 3 months' }
                }
            }
        },
        'Regulatory Compliance': {
            weight: 25,
            description: 'AML, KYC, banking regulations',
            unit: 'Mixed',
            subcategories: {
                'Compliance Violations': {
                    description: 'Regulatory violations in past 3 years',
                    unit: 'Count',
                    thresholds: { low: '0', medium: '1-2', high: '> 2' }
                },
                'AML Program Effectiveness': {
                    description: 'Anti-money laundering program rating',
                    unit: 'Score (1-5)',
                    thresholds: { low: '4.5-5.0', medium: '3.5-4.4', high: '< 3.5' }
                },
                'Regulatory Audit Findings': {
                    description: 'Critical findings from regulatory audits',
                    unit: 'Count',
                    thresholds: { low: '0', medium: '1-3', high: '> 3' }
                }
            }
        },
        'Legal Issues': {
            weight: 20,
            description: 'Litigation history and regulatory penalties',
            unit: 'Mixed',
            subcategories: {
                'Active Litigation Cases': {
                    description: 'Number of active legal cases',
                    unit: 'Count',
                    thresholds: { low: '< 3', medium: '3-10', high: '> 10' }
                },
                'Regulatory Fines (3 years)': {
                    description: 'Total fines paid in last 3 years',
                    unit: 'USD Millions',
                    thresholds: { low: '$0', medium: '$1M-$10M', high: '> $10M' }
                },
                'Settlement History': {
                    description: 'Major settlements in past 5 years',
                    unit: 'Count',
                    thresholds: { low: '0', medium: '1-2', high: '> 2' }
                }
            }
        },
        'Operational Risk': {
            weight: 15,
            description: 'Process efficiency and technology risks',
            unit: 'Mixed',
            subcategories: {
                'System Downtime': {
                    description: 'Annual system availability',
                    unit: 'Percentage',
                    thresholds: { low: '> 99.9%', medium: '99.0-99.9%', high: '< 99.0%' }
                },
                'Operational Loss Events': {
                    description: 'Significant operational losses per year',
                    unit: 'Count',
                    thresholds: { low: '< 2', medium: '2-5', high: '> 5' }
                },
                'Process Automation Rate': {
                    description: 'Percentage of automated processes',
                    unit: 'Percentage',
                    thresholds: { low: '> 70%', medium: '40-70%', high: '< 40%' }
                }
            }
        },
        'Reputation Risk': {
            weight: 10,
            description: 'Public perception and media coverage',
            unit: 'Mixed',
            subcategories: {
                'Customer Satisfaction Score': {
                    description: 'NPS or CSAT score',
                    unit: 'Score',
                    thresholds: { low: '> 70', medium: '50-70', high: '< 50' }
                },
                'Negative Media Coverage': {
                    description: 'Significant negative news stories (annual)',
                    unit: 'Count',
                    thresholds: { low: '< 3', medium: '3-10', high: '> 10' }
                }
            }
        }
    },
    healthcare: {
        'Regulatory Compliance': {
            weight: 35,
            description: 'FDA, HIPAA, clinical trial compliance',
            unit: 'Mixed',
            subcategories: {
                'FDA Warning Letters': {
                    description: 'Warning letters received in past 3 years',
                    unit: 'Count',
                    thresholds: { low: '0', medium: '1-2', high: '> 2' }
                },
                'HIPAA Violations': {
                    description: 'HIPAA breach incidents',
                    unit: 'Count',
                    thresholds: { low: '0', medium: '1-2', high: '> 2' }
                },
                'Clinical Trial Compliance': {
                    description: 'Percentage of trials in compliance',
                    unit: 'Percentage',
                    thresholds: { low: '> 95%', medium: '85-95%', high: '< 85%' }
                },
                'Licensing Status': {
                    description: 'All required licenses current',
                    unit: 'Status',
                    thresholds: { low: 'All current', medium: 'Some pending', high: 'Expired/Missing' }
                }
            }
        },
        'Patient Safety': {
            weight: 25,
            description: 'Adverse events and quality metrics',
            unit: 'Mixed',
            subcategories: {
                'Adverse Event Rate': {
                    description: 'Serious adverse events per 1000 patients',
                    unit: 'Rate',
                    thresholds: { low: '< 5', medium: '5-15', high: '> 15' }
                },
                'Hospital-Acquired Infections': {
                    description: 'HAI rate per 1000 patient days',
                    unit: 'Rate',
                    thresholds: { low: '< 2', medium: '2-5', high: '> 5' }
                },
                'Medication Error Rate': {
                    description: 'Errors per 1000 medication orders',
                    unit: 'Rate',
                    thresholds: { low: '< 3', medium: '3-8', high: '> 8' }
                },
                'Quality Accreditation': {
                    description: 'JCI, NCQA or similar accreditation status',
                    unit: 'Status',
                    thresholds: { low: 'Accredited', medium: 'In process', high: 'Not accredited' }
                }
            }
        },
        'Financial Stability': {
            weight: 20,
            description: 'Revenue cycles and payer relationships',
            unit: 'Mixed',
            subcategories: {
                'Days in A/R': {
                    description: 'Average days in accounts receivable',
                    unit: 'Days',
                    thresholds: { low: '< 45 days', medium: '45-70 days', high: '> 70 days' }
                },
                'Payer Mix Concentration': {
                    description: 'Revenue from top 3 payers',
                    unit: 'Percentage',
                    thresholds: { low: '< 50%', medium: '50-70%', high: '> 70%' }
                },
                'Operating Margin': {
                    description: 'Operating income as % of revenue',
                    unit: 'Percentage',
                    thresholds: { low: '> 10%', medium: '5-10%', high: '< 5%' }
                },
                'Bad Debt Ratio': {
                    description: 'Bad debt as % of revenue',
                    unit: 'Percentage',
                    thresholds: { low: '< 3%', medium: '3-7%', high: '> 7%' }
                }
            }
        },
        'Legal Issues': {
            weight: 15,
            description: 'Malpractice and licensing issues',
            unit: 'Mixed',
            subcategories: {
                'Malpractice Claims': {
                    description: 'Active malpractice claims',
                    unit: 'Count',
                    thresholds: { low: '< 5', medium: '5-15', high: '> 15' }
                },
                'Medical Staff Sanctions': {
                    description: 'Physicians with sanctions/restrictions',
                    unit: 'Percentage',
                    thresholds: { low: '< 1%', medium: '1-3%', high: '> 3%' }
                },
                'Regulatory Penalties': {
                    description: 'Total penalties in past 3 years',
                    unit: 'USD Millions',
                    thresholds: { low: '$0', medium: '$1M-$5M', high: '> $5M' }
                }
            }
        },
        'Data Security': {
            weight: 5,
            description: 'PHI protection and cybersecurity',
            unit: 'Mixed',
            subcategories: {
                'Data Breach Incidents': {
                    description: 'PHI breaches in past 3 years',
                    unit: 'Count',
                    thresholds: { low: '0', medium: '1-2', high: '> 2' }
                },
                'Cybersecurity Maturity': {
                    description: 'NIST Cybersecurity Framework level',
                    unit: 'Level',
                    thresholds: { low: 'Level 3-4', medium: 'Level 2', high: 'Level 0-1' }
                }
            }
        }
    },
    technology: {
        'Intellectual Property': {
            weight: 30,
            description: 'Patents, trademarks, and IP disputes',
            unit: 'Mixed',
            subcategories: {
                'Patent Portfolio Size': {
                    description: 'Number of active patents',
                    unit: 'Count',
                    thresholds: { low: '> 50', medium: '10-50', high: '< 10' }
                },
                'IP Litigation Cases': {
                    description: 'Active IP dispute cases',
                    unit: 'Count',
                    thresholds: { low: '0', medium: '1-3', high: '> 3' }
                },
                'Trade Secret Protection': {
                    description: 'Formal trade secret program status',
                    unit: 'Status',
                    thresholds: { low: 'Comprehensive', medium: 'Partial', high: 'Minimal/None' }
                },
                'Patent Filing Rate': {
                    description: 'New patents filed annually',
                    unit: 'Count',
                    thresholds: { low: '> 10', medium: '3-10', high: '< 3' }
                }
            }
        },
        'Data Security': {
            weight: 25,
            description: 'Cybersecurity posture and breach history',
            unit: 'Mixed',
            subcategories: {
                'Security Certifications': {
                    description: 'ISO 27001, SOC 2 Type II status',
                    unit: 'Status',
                    thresholds: { low: 'All current', medium: 'Some current', high: 'None/Expired' }
                },
                'Data Breach History': {
                    description: 'Major security incidents in past 3 years',
                    unit: 'Count',
                    thresholds: { low: '0', medium: '1', high: '> 1' }
                },
                'Vulnerability Response Time': {
                    description: 'Average time to patch critical vulnerabilities',
                    unit: 'Hours',
                    thresholds: { low: '< 24 hrs', medium: '24-72 hrs', high: '> 72 hrs' }
                },
                'Penetration Test Results': {
                    description: 'Critical findings from annual pen tests',
                    unit: 'Count',
                    thresholds: { low: '0', medium: '1-3', high: '> 3' }
                }
            }
        },
        'Regulatory Compliance': {
            weight: 20,
            description: 'GDPR, data privacy laws',
            unit: 'Mixed',
            subcategories: {
                'GDPR Compliance Status': {
                    description: 'General Data Protection Regulation compliance',
                    unit: 'Status',
                    thresholds: { low: 'Full compliance', medium: 'Partial gaps', high: 'Non-compliant' }
                },
                'Data Privacy Incidents': {
                    description: 'Privacy violations reported',
                    unit: 'Count',
                    thresholds: { low: '0', medium: '1-2', high: '> 2' }
                },
                'Cross-Border Data Transfer': {
                    description: 'Compliance with data transfer regulations',
                    unit: 'Status',
                    thresholds: { low: 'Compliant', medium: 'Some gaps', high: 'Non-compliant' }
                }
            }
        },
        'Financial Stability': {
            weight: 15,
            description: 'Burn rate and funding runway',
            unit: 'Mixed',
            subcategories: {
                'Cash Runway': {
                    description: 'Months of cash at current burn rate',
                    unit: 'Months',
                    thresholds: { low: '> 18 months', medium: '12-18 months', high: '< 12 months' }
                },
                'Revenue Growth Rate': {
                    description: 'Year-over-year revenue growth',
                    unit: 'Percentage',
                    thresholds: { low: '> 30%', medium: '10-30%', high: '< 10%' }
                },
                'Customer Churn Rate': {
                    description: 'Annual customer attrition',
                    unit: 'Percentage',
                    thresholds: { low: '< 5%', medium: '5-15%', high: '> 15%' }
                },
                'ARR Concentration': {
                    description: 'Annual recurring revenue from top 5 customers',
                    unit: 'Percentage',
                    thresholds: { low: '< 30%', medium: '30-50%', high: '> 50%' }
                }
            }
        },
        'Market Competition': {
            weight: 10,
            description: 'Competitive positioning and market share',
            unit: 'Mixed',
            subcategories: {
                'Market Share': {
                    description: 'Share of addressable market',
                    unit: 'Percentage',
                    thresholds: { low: '> 20%', medium: '10-20%', high: '< 10%' }
                },
                'Competitive Threats': {
                    description: 'Number of direct competitors with similar offerings',
                    unit: 'Count',
                    thresholds: { low: '< 5', medium: '5-15', high: '> 15' }
                },
                'Product Differentiation': {
                    description: 'Unique value proposition strength',
                    unit: 'Score (1-5)',
                    thresholds: { low: '4-5', medium: '2.5-3.9', high: '< 2.5' }
                }
            }
        }
    },
    manufacturing: {
        'Operational Risk': {
            weight: 30,
            description: 'Supply chain and production capacity',
            unit: 'Mixed',
            subcategories: {
                'Supply Chain Disruptions': {
                    description: 'Major disruptions in past year',
                    unit: 'Count',
                    thresholds: { low: '< 2', medium: '2-5', high: '> 5' }
                },
                'Supplier Concentration': {
                    description: 'Materials from top 3 suppliers',
                    unit: 'Percentage',
                    thresholds: { low: '< 40%', medium: '40-65%', high: '> 65%' }
                },
                'Production Capacity Utilization': {
                    description: 'Average capacity utilization rate',
                    unit: 'Percentage',
                    thresholds: { low: '70-85%', medium: '50-70% or 85-95%', high: '< 50% or > 95%' }
                },
                'Equipment Downtime': {
                    description: 'Unplanned downtime percentage',
                    unit: 'Percentage',
                    thresholds: { low: '< 5%', medium: '5-10%', high: '> 10%' }
                }
            }
        },
        'Environmental Compliance': {
            weight: 25,
            description: 'EPA regulations and emissions',
            unit: 'Mixed',
            subcategories: {
                'EPA Violations': {
                    description: 'Environmental violations in past 3 years',
                    unit: 'Count',
                    thresholds: { low: '0', medium: '1-2', high: '> 2' }
                },
                'Emissions Levels': {
                    description: 'Compliance with emissions limits',
                    unit: 'Percentage',
                    thresholds: { low: '< 80% of limit', medium: '80-95% of limit', high: '> 95% of limit' }
                },
                'Waste Management': {
                    description: 'Hazardous waste incidents',
                    unit: 'Count',
                    thresholds: { low: '0', medium: '1-2', high: '> 2' }
                },
                'Environmental Permits': {
                    description: 'All required permits current',
                    unit: 'Status',
                    thresholds: { low: 'All current', medium: 'Some pending', high: 'Expired/Missing' }
                }
            }
        },
        'Financial Stability': {
            weight: 20,
            description: 'Working capital and inventory management',
            unit: 'Mixed',
            subcategories: {
                'Working Capital Ratio': {
                    description: 'Current assets / current liabilities',
                    unit: 'Ratio',
                    thresholds: { low: '> 1.5', medium: '1.0-1.5', high: '< 1.0' }
                },
                'Inventory Turnover': {
                    description: 'Times inventory sold per year',
                    unit: 'Times/Year',
                    thresholds: { low: '> 8', medium: '4-8', high: '< 4' }
                },
                'Days Inventory Outstanding': {
                    description: 'Average days inventory held',
                    unit: 'Days',
                    thresholds: { low: '< 45 days', medium: '45-90 days', high: '> 90 days' }
                },
                'Gross Margin': {
                    description: 'Gross profit as % of revenue',
                    unit: 'Percentage',
                    thresholds: { low: '> 25%', medium: '15-25%', high: '< 15%' }
                }
            }
        },
        'Safety Standards': {
            weight: 15,
            description: 'OSHA compliance and workplace incidents',
            unit: 'Mixed',
            subcategories: {
                'OSHA Recordable Rate': {
                    description: 'Recordable incidents per 100 workers',
                    unit: 'Rate',
                    thresholds: { low: '< 2.0', medium: '2.0-4.0', high: '> 4.0' }
                },
                'Lost Time Injury Rate': {
                    description: 'Lost time injuries per 200,000 hours',
                    unit: 'Rate',
                    thresholds: { low: '< 1.0', medium: '1.0-3.0', high: '> 3.0' }
                },
                'Safety Training Compliance': {
                    description: 'Employees with current safety training',
                    unit: 'Percentage',
                    thresholds: { low: '> 95%', medium: '85-95%', high: '< 85%' }
                },
                'OSHA Citations': {
                    description: 'OSHA citations in past 2 years',
                    unit: 'Count',
                    thresholds: { low: '0', medium: '1-3', high: '> 3' }
                }
            }
        },
        'Quality Control': {
            weight: 10,
            description: 'Defect rates and certifications',
            unit: 'Mixed',
            subcategories: {
                'Defect Rate': {
                    description: 'Defective products per 1000 units',
                    unit: 'Rate',
                    thresholds: { low: '< 5', medium: '5-15', high: '> 15' }
                },
                'Quality Certifications': {
                    description: 'ISO 9001, Six Sigma, etc.',
                    unit: 'Status',
                    thresholds: { low: 'Certified', medium: 'In process', high: 'None' }
                },
                'Customer Returns': {
                    description: 'Return rate percentage',
                    unit: 'Percentage',
                    thresholds: { low: '< 2%', medium: '2-5%', high: '> 5%' }
                },
                'First Pass Yield': {
                    description: 'Products meeting specs on first production',
                    unit: 'Percentage',
                    thresholds: { low: '> 95%', medium: '85-95%', high: '< 85%' }
                }
            }
        }
    }
};

riskParameters = JSON.parse(JSON.stringify(defaultParameters));

function loadIndustryParameters() {
    currentIndustry = document.getElementById('industry').value;
    calculateTotalWeight();
    renderParameters();
    // Regenerate prompts when industry changes
    generatePrompts();
}

// Generate prompts for all categories and subcategories
function generatePrompts() {
    const params = riskParameters[currentIndustry];
    const prompts = {
        subcategoryPrompts: {},
        masterPrompt: ''
    };
    
    // Generate prompt for each subcategory
    let subcategoryCount = 0;
    for (const [category, categoryData] of Object.entries(params)) {
        if (categoryData.subcategories) {
            for (const [subName, subData] of Object.entries(categoryData.subcategories)) {
                const subcategoryPrompt = generateSubcategoryPrompt(
                    category,
                    categoryData.description,
                    subName,
                    subData,
                    categoryData.weight
                );
                prompts.subcategoryPrompts[`${category}::${subName}`] = subcategoryPrompt;
                subcategoryCount++;
            }
        }
    }
    
    // Generate master prompt
    prompts.masterPrompt = generateMasterPrompt(params);
    
    // Store prompts globally for use in analysis
    window.analysisPrompts = prompts;
    
    // Log for evaluation
    console.log(`✅ Prompts generated: ${Object.keys(prompts.subcategoryPrompts).length} subcategory prompts + 1 master prompt`);
    console.log(`📊 Categories: ${Object.keys(params).length}, Subcategories: ${subcategoryCount}`);
    
    return prompts;
}

// Generate prompt for a specific subcategory
function generateSubcategoryPrompt(category, categoryDesc, subcategoryName, subcategoryData, categoryWeight) {
    return `Extract the following metric from the document:

CATEGORY: ${category}
Category Description: ${categoryDesc}
Category Weight: ${categoryWeight}%

SUBCATEGORY: ${subcategoryName}
Description: ${subcategoryData.description}
Unit of Measure: ${subcategoryData.unit}

THRESHOLDS:
- Low Risk: ${subcategoryData.thresholds.low}
- Medium Risk: ${subcategoryData.thresholds.medium}
- High Risk: ${subcategoryData.thresholds.high}

INSTRUCTIONS:
1. Search the document for information related to "${subcategoryName}" and "${subcategoryData.description}"
2. Extract the exact value or status
3. Return ONLY the extracted value in the format: VALUE: [the value or status]
4. If the value cannot be found, return: VALUE: null
5. For status-based metrics, return the status as described (e.g., "compliant", "non-compliant", "current", "expired")
6. For numeric values, return the number with appropriate units if mentioned

Example outputs:
- VALUE: 45%
- VALUE: $10M
- VALUE: 60 days
- VALUE: 2.5
- VALUE: compliant
- VALUE: null`;
}

// Generate master prompt that includes all categories and subcategories
function generateMasterPrompt(params) {
    let prompt = `You are analyzing documents for due diligence risk assessment in the ${currentIndustry.toUpperCase()} industry.

Your task is to extract specific risk metrics from the provided documents and return them in a structured JSON format.

RISK CATEGORIES AND SUBCATEGORIES TO ANALYZE:

`;

    for (const [category, categoryData] of Object.entries(params)) {
        prompt += `\n## ${category} (Weight: ${categoryData.weight}%)\n`;
        prompt += `Description: ${categoryData.description}\n`;
        prompt += `Unit: ${categoryData.unit}\n\n`;
        
        if (categoryData.subcategories) {
            prompt += `Subcategories:\n`;
            for (const [subName, subData] of Object.entries(categoryData.subcategories)) {
                prompt += `\n- **${subName}**\n`;
                prompt += `  Description: ${subData.description}\n`;
                prompt += `  Unit: ${subData.unit}\n`;
                prompt += `  Low Risk Threshold: ${subData.thresholds.low}\n`;
                prompt += `  Medium Risk Threshold: ${subData.thresholds.medium}\n`;
                prompt += `  High Risk Threshold: ${subData.thresholds.high}\n`;
            }
        }
        prompt += `\n`;
    }
    
    prompt += `
INSTRUCTIONS:
1. Read through the entire document carefully
2. For each subcategory listed above, extract the relevant value or status
3. Return a JSON object with the following structure:
{
  "results": {
    "Category Name": {
      "Subcategory Name": {
        "value": <extracted value or null>,
        "unit": "<unit of measure>",
        "found": <true/false>,
        "context": "<brief context or quote from document>"
      }
    }
  },
  "summary": "<brief overall risk assessment summary>"
}

4. For numeric values, extract the exact number (e.g., 45, 2.5, 1000000)
5. For percentages, extract as a number (e.g., 45 for 45%)
6. For currency, extract as a number in base units (e.g., 10000000 for $10M)
7. For status values, return the status text exactly as found
8. If a value cannot be found, set "value" to null and "found" to false
9. Include a brief context or quote showing where the value was found

Return ONLY valid JSON, no additional text.`;
    
    return prompt;
}

function calculateTotalWeight() {
    const params = riskParameters[currentIndustry];
    let total = 0;
    
    for (const [category, data] of Object.entries(params)) {
        total += data.weight;
    }
    
    const totalWeightElement = document.getElementById('totalWeight');
    const container = document.getElementById('totalWeightContainer');
    totalWeightElement.textContent = `${total}%`;
    
    // Color code based on total
    if (total === 100) {
        totalWeightElement.style.color = '#10b981';
        container.style.borderColor = '#10b981';
        container.style.background = '#ecfdf5';
    } else if (total > 100) {
        totalWeightElement.style.color = '#ef4444';
        container.style.borderColor = '#ef4444';
        container.style.background = '#fee2e2';
    } else {
        totalWeightElement.style.color = '#f59e0b';
        container.style.borderColor = '#f59e0b';
        container.style.background = '#fef3c7';
    }
}

function renderParameters() {
    const container = document.getElementById('parametersContainer');
    container.innerHTML = '';
    
    const params = riskParameters[currentIndustry];
    
    for (const [category, data] of Object.entries(params)) {
        const paramDiv = document.createElement('div');
        paramDiv.className = 'parameter-container';
        
        let subcategoriesHtml = '';
        if (data.subcategories) {
            for (const [subName, subData] of Object.entries(data.subcategories)) {
                subcategoriesHtml += `
                    <div class="subcategory-item">
                        <div class="subcategory-header">
                            <span class="subcategory-name">${subName}</span>
                            <button class="delete-btn" onclick="deleteSubcategory('${category}', '${subName}')">✕</button>
                        </div>
                        <div style="font-size: 13px; color: #718096; margin-bottom: 4px;">${subData.description}</div>
                        <div style="font-size: 12px; color: #667eea; font-weight: 600; margin-bottom: 8px;">Unit: ${subData.unit}</div>
                        <div class="threshold-grid">
                            <div class="threshold-item threshold-low">
                                <strong>Low:</strong> ${subData.thresholds.low}
                            </div>
                            <div class="threshold-item threshold-medium">
                                <strong>Medium:</strong> ${subData.thresholds.medium}
                            </div>
                            <div class="threshold-item threshold-high">
                                <strong>High:</strong> ${subData.thresholds.high}
                            </div>
                        </div>
                    </div>
                `;
            }
        }
        
        paramDiv.innerHTML = `
            <div class="parameter-header">
                <div>
                    <div class="parameter-title">${category}</div>
                    <div style="font-size: 14px; color: #718096; margin-top: 5px;">${data.description}</div>
                    <div style="font-size: 12px; color: #667eea; font-weight: 600; margin-top: 4px;">Unit: ${data.unit}</div>
                </div>
                <div style="display: flex; gap: 10px; align-items: center;">
                    <span class="parameter-weight-display">${data.weight}%</span>
                    <button class="delete-btn" onclick="deleteCategory('${category}')">✕</button>
                </div>
            </div>
            <div class="weight-control">
                <span style="font-size: 14px; color: #4a5568; min-width: 80px;">Weight:</span>
                <input type="range" min="0" max="100" value="${data.weight}" 
                       class="weight-slider" 
                       onchange="updateWeight('${category}', this.value)"
                       oninput="updateWeight('${category}', this.value)">
                <span style="font-size: 14px; color: #4a5568; min-width: 40px;">${data.weight}%</span>
            </div>
            <div class="subcategory-list">
                ${subcategoriesHtml}
                <button class="add-btn-small" onclick="openAddSubcategoryModal('${category}')">
                    ➕ Add Subcategory
                </button>
            </div>
        `;
        
        container.appendChild(paramDiv);
    }
}

function updateWeight(category, value) {
    riskParameters[currentIndustry][category].weight = parseInt(value);
    calculateTotalWeight();
    renderParameters();
}

function openAddCategoryModal() {
    document.getElementById('addCategoryModal').classList.add('active');
}

function closeAddCategoryModal() {
    document.getElementById('addCategoryModal').classList.remove('active');
    document.getElementById('newCategoryName').value = '';
    document.getElementById('newCategoryWeight').value = '20';
    document.getElementById('newCategoryDesc').value = '';
    document.getElementById('newCategoryUnit').value = '';
}

function addNewCategory() {
    const name = document.getElementById('newCategoryName').value.trim();
    const weight = parseInt(document.getElementById('newCategoryWeight').value);
    const desc = document.getElementById('newCategoryDesc').value.trim();
    const unit = document.getElementById('newCategoryUnit').value.trim();
    
    if (!name || !desc || !unit) {
        alert('Please fill in all fields');
        return;
    }
    
    riskParameters[currentIndustry][name] = {
        weight: weight,
        description: desc,
        unit: unit,
        subcategories: {}
    };
    
    closeAddCategoryModal();
    calculateTotalWeight();
    renderParameters();
    // Regenerate prompts when category is added
    generatePrompts();
}

function deleteCategory(category) {
    if (confirm(`Delete category "${category}"?`)) {
        delete riskParameters[currentIndustry][category];
        calculateTotalWeight();
        renderParameters();
        // Regenerate prompts when category is deleted
        generatePrompts();
    }
}

function openAddSubcategoryModal(category) {
    currentCategoryForSub = category;
    document.getElementById('addSubcategoryModal').classList.add('active');
}

function closeAddSubcategoryModal() {
    document.getElementById('addSubcategoryModal').classList.remove('active');
    document.getElementById('newSubcategoryName').value = '';
    document.getElementById('newSubcategoryDesc').value = '';
    document.getElementById('newSubcategoryUnit').value = '';
    document.getElementById('newSubLowThreshold').value = '';
    document.getElementById('newSubMedThreshold').value = '';
    document.getElementById('newSubHighThreshold').value = '';
}

function addNewSubcategory() {
    const name = document.getElementById('newSubcategoryName').value.trim();
    const desc = document.getElementById('newSubcategoryDesc').value.trim();
    const unit = document.getElementById('newSubcategoryUnit').value.trim();
    const low = document.getElementById('newSubLowThreshold').value.trim();
    const med = document.getElementById('newSubMedThreshold').value.trim();
    const high = document.getElementById('newSubHighThreshold').value.trim();
    
    if (!name || !desc || !unit || !low || !med || !high) {
        alert('Please fill in all fields');
        return;
    }
    
    riskParameters[currentIndustry][currentCategoryForSub].subcategories[name] = {
        description: desc,
        unit: unit,
        thresholds: { low, medium: med, high }
    };
    
    closeAddSubcategoryModal();
    renderParameters();
    // Regenerate prompts when subcategory is added
    console.log(`➕ Added subcategory: ${currentCategoryForSub} → ${name}`);
    generatePrompts();
    console.log(`✅ Prompt generated for: ${currentCategoryForSub} → ${name}`);
}

function deleteSubcategory(category, subcategory) {
    if (confirm(`Delete subcategory "${subcategory}"?`)) {
        delete riskParameters[currentIndustry][category].subcategories[subcategory];
        renderParameters();
        // Regenerate prompts when subcategory is deleted
        generatePrompts();
    }
}

function proceedToUpload() {
    document.getElementById('step1').classList.remove('active');
    document.getElementById('step2').classList.add('active');
    document.getElementById('configSection').classList.add('hidden');
    document.getElementById('uploadSection').classList.remove('hidden');
}

function backToConfig() {
    document.getElementById('step2').classList.remove('active');
    document.getElementById('step1').classList.add('active');
    document.getElementById('uploadSection').classList.add('hidden');
    document.getElementById('configSection').classList.remove('hidden');
}

// File upload handling
const uploadZone = document.getElementById('uploadZone');
const fileInput = document.getElementById('fileInput');

uploadZone.addEventListener('click', () => fileInput.click());
uploadZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadZone.style.borderColor = '#667eea';
    uploadZone.style.background = '#f7fafc';
});
uploadZone.addEventListener('dragleave', () => {
    uploadZone.style.borderColor = '#cbd5e0';
    uploadZone.style.background = 'white';
});
uploadZone.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadZone.style.borderColor = '#cbd5e0';
    uploadZone.style.background = 'white';
    handleFiles(e.dataTransfer.files);
});

function handleFileUpload(event) {
    handleFiles(event.target.files);
}

function handleFiles(files) {
    uploadedFiles = Array.from(files);
    documentTexts = [];
    displayDocuments();
    document.getElementById('analyzeBtn').disabled = false;
    
    // Read all files and extract text
    uploadedFiles.forEach((file, index) => {
        readDocument(file, index);
    });
}

// Read document and extract text content
async function readDocument(file, index) {
    const fileType = file.type;
    const fileName = file.name.toLowerCase();
    
    try {
        if (fileType === 'application/pdf' || fileName.endsWith('.pdf')) {
            await readPDF(file, index);
        } else if (fileType.startsWith('text/') || fileName.endsWith('.txt') || fileName.endsWith('.csv')) {
            await readTextFile(file, index);
        } else if (fileType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || 
                   fileName.endsWith('.docx')) {
            await readDocxFile(file, index);
        } else if (fileType === 'application/vnd.ms-excel' || 
                   fileType === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
                   fileName.endsWith('.xlsx') || fileName.endsWith('.xls')) {
            await readExcelFile(file, index);
        } else {
            // Try to read as text for other file types
            await readTextFile(file, index);
        }
    } catch (error) {
        console.error(`Error reading file ${file.name}:`, error);
        // Store empty text if reading fails
        documentTexts[index] = '';
    }
}

// Read PDF file
async function readPDF(file, index) {
    try {
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        let fullText = '';
        
        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map(item => item.str).join(' ');
            fullText += pageText + '\n';
        }
        
        documentTexts[index] = fullText;
        updateDocumentStatus(index, 'Parsed');
    } catch (error) {
        console.error('Error reading PDF:', error);
        documentTexts[index] = '';
        updateDocumentStatus(index, 'Error');
    }
}

// Read text file
async function readTextFile(file, index) {
    const reader = new FileReader();
    reader.onload = (e) => {
        documentTexts[index] = e.target.result;
        updateDocumentStatus(index, 'Parsed');
    };
    reader.onerror = () => {
        documentTexts[index] = '';
        updateDocumentStatus(index, 'Error');
    };
    reader.readAsText(file);
}

// Read DOCX file (simplified - would need a library for full support)
async function readDocxFile(file, index) {
    // For now, try to read as text or show a message
    // In production, you'd use a library like mammoth.js
    try {
        const reader = new FileReader();
        reader.onload = (e) => {
            // DOCX files are ZIP archives, so direct text reading won't work
            // For demo purposes, we'll mark it but note that full parsing needs a library
            documentTexts[index] = `[DOCX file: ${file.name} - Full parsing requires mammoth.js library]`;
            updateDocumentStatus(index, 'Partial');
        };
        reader.readAsArrayBuffer(file);
    } catch (error) {
        documentTexts[index] = '';
        updateDocumentStatus(index, 'Error');
    }
}

// Read Excel file (simplified - would need a library for full support)
async function readExcelFile(file, index) {
    // For now, try to read as text or show a message
    // In production, you'd use a library like xlsx
    try {
        const reader = new FileReader();
        reader.onload = (e) => {
            // Excel files are binary, so direct text reading won't work
            // For demo purposes, we'll mark it but note that full parsing needs a library
            documentTexts[index] = `[Excel file: ${file.name} - Full parsing requires xlsx library]`;
            updateDocumentStatus(index, 'Partial');
        };
        reader.readAsArrayBuffer(file);
    } catch (error) {
        documentTexts[index] = '';
        updateDocumentStatus(index, 'Error');
    }
}

// Update document status in UI
function updateDocumentStatus(index, status) {
    const badge = document.getElementById(`doc-status-${index}`);
    if (badge) {
        badge.textContent = status;
        badge.className = 'score-badge ' + 
            (status === 'Parsed' ? 'score-low' : 
             status === 'Error' ? 'score-high' : 'score-medium');
    }
}

function displayDocuments() {
    const docList = document.getElementById('documentList');
    docList.innerHTML = '<h3 style="margin-bottom: 15px; color: #2d3748;">📁 Uploaded Documents</h3>';
    
    uploadedFiles.forEach((file, index) => {
        const docItem = document.createElement('div');
        docItem.className = 'document-item';
        docItem.innerHTML = `
            <span>${file.name} <span style="font-size: 12px; color: #718096;">(${(file.size / 1024).toFixed(1)} KB)</span></span>
            <span class="score-badge score-medium" id="doc-status-${index}">Reading...</span>
        `;
        docList.appendChild(docItem);
    });
}

async function startAnalysis() {
    document.getElementById('step2').classList.remove('active');
    document.getElementById('step3').classList.add('active');
    document.getElementById('uploadSection').classList.add('hidden');
    document.getElementById('resultsSection').classList.remove('hidden');
    
    // Show loading state
    document.getElementById('overallScore').textContent = '...';
    document.getElementById('overallStatus').textContent = 'Analyzing documents...';
    
    // Wait a bit for any remaining file reads to complete
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Perform analysis
    await performAnalysis();
}

async function performAnalysis() {
    // Combine all document texts
    const allText = documentTexts.join('\n\n');
    
    // Generate prompts if not already generated
    if (!window.analysisPrompts) {
        generatePrompts();
    }
    
    const params = riskParameters[currentIndustry];
    let totalWeightedScore = 0;
    let totalWeight = 0;
    let categoryResults = {};
    
    // Try to use OpenAI API if available, otherwise fall back to pattern matching
    let extractedData = null;
    let useOpenAI = false;
    
    // Check if API is configured on server
    try {
        const configResponse = await fetch('/api/config');
        const config = await configResponse.json();
        useOpenAI = config.hasApiKey && allText.length > 0;
    } catch (error) {
        console.log('Could not check API config, using pattern matching');
    }
    
    if (useOpenAI) {
        try {
            document.getElementById('overallStatus').textContent = 'Using AI analysis...';
            console.log('🤖 Using OpenAI API for analysis (via server)...');
            console.log('📝 Master prompt length:', window.analysisPrompts.masterPrompt.length, 'characters');
            extractedData = await analyzeWithOpenAI(allText, window.analysisPrompts.masterPrompt);
            console.log('✅ OpenAI analysis completed:', extractedData);
        } catch (error) {
            console.error('❌ OpenAI API error:', error);
            document.getElementById('overallStatus').textContent = 'AI analysis failed, using pattern matching...';
            // Fall back to pattern matching
        }
    } else {
        console.log('🔍 Using pattern matching for analysis...');
    }

    for (const [category, data] of Object.entries(params)) {
        let categoryScore = 0;
        let subcategoryCount = 0;
        let subcategoryResults = {};

        if (data.subcategories) {
            for (const [subName, subData] of Object.entries(data.subcategories)) {
                let extractedValue = null;
                
                // Use OpenAI extracted data if available
                if (extractedData && extractedData.results && 
                    extractedData.results[category] && 
                    extractedData.results[category][subName]) {
                    const extracted = extractedData.results[category][subName];
                    if (extracted.found && extracted.value !== null) {
                        extractedValue = parseExtractedValue(extracted.value, subData.unit);
                    }
                }
                
                // Fall back to pattern matching if OpenAI didn't find it
                if (extractedValue === null) {
                    extractedValue = extractMetricValue(allText.toLowerCase(), subName, subData);
                }
                
                // Calculate score based on threshold matching
                const score = calculateScoreFromThreshold(extractedValue, subData.thresholds, subData.unit);
                
                subcategoryResults[subName] = score;
                categoryScore += score;
                subcategoryCount++;
            }
        }

        if (subcategoryCount > 0) {
            categoryScore = categoryScore / subcategoryCount;
        }

        categoryResults[category] = {
            score: Math.round(categoryScore),
            weight: data.weight,
            subcategories: subcategoryResults
        };

        totalWeightedScore += categoryScore * data.weight;
        totalWeight += data.weight;
    }

    const finalScore = Math.round(totalWeightedScore / totalWeight);
    displayResults(finalScore, categoryResults);
}

// Analyze document with OpenAI API (via server proxy)
async function analyzeWithOpenAI(documentText, prompt) {
    // Chunk document if too long (OpenAI has token limits)
    const maxChunkSize = 10000; // Approximate character limit per chunk
    const chunks = [];
    
    if (documentText.length > maxChunkSize) {
        // Split into chunks
        for (let i = 0; i < documentText.length; i += maxChunkSize) {
            chunks.push(documentText.slice(i, i + maxChunkSize));
        }
    } else {
        chunks.push(documentText);
    }
    
    // Analyze each chunk and combine results
    const allResults = {};
    
    for (const chunk of chunks) {
        const response = await fetch('/api/analyze', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                documentText: chunk,
                prompt: prompt
            })
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(`OpenAI API error: ${error.error || 'Unknown error'}`);
        }
        
        const data = await response.json();
        const content = data.choices[0].message.content.trim();
        
        // Parse JSON response
        try {
            // Remove markdown code blocks if present
            const jsonMatch = content.match(/```json\s*([\s\S]*?)\s*```/) || content.match(/```\s*([\s\S]*?)\s*```/);
            const jsonText = jsonMatch ? jsonMatch[1] : content;
            const parsed = JSON.parse(jsonText);
            
            // Merge results
            if (parsed.results) {
                Object.assign(allResults, parsed.results);
            }
        } catch (parseError) {
            console.error('Error parsing OpenAI response:', parseError);
            console.log('Response content:', content);
        }
    }
    
    return {
        results: allResults,
        summary: 'AI analysis completed'
    };
}

// Parse extracted value from OpenAI response
function parseExtractedValue(value, unit) {
    if (value === null || value === undefined) {
        return null;
    }
    
    // If it's already a number
    if (typeof value === 'number') {
        return value;
    }
    
    // If it's a string, try to parse it
    if (typeof value === 'string') {
        // Remove common prefixes/suffixes
        let cleaned = value.trim();
        
        // Remove currency symbols
        cleaned = cleaned.replace(/[$€£¥]/g, '');
        
        // Handle percentage
        if (cleaned.includes('%')) {
            cleaned = cleaned.replace('%', '');
        }
        
        // Handle multipliers (K, M, B)
        let multiplier = 1;
        if (cleaned.match(/[km]$/i)) {
            multiplier = cleaned.match(/k$/i) ? 1000 : 1000000;
            cleaned = cleaned.replace(/[km]$/i, '');
        } else if (cleaned.match(/b$/i)) {
            multiplier = 1000000000;
            cleaned = cleaned.replace(/b$/i, '');
        }
        
        // Try to parse as number
        const num = parseFloat(cleaned.replace(/,/g, ''));
        if (!isNaN(num)) {
            return num * multiplier;
        }
        
        // For status values, return as-is (will be handled by threshold matching)
        return cleaned;
    }
    
    return null;
}

// Extract metric value from document text
function extractMetricValue(text, subcategoryName, subcategoryData) {
    const name = subcategoryName.toLowerCase();
    const description = subcategoryData.description.toLowerCase();
    const unit = subcategoryData.unit.toLowerCase();
    
    // Try to find the metric in the text using various patterns
    let value = null;
    
    // Pattern 1: Look for the subcategory name followed by numbers
    const namePattern = new RegExp(`${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[^\\d]*([\\d.,]+)`, 'i');
    const nameMatch = text.match(namePattern);
    if (nameMatch) {
        value = parseFloat(nameMatch[1].replace(/,/g, ''));
    }
    
    // Pattern 2: Look for keywords from description
    if (value === null) {
        const keywords = description.split(' ').filter(w => w.length > 3);
        for (const keyword of keywords) {
            const keywordPattern = new RegExp(`${keyword}[^\\d]*([\\d.,]+)`, 'i');
            const keywordMatch = text.match(keywordPattern);
            if (keywordMatch) {
                value = parseFloat(keywordMatch[1].replace(/,/g, ''));
                break;
            }
        }
    }
    
    // Pattern 3: Look for percentage patterns
    if (value === null && (unit.includes('percentage') || unit.includes('%'))) {
        const percentPattern = /(\d+(?:\.\d+)?)\s*%/gi;
        const percentMatches = text.match(percentPattern);
        if (percentMatches) {
            // Try to find the most relevant percentage
            const percentages = percentMatches.map(m => parseFloat(m));
            // Use average or median as a fallback
            value = percentages.reduce((a, b) => a + b, 0) / percentages.length;
        }
    }
    
    // Pattern 4: Look for currency values
    if (value === null && (unit.includes('usd') || unit.includes('$') || unit.includes('dollar'))) {
        const currencyPattern = /\$[\s]*([\d.,]+)\s*(?:million|m|thousand|k|billion|b)?/gi;
        const currencyMatches = [...text.matchAll(currencyPattern)];
        if (currencyMatches.length > 0) {
            const values = currencyMatches.map(m => {
                let val = parseFloat(m[1].replace(/,/g, ''));
                const multiplier = (m[0].match(/million|m/i) ? 1000000 : 
                                   m[0].match(/billion|b/i) ? 1000000000 :
                                   m[0].match(/thousand|k/i) ? 1000 : 1);
                return val * multiplier;
            });
            value = values.reduce((a, b) => a + b, 0) / values.length;
        }
    }
    
    // Pattern 5: Look for ratios
    if (value === null && unit.includes('ratio')) {
        const ratioPattern = /(\d+(?:\.\d+)?)\s*:\s*(\d+(?:\.\d+)?)/gi;
        const ratioMatch = text.match(ratioPattern);
        if (ratioMatch) {
            const ratios = ratioMatch.map(r => {
                const parts = r.split(':');
                return parseFloat(parts[0]) / parseFloat(parts[1]);
            });
            value = ratios.reduce((a, b) => a + b, 0) / ratios.length;
        }
    }
    
    // Pattern 6: Look for days/years
    if (value === null && (unit.includes('day') || unit.includes('year'))) {
        const timePattern = /(\d+(?:\.\d+)?)\s*(?:days?|years?)/gi;
        const timeMatch = text.match(timePattern);
        if (timeMatch) {
            const times = timeMatch.map(t => parseFloat(t));
            value = times.reduce((a, b) => a + b, 0) / times.length;
        }
    }
    
    // Pattern 7: Look for counts
    if (value === null && unit.includes('count')) {
        const countPattern = /(\d+)\s*(?:incidents?|cases?|violations?|claims?|breaches?)/gi;
        const countMatch = text.match(countPattern);
        if (countMatch) {
            const counts = countMatch.map(c => parseFloat(c));
            value = counts.reduce((a, b) => a + b, 0);
        }
    }
    
    // Pattern 8: Look for status/compliance keywords
    if (value === null && unit.includes('status')) {
        if (text.match(/(?:all|full|complete|current|compliant|certified)/i)) {
            value = 0; // Low risk
        } else if (text.match(/(?:some|partial|pending|expired|non-compliant)/i)) {
            value = 50; // Medium risk
        } else if (text.match(/(?:none|missing|expired|non-compliant)/i)) {
            value = 100; // High risk
        }
    }
    
    return value;
}

// Calculate score based on threshold matching
function calculateScoreFromThreshold(value, thresholds, unit) {
    // If no value extracted, return a medium score
    if (value === null || value === undefined) {
        return 50; // Default medium risk
    }
    
    // Parse thresholds
    const lowThreshold = parseThreshold(thresholds.low, unit);
    const mediumThreshold = parseThreshold(thresholds.medium, unit);
    const highThreshold = parseThreshold(thresholds.high, unit);
    
    // Determine which threshold range the value falls into
    if (isInRange(value, lowThreshold)) {
        // Low risk: score 0-33
        return Math.floor(Math.random() * 33);
    } else if (isInRange(value, mediumThreshold)) {
        // Medium risk: score 34-66
        return 34 + Math.floor(Math.random() * 33);
    } else {
        // High risk: score 67-100
        return 67 + Math.floor(Math.random() * 34);
    }
}

// Parse threshold string into a range object
function parseThreshold(thresholdStr, unit) {
    const str = thresholdStr.toLowerCase().trim();
    
    // Handle percentage ranges like "> 95%" or "< 40%"
    if (str.includes('>')) {
        const num = parseFloat(str.match(/(\d+(?:\.\d+)?)/)?.[1] || '0');
        return { min: num, max: Infinity, type: 'greater' };
    }
    if (str.includes('<')) {
        const num = parseFloat(str.match(/(\d+(?:\.\d+)?)/)?.[1] || '0');
        return { min: -Infinity, max: num, type: 'less' };
    }
    
    // Handle ranges like "40-60%" or "$10K-$50K" or "1-3 years"
    if (str.includes('-')) {
        const parts = str.split('-');
        let min = parseFloat(parts[0].match(/(\d+(?:\.\d+)?)/)?.[1] || '0');
        let max = parseFloat(parts[1].match(/(\d+(?:\.\d+)?)/)?.[1] || '0');
        
        // Handle currency multipliers (K, M, B)
        if (parts[0].includes('k') || parts[0].includes('thousand')) min *= 1000;
        if (parts[0].includes('m') || parts[0].includes('million')) min *= 1000000;
        if (parts[0].includes('b') || parts[0].includes('billion')) min *= 1000000000;
        if (parts[1].includes('k') || parts[1].includes('thousand')) max *= 1000;
        if (parts[1].includes('m') || parts[1].includes('million')) max *= 1000000;
        if (parts[1].includes('b') || parts[1].includes('billion')) max *= 1000000000;
        
        return { min, max, type: 'range' };
    }
    
    // Handle status values
    if (str.includes('all current') || str.includes('full compliance') || 
        str.includes('compliant') || str.includes('certified') || str === '0') {
        return { min: 0, max: 0, type: 'status', statusValue: 'low' };
    }
    if (str.includes('some') || str.includes('partial') || str.includes('pending')) {
        return { min: 1, max: 1, type: 'status', statusValue: 'medium' };
    }
    if (str.includes('none') || str.includes('expired') || str.includes('non-compliant') || 
        str.includes('missing') || str.includes('not accredited')) {
        return { min: 2, max: 2, type: 'status', statusValue: 'high' };
    }
    
    // Handle "0 incidents" or "$0"
    if (str.match(/^\$?0/)) {
        return { min: 0, max: 0, type: 'exact' };
    }
    
    // Default: try to extract a single number
    const num = parseFloat(str.match(/(\d+(?:\.\d+)?)/)?.[1] || '0');
    return { min: num, max: num, type: 'exact' };
}

// Check if value is in threshold range
function isInRange(value, threshold) {
    if (threshold.type === 'greater') {
        return value > threshold.min;
    } else if (threshold.type === 'less') {
        return value < threshold.max;
    } else if (threshold.type === 'range') {
        return value >= threshold.min && value <= threshold.max;
    } else if (threshold.type === 'status') {
        // For status types, check if the extracted value matches the status
        if (typeof value === 'number') {
            return value === threshold.min;
        }
        // If value is a string status, compare directly
        return value === threshold.statusValue;
    } else {
        // Exact match with some tolerance
        return Math.abs(value - threshold.min) < 0.01;
    }
}

function displayResults(finalScore, categoryResults) {
    document.getElementById('overallScore').textContent = finalScore;
    
    let status, color;
    if (finalScore < 33) {
        status = '🟢 Low Risk';
        color = '#10b981';
    } else if (finalScore < 67) {
        status = '🟡 Medium Risk';
        color = '#f59e0b';
    } else {
        status = '🔴 High Risk';
        color = '#ef4444';
    }
    
    const statusEl = document.getElementById('overallStatus');
    statusEl.textContent = status;
    statusEl.style.color = color;

    const detailedDiv = document.getElementById('detailedResults');
    detailedDiv.innerHTML = '';

    for (const [category, data] of Object.entries(categoryResults)) {
        const categoryDiv = document.createElement('div');
        categoryDiv.className = 'result-category';
        
        let subcategoriesHtml = '';
        const params = riskParameters[currentIndustry][category];
        
        if (params.subcategories) {
            for (const [subName, subScore] of Object.entries(data.subcategories)) {
                let badgeClass = 'score-low';
                if (subScore >= 67) badgeClass = 'score-high';
                else if (subScore >= 34) badgeClass = 'score-medium';
                
                const subUnit = params.subcategories[subName].unit;
                
                subcategoriesHtml += `
                    <div class="subcategory-result">
                        <div>
                            <strong>${subName}</strong>
                            <div style="font-size: 12px; color: #718096;">${params.subcategories[subName].description}</div>
                            <div style="font-size: 11px; color: #667eea; font-weight: 600; margin-top: 2px;">Unit: ${subUnit}</div>
                        </div>
                        <span class="score-badge ${badgeClass}">${subScore}/100</span>
                    </div>
                `;
            }
        }
        
        let categoryBadgeClass = 'score-low';
        if (data.score >= 67) categoryBadgeClass = 'score-high';
        else if (data.score >= 34) categoryBadgeClass = 'score-medium';
        
        categoryDiv.innerHTML = `
            <div class="category-score-header">
                <div>
                    <h3 style="color: #2d3748;">${category}</h3>
                    <div style="font-size: 14px; color: #718096;">Weight: ${data.weight}%</div>
                </div>
                <span class="score-badge ${categoryBadgeClass}" style="font-size: 16px; padding: 8px 16px;">
                    ${data.score}/100
                </span>
            </div>
            ${subcategoriesHtml}
        `;
        
        detailedDiv.appendChild(categoryDiv);
    }
}

function resetAnalysis() {
    uploadedFiles = [];
    document.getElementById('step1').classList.add('active');
    document.getElementById('step2').classList.remove('active');
    document.getElementById('step3').classList.remove('active');
    document.getElementById('configSection').classList.remove('hidden');
    document.getElementById('uploadSection').classList.add('hidden');
    document.getElementById('resultsSection').classList.add('hidden');
    document.getElementById('documentList').innerHTML = '';
    document.getElementById('analyzeBtn').disabled = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function viewGeneratedPrompts() {
    // Generate prompts if not already generated
    if (!window.analysisPrompts) {
        generatePrompts();
    }
    
    const modal = document.getElementById('viewPromptsModal');
    const masterPromptDisplay = document.getElementById('masterPromptDisplay');
    const subcategoryPromptsDisplay = document.getElementById('subcategoryPromptsDisplay');
    
    // Display master prompt
    masterPromptDisplay.value = window.analysisPrompts.masterPrompt;
    
    // Display subcategory prompts
    subcategoryPromptsDisplay.innerHTML = '';
    
    for (const [key, prompt] of Object.entries(window.analysisPrompts.subcategoryPrompts)) {
        const [category, subcategory] = key.split('::');
        const promptDiv = document.createElement('div');
        promptDiv.style.marginBottom = '20px';
        promptDiv.style.padding = '15px';
        promptDiv.style.background = '#f7fafc';
        promptDiv.style.borderRadius = '8px';
        promptDiv.style.border = '1px solid #e2e8f0';
        promptDiv.innerHTML = `
            <div style="font-weight: 600; color: #2d3748; margin-bottom: 8px;">
                ${category} → ${subcategory}
            </div>
            <textarea readonly 
                      style="width: 100%; min-height: 150px; padding: 10px; border: 1px solid #e2e8f0; border-radius: 6px; 
                             font-family: 'Courier New', monospace; font-size: 11px; background: white; color: #2d3748;"
                      >${prompt}</textarea>
        `;
        subcategoryPromptsDisplay.appendChild(promptDiv);
    }
    
    modal.classList.add('active');
}

function closeViewPromptsModal() {
    document.getElementById('viewPromptsModal').classList.remove('active');
}

function copyMasterPrompt() {
    const masterPromptDisplay = document.getElementById('masterPromptDisplay');
    masterPromptDisplay.select();
    document.execCommand('copy');
    alert('Master prompt copied to clipboard!');
}

function toggleTechStackView() {
    const techSection = document.getElementById('techStackSection');
    const wizardSteps = document.getElementById('wizardSteps');
    const configSection = document.getElementById('configSection');
    const uploadSection = document.getElementById('uploadSection');
    const resultsSection = document.getElementById('resultsSection');
    
    if (techSection.classList.contains('hidden')) {
        techSection.classList.remove('hidden');
        wizardSteps.classList.add('hidden');
        configSection.classList.add('hidden');
        uploadSection.classList.add('hidden');
        resultsSection.classList.add('hidden');
    } else {
        techSection.classList.add('hidden');
        wizardSteps.classList.remove('hidden');
        
        if (document.getElementById('step3').classList.contains('active')) {
            resultsSection.classList.remove('hidden');
        } else if (document.getElementById('step2').classList.contains('active')) {
            uploadSection.classList.remove('hidden');
        } else {
            configSection.classList.remove('hidden');
        }
    }
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Initialize PDF.js worker
if (typeof pdfjsLib !== 'undefined') {
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
}

// API Key management
function saveApiKey() {
    const apiKeyInput = document.getElementById('apiKeyInput');
    openAIApiKey = apiKeyInput.value.trim();
    localStorage.setItem('openai_api_key', openAIApiKey);
    
    if (openAIApiKey) {
        apiKeyInput.style.borderColor = '#10b981';
        console.log('API key saved');
    } else {
        apiKeyInput.style.borderColor = '#e2e8f0';
    }
}

function toggleApiKeyVisibility() {
    const apiKeyInput = document.getElementById('apiKeyInput');
    if (apiKeyInput.type === 'password') {
        apiKeyInput.type = 'text';
    } else {
        apiKeyInput.type = 'password';
    }
}

// Load API key on page load
async function loadApiKey() {
    const apiKeyInput = document.getElementById('apiKeyInput');
    
    // Check if API key is configured on server
    try {
        const configResponse = await fetch('/api/config');
        const config = await configResponse.json();
        
        if (config.hasApiKey) {
            // API key is configured on server
            if (apiKeyInput) {
                apiKeyInput.placeholder = 'API key configured on server';
                apiKeyInput.disabled = true;
                apiKeyInput.style.borderColor = '#10b981';
                apiKeyInput.style.background = '#ecfdf5';
            }
            console.log('✅ OpenAI API key configured on server');
        } else {
            // Use localStorage key if available
            if (apiKeyInput && openAIApiKey) {
                apiKeyInput.value = openAIApiKey;
                apiKeyInput.style.borderColor = '#10b981';
            }
        }
    } catch (error) {
        console.log('Could not check server config, using localStorage');
        if (apiKeyInput && openAIApiKey) {
            apiKeyInput.value = openAIApiKey;
            apiKeyInput.style.borderColor = '#10b981';
        }
    }
}

// Initialize
loadIndustryParameters();
// Generate initial prompts
generatePrompts();
// Load API key
loadApiKey();
