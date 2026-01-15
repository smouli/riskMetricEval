# Evaluation Guide for Risk Metric Evaluation Platform

This guide will help you test and evaluate all features of the platform.

## Quick Start Evaluation

### 1. Start the Server

```bash
npm start
```

Then open `http://localhost:3000` in your browser.

### 2. Test Prompt Generation

#### Test Adding a New Category:
1. Click "➕ Add New Category"
2. Fill in:
   - Category Name: `Test Category`
   - Weight: `15`
   - Description: `This is a test category`
   - Unit: `Mixed`
3. Click "Add Category"
4. Click "📝 View Generated Prompts"
5. Verify the master prompt includes your new category

#### Test Adding a New Subcategory:
1. Under any category, click "➕ Add Subcategory"
2. Fill in:
   - Subcategory Name: `Test Metric`
   - Description: `This measures test values`
   - Unit: `Percentage`
   - Low Threshold: `> 80%`
   - Medium Threshold: `60-80%`
   - High Threshold: `< 60%`
3. Click "Add Subcategory"
4. Click "📝 View Generated Prompts"
5. Verify:
   - A new subcategory prompt exists for "Test Category → Test Metric"
   - The master prompt includes this subcategory

### 3. Test Document Analysis (Without OpenAI)

The system works without an API key using pattern matching:

1. Create a test document (text file) with content like:
   ```
   Financial Report
   Revenue from top 5 clients: 45%
   DSO (Days Sales Outstanding): 60 days
   Contract Renewal Rate: 75%
   EBITDA Margin: 18%
   ```

2. Upload the document
3. Click "🚀 Start Analysis"
4. Verify scores are calculated based on extracted values

### 4. Test Document Analysis (With OpenAI)

1. Get an OpenAI API key from https://platform.openai.com/api-keys
2. Enter the API key in the header field
3. Upload a document (PDF or text file)
4. Click "🚀 Start Analysis"
5. Check browser console (F12) for API calls
6. Verify results show AI-extracted values

## Detailed Evaluation Checklist

### ✅ Prompt Generation
- [ ] Adding a category creates a prompt block
- [ ] Adding a subcategory creates a prompt block
- [ ] Master prompt includes all categories/subcategories
- [ ] Deleting a category removes it from prompts
- [ ] Deleting a subcategory removes it from prompts
- [ ] Changing industry regenerates prompts

### ✅ Document Upload
- [ ] PDF files are parsed correctly
- [ ] Text files (.txt) are read correctly
- [ ] Multiple files can be uploaded
- [ ] File status shows "Parsed" after reading
- [ ] File size is displayed

### ✅ Analysis (Pattern Matching)
- [ ] Percentages are extracted (e.g., "45%")
- [ ] Currency values are extracted (e.g., "$10M")
- [ ] Days/years are extracted (e.g., "60 days")
- [ ] Ratios are extracted (e.g., "2.5:1")
- [ ] Counts are extracted (e.g., "5 incidents")
- [ ] Scores are calculated based on thresholds

### ✅ Analysis (OpenAI API)
- [ ] API key is saved in localStorage
- [ ] API calls are made to OpenAI
- [ ] JSON response is parsed correctly
- [ ] Extracted values are used for scoring
- [ ] Falls back to pattern matching if API fails

### ✅ Results Display
- [ ] Overall risk score is displayed
- [ ] Risk status (Low/Medium/High) is correct
- [ ] Category scores are shown
- [ ] Subcategory scores are shown
- [ ] Scores match threshold ranges

### ✅ UI/UX
- [ ] All text is readable (no white on white)
- [ ] Buttons are clickable
- [ ] Modals open and close correctly
- [ ] Forms validate input
- [ ] Weight totals are calculated correctly

## Test Scenarios

### Scenario 1: IT Services Industry
1. Select "IT Services" industry
2. Upload a document mentioning:
   - "Top 5 client revenue: 50%"
   - "SLA compliance: 90%"
   - "Annual attrition: 20%"
3. Verify scores reflect these values

### Scenario 2: Financial Services Industry
1. Select "Financial Services" industry
2. Upload a document mentioning:
   - "Current ratio: 1.5"
   - "Compliance violations: 2"
   - "Regulatory fines: $5M"
3. Verify scores reflect these values

### Scenario 3: Custom Category
1. Add a new category "Vendor Risk"
2. Add subcategory "Vendor Count" with thresholds
3. Upload document mentioning vendor information
4. Verify the new category is analyzed

## Debugging Tips

### View Generated Prompts
- Click "📝 View Generated Prompts" to see what will be sent to OpenAI
- Copy the master prompt to test manually

### Browser Console
- Open Developer Tools (F12)
- Check Console tab for:
  - Prompt generation logs
  - API call logs
  - Error messages

### Network Tab
- Check Network tab to see:
  - OpenAI API requests
  - Response times
  - Error responses

## Common Issues

### Prompts Not Updating
- Check browser console for errors
- Verify `generatePrompts()` is called after adding categories
- Refresh the page to regenerate prompts

### OpenAI API Errors
- Verify API key is correct
- Check API key has credits
- Check browser console for error messages
- System will fall back to pattern matching

### Scores Not Calculating
- Verify thresholds are set correctly
- Check document contains relevant metrics
- Verify unit of measure matches extracted values

## Performance Testing

1. **Small Document** (< 1 page)
   - Should analyze quickly
   - Pattern matching: < 1 second
   - OpenAI: 2-5 seconds

2. **Medium Document** (5-10 pages)
   - Pattern matching: < 2 seconds
   - OpenAI: 5-15 seconds

3. **Large Document** (> 20 pages)
   - May be chunked for OpenAI
   - Check console for chunking logs

## Next Steps

After evaluation:
1. Document any issues found
2. Test with real due diligence documents
3. Refine prompts based on results
4. Adjust thresholds as needed
5. Consider adding more industries/categories

