import * as fs from 'fs';
import * as path from 'path';

/**
 * Fixes migration.sql by removing generated columns (balance, total_amount) 
 * from INSERT INTO payments statements
 */
function fixMigrationFile(): void {
  const migrationPath = path.join(__dirname, '../models/migration.sql');
  
  console.log('🔧 Fixing migration.sql file...');
  console.log(`📄 File: ${migrationPath}`);
  
  if (!fs.existsSync(migrationPath)) {
    console.error(`❌ Migration file not found: ${migrationPath}`);
    process.exit(1);
  }
  
  let content = fs.readFileSync(migrationPath, 'utf8');
  const originalLength = content.length;
  let fixedCount = 0;
  
  // Use regex to find and fix INSERT INTO payments statements
  // Match the entire INSERT statement including multiline values
  const lines = content.split('\n');
  const fixedLines: string[] = [];
  let inInsertStatement = false;
  let insertBuffer: string[] = [];
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    
    // Check if this line starts an INSERT INTO payments statement
    if (line.trim().startsWith('INSERT INTO payments')) {
      inInsertStatement = true;
      insertBuffer = [line];
      
      // Check if the statement ends on the same line
      if (line.trim().endsWith(';')) {
        const fixed = fixInsertStatement(insertBuffer.join('\n'));
        fixedLines.push(fixed);
        insertBuffer = [];
        inInsertStatement = false;
        if (fixed !== insertBuffer.join('\n')) {
          fixedCount++;
        }
      }
    } else if (inInsertStatement) {
      insertBuffer.push(line);
      
      // Check if this line ends the INSERT statement
      if (line.trim().endsWith(';')) {
        const fixed = fixInsertStatement(insertBuffer.join('\n'));
        fixedLines.push(fixed);
        insertBuffer = [];
        inInsertStatement = false;
        if (fixed !== insertBuffer.join('\n')) {
          fixedCount++;
        }
      }
    } else {
      fixedLines.push(line);
    }
  }
  
  // Handle any remaining buffer
  if (insertBuffer.length > 0) {
    const fixed = fixInsertStatement(insertBuffer.join('\n'));
    fixedLines.push(fixed);
    if (fixed !== insertBuffer.join('\n')) {
      fixedCount++;
    }
  }
  
  const newContent = fixedLines.join('\n');
  
  if (fixedCount > 0 || newContent !== content) {
    fs.writeFileSync(migrationPath, newContent, 'utf8');
    console.log(`✅ Fixed ${fixedCount} INSERT statements`);
    console.log(`📊 File size: ${originalLength} → ${newContent.length} characters`);
  } else {
    console.log('✅ No fixes needed - file is already correct');
  }
}

function fixInsertStatement(insertStmt: string): string {
  // Check if this INSERT statement contains balance or total_amount
  if (!insertStmt.includes('"balance"') && !insertStmt.includes('"total_amount"')) {
    return insertStmt;
  }
  
  // Extract columns part
  const columnsMatch = insertStmt.match(/INSERT INTO payments\s*\(([^)]+)\)/);
  if (!columnsMatch) {
    return insertStmt;
  }
  
  const columnsPart = columnsMatch[1];
  const columns = columnsPart.split(',').map(col => col.trim());
  
  // Find indices of balance and total_amount
  const balanceIndex = columns.findIndex(col => 
    col.replace(/"/g, '').trim() === 'balance'
  );
  const totalAmountIndex = columns.findIndex(col => 
    col.replace(/"/g, '').trim() === 'total_amount'
  );
  
  if (balanceIndex === -1 && totalAmountIndex === -1) {
    return insertStmt;
  }
  
  // Remove balance and total_amount columns
  const newColumns = columns.filter((col, idx) => 
    idx !== balanceIndex && idx !== totalAmountIndex
  );
  
  // Extract VALUES part - this is tricky because values can span multiple lines
  const valuesMatch = insertStmt.match(/VALUES\s*\((.+)\)\s*;$/s);
  if (!valuesMatch) {
    return insertStmt;
  }
  
  const valuesPart = valuesMatch[1];
  
  // Parse values carefully - split by comma but respect quotes and parentheses
  const values = parseSqlValues(valuesPart);
  
  // Remove values at balance and total_amount indices
  const indicesToRemove = [balanceIndex, totalAmountIndex]
    .filter(idx => idx !== -1)
    .sort((a, b) => b - a); // Sort descending
  
  indicesToRemove.forEach(idx => {
    if (idx < values.length) {
      values.splice(idx, 1);
    }
  });
  
  // Reconstruct the INSERT statement
  const newColumnsStr = newColumns.join(', ');
  const newValuesStr = values.join(', ');
  const newInsert = insertStmt.replace(
    /INSERT INTO payments\s*\([^)]+\)\s*VALUES\s*\(.+\)\s*;$/s,
    `INSERT INTO payments (${newColumnsStr}) VALUES (${newValuesStr});`
  );
  
  return newInsert;
}

function parseSqlValues(valuesStr: string): string[] {
  const values: string[] = [];
  let currentValue = '';
  let inQuotes = false;
  let quoteChar = '';
  let parenDepth = 0;
  
  for (let i = 0; i < valuesStr.length; i++) {
    const char = valuesStr[i];
    const prevChar = i > 0 ? valuesStr[i - 1] : '';
    
    if ((char === '"' || char === "'") && prevChar !== '\\') {
      if (!inQuotes) {
        inQuotes = true;
        quoteChar = char;
      } else if (char === quoteChar) {
        inQuotes = false;
        quoteChar = '';
      }
      currentValue += char;
    } else if (char === '(' && !inQuotes) {
      parenDepth++;
      currentValue += char;
    } else if (char === ')' && !inQuotes) {
      parenDepth--;
      currentValue += char;
    } else if (char === ',' && !inQuotes && parenDepth === 0) {
      values.push(currentValue.trim());
      currentValue = '';
    } else {
      currentValue += char;
    }
  }
  
  if (currentValue.trim()) {
    values.push(currentValue.trim());
  }
  
  return values;
}

// Run if called directly
if (require.main === module) {
  try {
    fixMigrationFile();
    console.log('\n🎉 Migration file fixed successfully!');
    process.exit(0);
  } catch (error: any) {
    console.error('\n❌ Error fixing migration file:', error.message);
    process.exit(1);
  }
}

export { fixMigrationFile };

