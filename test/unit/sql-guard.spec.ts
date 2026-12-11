import { describe, expect, it } from '@jest/globals';
import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import { findRawSqlCalls } from '../support/sql-guard';

describe('Production SQL safety review guard (SEC-1)', () => {
  it('detects query and literal calls including computed and generic forms', () => {
    expect(findRawSqlCalls("db.query('SELECT 1'); db['query']<Row>(sql); Sequelize.literal(sql); db.queryRaw(sql); literal(sql);"))
      .toHaveLength(5);
  });

  it('does not mistake comments, strings, or structured ORM calls for raw SQL', () => {
    expect(findRawSqlCalls("// db.query(sql)\nconst note = 'Sequelize.literal(sql)'; Product.findAll({ order: [['id', 'ASC']] });"))
      .toEqual([]);
  });

  it('contains no production raw SQL calls requiring review', () => {
    function files(directory: string): string[] {
      return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
        const path = join(directory, entry.name);
        return entry.isDirectory() ? files(path) : /\.[cm]?[jt]sx?$/.test(entry.name) ? [path] : [];
      });
    }
    const violations = files(join(process.cwd(), 'src')).flatMap((file) =>
      findRawSqlCalls(readFileSync(file, 'utf8')).map((call) => `${file}:${call}`),
    );
    expect(violations).toEqual([]);
  });
});
