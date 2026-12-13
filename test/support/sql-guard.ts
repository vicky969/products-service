import ts from 'typescript';

export function findRawSqlCalls(source: string): string[] {
  const file = ts.createSourceFile('source.ts', source, ts.ScriptTarget.Latest, true);
  const findings: string[] = [];
  function visit(node: ts.Node): void {
    if (ts.isCallExpression(node)) {
      const expression = node.expression;
      let name: string | undefined;
      if (ts.isIdentifier(expression)) name = expression.text;
      if (ts.isPropertyAccessExpression(expression)) name = expression.name.text;
      if (ts.isElementAccessExpression(expression) && ts.isStringLiteral(expression.argumentExpression)) {
        name = expression.argumentExpression.text;
      }
      if (name && ['query', 'queryRaw', 'literal'].includes(name)) {
        findings.push(`${name} at line ${file.getLineAndCharacterOfPosition(node.getStart(file)).line + 1}`);
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(file);
  return findings;
}
