import { APP_CONFIG } from '@/config/appConfig';
import { CONSTANTS } from '@/config/constants';
import { NAMING_CONVENTIONS, validateNaming } from '@/config/namingConventions';
export interface ConsistencyIssue {
  type: 'error' | 'warning' | 'info';
  message: string;
  file?: string;
  line?: number;
  suggestion?: string;
}

export interface ConsistencyReport {
  issues: ConsistencyIssue[];
  summary: {
    total: number;
    errors: number;
    warnings: number;
    infos: number;
  };
}

export class ConsistencyChecker {
  private issues: ConsistencyIssue[] = [];
  checkNamingConventions(code: string, fileName: string): ConsistencyIssue[] {
    const issues: ConsistencyIssue[] = [];
    const variableRegex = /(?:const|let|var)\s+([a-zA-Z_$][a-zA-Z0-9_$]*)/g;
    let match;
    
    while ((match = variableRegex.exec(code)) !== null) {
      const variableName = match[1];
      
      if (variableName === variableName.toUpperCase() && variableName.includes('_')) {
        if (!validateNaming.isUpperSnakeCase(variableName)) {
          issues.push({
            type: 'warning',
            message: `Constant "${variableName}" should follow UPPER_SNAKE_CASE`,
            file: fileName,
            suggestion: `Consider renaming to ${variableName.toUpperCase().replace(/[^A-Z0-9]/g, '_')}`
          });
        }
      }
      else if (variableName.startsWith('handle') || variableName.startsWith('on')) {
        if (!validateNaming.isCamelCase(variableName)) {
          issues.push({
            type: 'warning',
            message: `Function "${variableName}" should follow camelCase`,
            file: fileName,
            suggestion: `Consider renaming to ${variableName.charAt(0).toLowerCase() + variableName.slice(1)}`
          });
        }
      }
    }
    
    return issues;
  }

  checkMagicNumbers(code: string, fileName: string): ConsistencyIssue[] {
    const issues: ConsistencyIssue[] = [];
    const magicNumberRegex = /(?<!\/\/.*?)(?<!['"`].*?['"`])\b(\d+(?:\.\d+)?)\b(?!\s*[;,\)\]}])/g;
    let match;
    
    while ((match = magicNumberRegex.exec(code)) !== null) {
      const number = match[1];
      const numValue = parseFloat(number);
      
      if ([0, 1, -1, 100, 1000].includes(numValue)) continue;
      
      issues.push({
        type: 'warning',
        message: `Magic number "${number}" found. Consider using a constant.`,
        file: fileName,
        suggestion: `Define a constant in constants.ts: ${number.toUpperCase().replace(/\./g, '_')} = ${number}`
      });
    }
    
    return issues;
  }

  checkUnusedImports(code: string, fileName: string): ConsistencyIssue[] {
    const issues: ConsistencyIssue[] = [];
    const importRegex = /import\s+(?:{[^}]+}|\w+)\s+from\s+['"`]([^'"`]+)['"`]/g;
    const imports: string[] = [];
    let match;
    
    while ((match = importRegex.exec(code)) !== null) {
      imports.push(match[1]);
    }
    
    for (const importPath of imports) {
      const importName = importPath.split('/').pop()?.replace(/\.(ts|tsx|js|jsx)$/, '') || '';
      
      if (!code.includes(importName) && !code.includes('*')) {
        issues.push({
          type: 'info',
          message: `Potentially unused import: "${importPath}"`,
          file: fileName,
          suggestion: 'Remove if not used'
        });
      }
    }
    
    return issues;
  }

  checkHardcodedColors(code: string, fileName: string): ConsistencyIssue[] {
    const issues: ConsistencyIssue[] = [];
    const hexColorRegex = /#[0-9a-fA-F]{3,6}/g;
    let match;
    
    while ((match = hexColorRegex.exec(code)) !== null) {
      const color = match[0];
      const colorValues = Object.values(CONSTANTS.WINDOW_COLORS);
      if (!colorValues.includes(color)) {
        issues.push({
          type: 'warning',
          message: `Hardcoded color "${color}" found. Consider using a constant.`,
          file: fileName,
          suggestion: `Define in constants.ts or use existing color constant`
        });
      }
    }
    
    return issues;
  }

  checkSpacing(code: string, fileName: string): ConsistencyIssue[] {
    const issues: ConsistencyIssue[] = [];
    const lines = code.split('\n');
    let expectedIndent = 0;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmedLine = line.trim();
      
      if (trimmedLine === '') continue;
      
      const currentIndent = line.length - line.trimStart().length;
      
      if (currentIndent % 2 !== 0 && currentIndent > 0) {
        issues.push({
          type: 'warning',
          message: `Inconsistent indentation on line ${i + 1}`,
          file: fileName,
          line: i + 1,
          suggestion: 'Use consistent 2-space or 4-space indentation'
        });
      }
    }
    
    return issues;
  }

  checkErrorHandling(code: string, fileName: string): ConsistencyIssue[] {
    const issues: ConsistencyIssue[] = [];
    const asyncFunctionRegex = /async\s+function\s+\w+[^{]*{/g;
    let match;
    
    while ((match = asyncFunctionRegex.exec(code)) !== null) {
      const functionStart = match.index;
      const functionEnd = code.indexOf('}', functionStart);
      const functionBody = code.substring(functionStart, functionEnd);
      
      if (!functionBody.includes('try') && !functionBody.includes('catch')) {
        issues.push({
          type: 'warning',
          message: 'Async function without error handling found',
          file: fileName,
          suggestion: 'Add try-catch block for error handling'
        });
      }
    }
    
    return issues;
  }

  checkFile(code: string, fileName: string): ConsistencyReport {
    const allIssues: ConsistencyIssue[] = [
      ...this.checkNamingConventions(code, fileName),
      ...this.checkMagicNumbers(code, fileName),
      ...this.checkUnusedImports(code, fileName),
      ...this.checkHardcodedColors(code, fileName),
      ...this.checkSpacing(code, fileName),
      ...this.checkErrorHandling(code, fileName),
    ];

    const summary = {
      total: allIssues.length,
      errors: allIssues.filter(issue => issue.type === 'error').length,
      warnings: allIssues.filter(issue => issue.type === 'warning').length,
      infos: allIssues.filter(issue => issue.type === 'info').length,
    };

    return {
      issues: allIssues,
      summary,
    };
  }

  checkFiles(files: { name: string; content: string }[]): ConsistencyReport {
    const allIssues: ConsistencyIssue[] = [];
    
    for (const file of files) {
      const report = this.checkFile(file.content, file.name);
      allIssues.push(...report.issues);
    }

    const summary = {
      total: allIssues.length,
      errors: allIssues.filter(issue => issue.type === 'error').length,
      warnings: allIssues.filter(issue => issue.type === 'warning').length,
      infos: allIssues.filter(issue => issue.type === 'info').length,
    };

    return {
      issues: allIssues,
      summary,
    };
  }
}

export const consistencyUtils = {
  isConsistentWithConstants: (value: any, constantType: keyof typeof CONSTANTS): boolean => {
    const constants = CONSTANTS[constantType];
    return Object.values(constants).includes(value);
  },

  getConsistentValue: (value: any, constantType: keyof typeof CONSTANTS): any => {
    const constants = CONSTANTS[constantType];
    const found = Object.entries(constants).find(([_, val]) => val === value);
    return found ? found[0] : value;
  },

  validateNaming: (name: string, type: keyof typeof NAMING_CONVENTIONS.VARIABLES): boolean => {
    const convention = NAMING_CONVENTIONS.VARIABLES[type];
    switch (type) {
      case 'CONSTANTS':
        return validateNaming.isUpperSnakeCase(name);
      case 'FUNCTIONS':
      case 'HOOKS':
      case 'PROPS':
      case 'STATE':
      case 'REFS':
        return validateNaming.isCamelCase(name);
      case 'COMPONENTS':
        return validateNaming.isPascalCase(name);
      default:
        return true;
    }
  },
};

export const consistencyChecker = new ConsistencyChecker();
