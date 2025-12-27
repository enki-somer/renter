# Contract HTML Template Issue Report

## Issue Summary
The contract HTML template conversion from markdown to HTML with RTL support is experiencing issues with variable replacement, styling consistency, and PDF generation. The template uses Handlebars syntax (`{{variable}}`) but there are discrepancies between the template placeholders, the service variable names, and the hardcoded styles in the PDF service.

## Detailed Problem Description

### 1. Template Syntax and Variable Mapping
**Location**: `contract.html` (root directory)

**Status**: ✅ **VERIFIED - All variables match**

**Verification Results**:
- Template uses Handlebars syntax: `{{variable}}` ✅
- All 13 template variables have corresponding values in backend service ✅

**Template Variables Found**:
- `{{contract_Date}}` → `contract_Date` ✅
- `{{tenant_name}}` → `tenant_name` ✅
- `{{ID_number}}` → `ID_number` ✅ (alias for `nationaID_number`)
- `{{mobile_number}}` → `mobile_number` ✅
- `{{unit_number}}` → `unit_number` ✅
- `{{floor_number}}` → `floor_number` ✅
- `{{building_name}}` → `building_name` ✅
- `{{calculated_period}}` → `calculated_period` ✅
- `{{start_lease_date}}` → `start_lease_date` ✅
- `{{end_lease_date}}` → `end_lease_date` ✅
- `{{rent_amount}}` → `rent_amount` ✅
- `{{insurance_amount}}` → `insurance_amount` ✅
- `{{services_fee}}` → `services_fee` ✅

**Backend Service Variables** (`apps/backend/src/services/template.service.ts:118-133`):
```typescript
{
  contract_Date: this.formatDate(now),
  tenant_name: lease.renter_name || '',
  nationaID_number: nationalId,  // ⚠️ TYPO: "nationaID" but not used in template
  ID_number: nationalId,           // ✅ Used in template (alias)
  mobile_number: lease.renter_phone || '',
  unit_number: lease.unit_number || '',
  floor_number: lease.floor_number || 0,
  building_name: lease.building_name_ar || '',
  rent_amount: this.formatNumber(lease.rent_amount),
  insurance_amount: this.formatNumber(lease.insurance_amount),
  services_fee: this.formatNumber(lease.services_fee),
  start_lease_date: this.formatDate(lease.lease_start_date),
  end_lease_date: lease.lease_end_date ? this.formatDate(lease.lease_end_date) : 'غير محدد',
  calculated_period: this.calculatePeriod(lease.lease_start_date, lease.lease_end_date),
}
```

**Note**: There is a typo in `nationaID_number` (should be `nationalID_number`), but it's not used in the template. The template correctly uses `ID_number` which is provided as an alias.

### 2. PDF Service Style Synchronization Issue
**Location**: `apps/backend/src/services/contract-pdf.service.ts:116-218`

**Issue**: 
The PDF service has hardcoded CSS styles in the `getTemplateStyles()` method that may not match the current `contract.html` template. The styles were manually copied and may be out of sync.

**Current Hardcoded Styles Include**:
- Basic RTL styling
- Bismillah styling (`.bismillah`, `h1 .bismillah`)
- Center alignment classes
- Section titles, indentation, lists

**Problem**: 
- When `contract.html` is updated, the hardcoded styles in `contract-pdf.service.ts` must be manually updated
- This creates a maintenance burden and potential for inconsistencies
- The bismillah element structure changed (now inside `<h1>` as `<span class="bismillah">`) but PDF service styles may not reflect this

**Evidence**:
- Line 122 in `contract.html`: `<h1>عــقـــد إيــجــار<br><span class="bismillah">بسم الله الرحمن الرحيم</span></h1>`
- PDF service has styles for both `h1 .bismillah` and standalone `.bismillah` classes

### 3. Frontend Rendering Issues
**Location**: `apps/frontend/src/components/contract/ContractPreview.tsx`

**Issue**: 
- DOMPurify sanitization may be stripping important HTML structure
- Inline styles applied via React may conflict with template styles
- The component applies additional RTL styles that may override template styles

**Current Sanitization** (Line 96-100):
```typescript
const sanitizedHTML = html ? DOMPurify.sanitize(html, {
  ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'u', 'h1', 'h2', 'h3', 'ul', 'ol', 'li', 'div', 'span', 'footer', 'html', 'head', 'body', 'style', 'meta', 'title'],
  ALLOWED_ATTR: ['class', 'dir', 'style', 'lang', 'charset', 'type', 'id'],
  KEEP_CONTENT: true,
}) : '';
```

**Potential Issues**:
- `span` tag is allowed, but nested structure might be affected
- Style tag is allowed, but inline styles might conflict

### 4. Template Path Resolution
**Location**: `apps/backend/src/services/template.service.ts:11-15`

**Issue**: 
The template path is resolved relative to the compiled JavaScript location:
```typescript
const projectRoot = path.resolve(__dirname, '../../../../');
return path.join(projectRoot, 'contract.html');
```

**Potential Problem**: 
- In production/build environments, `__dirname` points to `dist/` directory
- Path resolution might fail if the build structure changes
- No error handling if template file is missing at runtime

## Debugging Attempts Made

### Attempt 1: Template Conversion
**Action**: Converted `contract.md` to `contract.html` with proper RTL support
**Result**: ✅ Successfully created HTML file with all content
**Files Modified**: `contract.html`

### Attempt 2: Placeholder Syntax Update
**Action**: User manually changed placeholders from `{variable}` to `{{variable}}` for Handlebars compatibility
**Result**: ✅ Syntax now matches Handlebars requirements
**Files Modified**: `contract.html` (user modification)

### Attempt 3: Bismillah Styling
**Action**: User added bismillah styling and moved it inside `<h1>` tag
**Result**: ✅ HTML structure updated
**Files Modified**: `contract.html` (user modification)
**Issue**: PDF service styles may not reflect this change

### Attempt 4: Services Fee Placeholder
**Action**: User added `{{services_fee}}` placeholder in المادة (5)
**Result**: ✅ Placeholder added, variable exists in backend service
**Files Modified**: `contract.html` (user modification)

## Current State Analysis

### Working Components
1. ✅ Template file exists at root: `contract.html`
2. ✅ Handlebars syntax is correct: `{{variable}}`
3. ✅ All required variables are provided by `TemplateService.getTemplateVariables()`
4. ✅ RTL styling is properly configured
5. ✅ HTML structure is complete with all 17 articles (المادة)

### Potential Issues
1. ⚠️ **Variable Name Typo**: `nationaID_number` in template service (line 121) - has typo but alias `ID_number` is provided
2. ⚠️ **PDF Service Style Sync**: Hardcoded styles in PDF service may not match current template
3. ⚠️ **Template Path**: May fail in production if build structure differs
4. ⚠️ **Frontend Sanitization**: May affect nested HTML structure
5. ⚠️ **Bismillah Rendering**: New structure (`<span>` inside `<h1>`) may not render correctly in PDF

## Recommended Next Steps for Expert Review

### 1. Verify Variable Mapping
- Check if all `{{variable}}` placeholders in `contract.html` have corresponding values in `TemplateService.getTemplateVariables()`
- Verify variable names match exactly (case-sensitive)
- Test with actual lease data to ensure all variables are populated

### 2. Synchronize PDF Service Styles
- Extract styles from `contract.html` dynamically instead of hardcoding
- Or create a shared style constant that both template and PDF service use
- Test PDF generation to ensure bismillah renders correctly

### 3. Test Template Path Resolution
- Verify template path resolution works in production build
- Add error handling for missing template file
- Consider using absolute path or environment variable

### 4. Frontend Rendering Test
- Test HTML rendering in browser to verify DOMPurify doesn't break structure
- Check if inline styles conflict with template styles
- Verify RTL rendering is correct

### 5. End-to-End Testing
- Generate contract HTML for a test lease
- Verify all placeholders are replaced
- Generate PDF and verify formatting
- Check frontend preview matches PDF output

## Files Involved

1. **Template File**: `contract.html` (root)
2. **Backend Service**: `apps/backend/src/services/template.service.ts`
3. **HTML Service**: `apps/backend/src/services/contract-html.service.ts`
4. **PDF Service**: `apps/backend/src/services/contract-pdf.service.ts`
5. **Routes**: `apps/backend/src/routes/contract.routes.ts`
6. **Frontend Component**: `apps/frontend/src/components/contract/ContractPreview.tsx`
7. **API Client**: `apps/frontend/src/lib/api.ts` (contractApi)

## Error Scenarios to Test

1. **Missing Template File**: What happens if `contract.html` doesn't exist?
2. **Missing Variables**: What if a lease doesn't have all required data?
3. **Invalid HTML**: What if template has syntax errors?
4. **PDF Generation Failure**: What if Playwright fails to generate PDF?
5. **Frontend Rendering**: What if DOMPurify strips required elements?

## Additional Context

- The system uses Handlebars for template compilation
- PDF generation uses Playwright (headless Chromium)
- Frontend uses DOMPurify for XSS protection
- Template is stored in database after generation (`contract_html_filled`, `contract_html_edited`)
- Users can edit the HTML after generation, which is stored as `contract_html_edited`

## Last Action Taken

User manually updated `contract.html` to:
- Change placeholders from `{variable}` to `{{variable}}`
- Add bismillah styling and restructure it inside `<h1>` tag
- Add `{{services_fee}}` placeholder
- Add extensive CSS for bismillah centering with `!important` flags

The issue is that these changes may not be reflected in:
- PDF service hardcoded styles
- Frontend rendering (if styles conflict)
- Template variable mapping verification

## Troubleshooting Checklist

### To Identify the Specific Issue:

1. **Check Backend Logs**
   - Look for errors in `ContractHTMLService.getContractHTML()`
   - Check `TemplateService.fillContractTemplate()` errors
   - Verify template file is found at expected path

2. **Test Template Reading**
   - Verify `contract.html` exists at project root
   - Check file permissions (readable by Node.js process)
   - Verify file encoding is UTF-8

3. **Test Variable Replacement**
   - Generate HTML for a test lease
   - Check if all `{{variable}}` placeholders are replaced
   - Verify no `{{variable}}` remain in output

4. **Test PDF Generation**
   - Check Playwright installation: `npx playwright install chromium`
   - Verify PDF service can read HTML
   - Check if styles are applied correctly in PDF
   - Verify bismillah renders correctly

5. **Test Frontend Rendering**
   - Check browser console for errors
   - Verify DOMPurify doesn't strip required elements
   - Check if RTL direction is applied
   - Verify fonts load correctly

6. **Database State**
   - Check if `contract_html_filled` column exists
   - Check if `contract_html_edited` column exists
   - Verify lease record exists in database
   - Check if HTML is stored correctly in database

### Common Error Scenarios:

**Error: "Contract template not found"**
- **Cause**: Template path resolution fails
- **Fix**: Verify `contract.html` exists at project root, check path resolution in production

**Error: "Lease not found"**
- **Cause**: Invalid lease ID or database query fails
- **Fix**: Verify lease ID is valid UUID, check database connection

**Error: "Playwright is not installed"**
- **Cause**: Playwright not installed or Chromium not downloaded
- **Fix**: Run `npm install playwright && npx playwright install chromium`

**Issue: Variables not replaced**
- **Cause**: Handlebars compilation fails or variable names don't match
- **Fix**: Check variable names match exactly, verify Handlebars syntax

**Issue: PDF styles incorrect**
- **Cause**: Hardcoded styles in PDF service don't match template
- **Fix**: Update `getTemplateStyles()` method or extract styles dynamically

**Issue: Frontend rendering broken**
- **Cause**: DOMPurify strips elements or styles conflict
- **Fix**: Adjust DOMPurify config, check inline style conflicts

## Specific Areas Requiring Expert Attention

### Priority 1: PDF Service Style Synchronization
**File**: `apps/backend/src/services/contract-pdf.service.ts:116-218`
**Issue**: Styles are hardcoded and may be out of sync with `contract.html`
**Recommendation**: 
- Extract styles dynamically from template file, OR
- Create shared style constant, OR
- Read styles from template HTML directly

### Priority 2: Template Path Resolution
**File**: `apps/backend/src/services/template.service.ts:11-15`
**Issue**: Path resolution may fail in production builds
**Recommendation**:
- Add error handling for missing template
- Use environment variable for template path
- Verify path resolution in production environment

### Priority 3: Frontend Style Conflicts
**File**: `apps/frontend/src/components/contract/ContractPreview.tsx:156-168`
**Issue**: Inline styles may override template styles
**Recommendation**:
- Review style specificity
- Ensure template styles take precedence
- Test RTL rendering in browser

### Priority 4: Bismillah Rendering
**Files**: `contract.html:122`, `contract-pdf.service.ts:143-149`
**Issue**: New structure (`<span>` inside `<h1>`) may not render correctly
**Recommendation**:
- Test PDF generation with new structure
- Verify CSS selectors match HTML structure
- Check if Playwright renders nested elements correctly

